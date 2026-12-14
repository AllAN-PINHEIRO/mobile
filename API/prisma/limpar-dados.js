/*
  Apaga todos os dados de uso para começar a distribuição com o banco limpo.
  Apaga: usuários, modelos de bike cadastrados, bikes, peças, pedais,
         histórico de manutenções, médias e amostras da comunidade.
  Mantém: catálogo técnico de componentes (ComponenteReferencia, carregado pelo seed).
  A operação não pode ser desfeita. Faça um backup antes.
  Uso: node prisma/limpar-dados.js --confirmar
*/
import prisma from '../src/lib/prisma.js';

async function main() {
    if (!process.argv.includes('--confirmar')) {
        console.log('Nada foi apagado. Para apagar de verdade rode: node prisma/limpar-dados.js --confirmar');
        return;
    }

    /* ordem: primeiro o que depende de outros registros */
    const etapas = [
        ['amostras da comunidade', () => prisma.amostraComunidade.deleteMany({})],
        ['médias da comunidade', () => prisma.mediaComunidade.deleteMany({})],
        ['manutenções', () => prisma.historicoManutencao.deleteMany({})],
        ['pedais', () => prisma.pedal.deleteMany({})],
        ['peças', () => prisma.peca.deleteMany({})],
        ['bikes', () => prisma.bike.deleteMany({})],
        ['modelos de bike', () => prisma.modeloBike.deleteMany({})],
        ['usuários', () => prisma.user.deleteMany({})],
    ];

    for (const [nome, apagar] of etapas) {
        const { count } = await apagar();
        console.log(`Removidos ${count} registros de ${nome}.`);
    }

    const catalogo = await prisma.componenteReferencia.count();
    console.log(`Catálogo de componentes mantido: ${catalogo} itens.`);
}

main()
    .catch((erro) => {
        console.error(erro);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
