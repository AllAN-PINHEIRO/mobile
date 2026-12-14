/*
  Converte para hash as senhas que ainda estão gravadas em texto puro
  (usuários cadastrados antes da mudança para hash).
  Não é obrigatório: o login já converte a senha de cada usuário antigo
  no primeiro acesso correto. Este script faz a conversão de todos de uma vez.
  Pode ser executado mais de uma vez: senhas que já são hash são ignoradas.
  Uso: node prisma/migrar-senhas.js
*/
import prisma from '../src/lib/prisma.js';
import { gerarHash, ehHash } from '../src/lib/senha.js';

async function main() {
    const usuarios = await prisma.user.findMany({ select: { id: true, password: true } });
    let convertidos = 0;
    for (const u of usuarios) {
        if (!ehHash(u.password)) {
            await prisma.user.update({
                where: { id: u.id },
                data: { password: await gerarHash(u.password) }
            });
            convertidos++;
        }
    }
    console.log(`${convertidos} de ${usuarios.length} usuários tiveram a senha convertida para hash.`);
}

main()
    .catch((erro) => {
        console.error(erro);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
