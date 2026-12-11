/*
  Apaga as médias e as amostras da comunidade.
  Use antes dos testes: as médias antigas foram calculadas sem os critérios
  de N mínimo, motivo da troca e valores discrepantes, e não podem ser reconstruídas.
  Uso: node prisma/limpar-comunidade.js
*/
import prisma from '../src/lib/prisma.js';

async function main() {
    const amostras = await prisma.amostraComunidade.deleteMany({});
    const medias = await prisma.mediaComunidade.deleteMany({});
    console.log(`Removidas ${medias.count} médias e ${amostras.count} amostras da comunidade.`);
}

main()
    .catch((erro) => {
        console.error(erro);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
