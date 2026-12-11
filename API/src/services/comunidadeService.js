import prisma from '../lib/prisma.js';
import { normalizarTipo } from '../constants/tiposBike.js';
import { calcularMedia, N_MIN } from './regrasComunidade.js';

/*
  Registra uma amostra real de durabilidade quando um usuário troca uma peça por desgaste.
  A amostra é guardada individualmente (sem identificar o usuário) e a média do par
  (componente, categoria) é recalculada com o filtro de valores discrepantes.
*/
async function registrarAmostra({ componenteId, tipoBike, unidade, duracao, manutencaoId }) {
    if (!componenteId || !duracao || duracao <= 0) return null;

    const tipoNormalizado = normalizarTipo(tipoBike);

    await prisma.amostraComunidade.create({
        data: {
            componenteId,
            tipoBike: tipoNormalizado,
            unidade,
            duracao,
            manutencaoId: manutencaoId ?? undefined
        }
    });

    return await recalcularMedia({ componenteId, tipoBike: tipoNormalizado, unidade });
}

/* Recalcula a média do par (componente, categoria) a partir de todas as amostras guardadas */
async function recalcularMedia({ componenteId, tipoBike, unidade }) {
    const amostras = await prisma.amostraComunidade.findMany({
        where: { componenteId, tipoBike }
    });
    const resultado = calcularMedia(amostras.map((a) => a.duracao));
    if (resultado.total === 0) return null;

    const dados = {
        unidade,
        somaDuracao: resultado.soma,
        totalTrocas: resultado.total,
        mediaVidaUtil: resultado.media,
        menorDuracao: resultado.menor,
        maiorDuracao: resultado.maior,
        amostrasConsideradas: resultado.consideradas.length,
        amostrasDescartadas: resultado.descartadas.length
    };

    return await prisma.mediaComunidade.upsert({
        where: { componenteId_tipoBike: { componenteId, tipoBike } },
        create: { componenteId, tipoBike, ...dados },
        update: dados
    });
}

/* Lista a tabela dinâmica da comunidade filtrada por tipo de bike */
async function listarPorTipo(tipoBike) {
    const tipoNormalizado = normalizarTipo(tipoBike);

    const registros = await prisma.mediaComunidade.findMany({
        where: { tipoBike: tipoNormalizado },
        include: { componente: true }
    });

    return registros
        .sort((a, b) => (a.componente?.ordem ?? 0) - (b.componente?.ordem ?? 0))
        .map((r) => ({
            id: r.id,
            tipoBike: r.tipoBike,
            chave: r.componente.chave,
            nome: r.componente.nome,
            unidade: r.unidade,
            mediaVidaUtil: Math.round(r.mediaVidaUtil * 10) / 10,
            totalTrocas: r.totalTrocas,
            minimoRegistros: N_MIN,
            suficiente: r.totalTrocas >= N_MIN,
            amostrasDescartadas: r.amostrasDescartadas ?? 0,
            menorDuracao: r.menorDuracao != null ? Math.round(r.menorDuracao * 10) / 10 : null,
            maiorDuracao: r.maiorDuracao != null ? Math.round(r.maiorDuracao * 10) / 10 : null,
            atualizadoEm: r.atualizadoEm
        }));
}

/* Lista toda a tabela dinâmica da comunidade (todos os tipos de bike) */
async function listarTodas() {
    const registros = await prisma.mediaComunidade.findMany({
        include: { componente: true }
    });

    return registros.sort((a, b) => {
        if (a.tipoBike !== b.tipoBike) return a.tipoBike.localeCompare(b.tipoBike);
        return (a.componente?.ordem ?? 0) - (b.componente?.ordem ?? 0);
    });
}

export default {
    registrarAmostra,
    recalcularMedia,
    listarPorTipo,
    listarTodas
};