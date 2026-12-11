import prisma from '../lib/prisma.js';
import modeloBikeService from './modeloBikeService.js';
import { dataFutura, ErroValidacao } from './regrasComunidade.js';
/* Este arquivo contém os serviços relacionados às bikes dos usuários */

async function getBikesByUserId(userId) {
    return await prisma.bike.findMany({
        where: { userId },
        include: { modeloBike: true, pecas: true }
    });
}

/* Datas só com dia (AAAA-MM-DD) são gravadas ao meio-dia UTC, como na tela de manutenção,
   para não aparecerem com um dia a menos no fuso do Brasil */
function lerData(valor) {
    if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return new Date(`${valor}T12:00:00Z`);
    }
    return new Date(valor);
}

/*crio a bike reaproveitando ou cadastrando o modelo no catálogo, e já crio uma peça para cada componente do catálogo.
  bikeNova = true quando a bike nunca foi usada: todas as peças começam no km 0 com histórico conhecido.
  pecas = componentes com manutenção recente informada no onboarding: { chave, data, kmInstalacao? }
  - componente informado sem km de instalação: assume o km atual da bike
  - bike usada e componente não informado: histórico desconhecido (item 11). A peça passa a contar
    o uso a partir do cadastro, aparece como "a verificar" e sua primeira troca não entra na média.*/
async function createBike({ userId, apelido, ano, modelo, marca, tipo, kmAtual, pecas, bikeNova }) {
    const km = Number(kmAtual) || 0;
    const informadas = new Map((pecas ?? []).map((p) => [p.chave, p]));

    for (const info of informadas.values()) {
        const dataInfo = lerData(info.data);
        if (isNaN(dataInfo.getTime())) {
            throw new ErroValidacao(`Data inválida para ${info.chave}`);
        }
        if (dataFutura(dataInfo)) {
            throw new ErroValidacao(`A data informada para ${info.chave} não pode ser uma data futura.`);
        }
        if (info.kmInstalacao != null && info.kmInstalacao !== '' && Number(info.kmInstalacao) > km) {
            throw new ErroValidacao(`O km de instalação de ${info.chave} não pode ser maior que o km atual da bike (${km} km).`);
        }
    }

    const modeloBike = await modeloBikeService.findOrCreateModelo({ modelo, marca, tipo });
    const componentes = await prisma.componenteReferencia.findMany();

    // Se o app não informar bikeNova (versão antiga), a bike com 0 km é tratada como nova
    const nova = bikeNova === undefined || bikeNova === null ? km === 0 : bikeNova === true;

    const bike = await prisma.bike.create({
        data: {
            apelido,
            ano,
            kmAtual: km,
            userId,
            modeloBikeId: modeloBike.id,
            pecas: {
                create: componentes.map((c) => {
                    const info = informadas.get(c.chave);
                    if (info) {
                        const kmInstalacao = info.kmInstalacao != null && info.kmInstalacao !== ''
                            ? Number(info.kmInstalacao)
                            : km;
                        return {
                            nome: c.nome,
                            componenteId: c.id,
                            kmInstalacao,
                            ultimaManutencao: lerData(info.data),
                            criadaEm: new Date(),
                            historicoConhecido: true
                        };
                    }
                    return {
                        nome: c.nome,
                        componenteId: c.id,
                        kmInstalacao: nova ? 0 : km,
                        criadaEm: new Date(),
                        historicoConhecido: nova
                    };
                })
            }
        },
        include: { modeloBike: true, pecas: true }
    });

    // Registra no histórico as manutenções informadas no cadastro, para que apareçam na linha do tempo.
    // Elas não alimentam a média da comunidade, pois a duração da peça anterior é desconhecida.
    for (const c of componentes) {
        const info = informadas.get(c.chave);
        if (!info) continue;
        const kmInfo = info.kmInstalacao != null && info.kmInstalacao !== '' ? Number(info.kmInstalacao) : km;
        await prisma.historicoManutencao.create({
            data: {
                titulo: `Informada no cadastro: ${c.nome}`,
                descricao: 'Troca ou manutenção informada no cadastro da bike. Não entra na média da comunidade.',
                km: kmInfo,
                data: lerData(info.data),
                tipo: 'troca',
                componenteChave: c.chave,
                bikeId: bike.id
            }
        });
    }

    return bike;
}

export default {
    getBikesByUserId,
    createBike
};
