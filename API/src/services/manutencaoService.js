import prisma from '../lib/prisma.js';
import pecaService from './pecaService.js';
import {
    dataFutura,
    motivoValido,
    MOTIVOS_TROCA,
    mesmaTroca,
    ErroValidacao
} from './regrasComunidade.js';

/*
  Valida o registro antes de salvar (item 9: registros incorretos e duplicados; item 12: motivo).
  Lança ErroValidacao com a mensagem que o app exibe ao usuário.
*/
async function validarManutencao({ componenteChave, ...data }) {
    if (dataFutura(data.data)) {
        throw new ErroValidacao('A data da manutenção não pode ser uma data futura.');
    }

    const bike = await prisma.bike.findUnique({ where: { id: data.bikeId } });
    if (!bike) throw new ErroValidacao('Bike não encontrada', 404);

    if (data.tipo !== 'troca') return;

    if (!motivoValido(data.motivo)) {
        throw new ErroValidacao(`Informe o motivo da troca: ${MOTIVOS_TROCA.join(', ')}.`);
    }

    await pecaService.validarTroca({ bikeId: data.bikeId, componenteChave, km: data.km });

    const trocasAnteriores = await prisma.historicoManutencao.findMany({
        where: { bikeId: data.bikeId, tipo: 'troca', componenteChave }
    });
    const duplicada = trocasAnteriores.some((t) => mesmaTroca(t, { ...data, componenteChave }));
    if (duplicada) {
        throw new ErroValidacao('Esta troca já foi registrada (mesmo componente, km e data).', 409);
    }
}

async function createManutencao({ componenteChave, ...data }) {
    await validarManutencao({ componenteChave, ...data });

    if (data.tipo !== 'troca') {
        delete data.motivo;
    }

    // Salva o histórico
    const manutencao = await prisma.historicoManutencao.create({
        data: {
            ...data,
            componenteChave: data.tipo === 'troca' ? componenteChave : undefined
        }
    });

    // Atualiza a quilometragem atual da bike se a informada na manutenção for maior
    const bike = await prisma.bike.findUnique({ where: { id: data.bikeId } });
    if (bike && data.km > bike.kmAtual) {
        await prisma.bike.update({
            where: { id: data.bikeId },
            data: { kmAtual: data.km }
        });
    }

    // Em uma troca, a peça passa a contar o desgaste a partir deste km e desta data
    let troca = null;
    if (data.tipo === 'troca' && componenteChave) {
        troca = await pecaService.registrarTroca({
            bikeId: data.bikeId,
            componenteChave,
            km: data.km,
            data: data.data,
            motivo: data.motivo,
            manutencaoId: manutencao.id
        });
    }

    return { ...manutencao, alimentouMedia: troca?.alimentouMedia ?? false };
}

async function getManutencoesByBike(bikeId) {
    // Busca todas as manutenções da bike ordenadas da mais recente para a mais antiga
    return await prisma.historicoManutencao.findMany({
        where: { bikeId },
        orderBy: { data: 'desc' }
    });
}

export default {
    createManutencao,
    getManutencoesByBike
};
