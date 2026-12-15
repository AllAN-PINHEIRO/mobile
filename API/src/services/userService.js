import prisma from '../lib/prisma.js';
import { gerarHash } from '../lib/senha.js';
/* Este arquivo contém os serviços relacionados aos usuários, que interagem com o banco de dados para realizar operações como criação e consulta de usuários */

/* remove a senha (hash) antes de devolver o usuário para o cliente */
function semSenha(user) {
    if (!user) return user;
    const { password: _senha, ...resto } = user;
    return resto;
}

/* cria o usuário guardando apenas o hash da senha, nunca o texto puro */
async function createUser(data) {
    const user = await prisma.user.create({
        data: { ...data, password: await gerarHash(data.password) }
    });
    return semSenha(user);
}

async function getAllUsers() {
    const users = await prisma.user.findMany();
    return users.map(semSenha);
}

/* uso interno (login): devolve o usuário com o hash para a verificação */
async function findUserByEmail(email) {
    return await prisma.user.findUnique({
        where: { email },
        include: { bikes: true }
    });
}

/* busca sem diferenciar maiúsculas e minúsculas (contas criadas antes da normalização do email) */
async function findUserByEmailSemCaixa(email) {
    return await prisma.user.findFirst({
        where: { email: { equals: email, mode: 'insensitive' } },
        include: { bikes: true }
    });
}

async function deleteUser(id) {
    return await prisma.user.delete({
        where: { id }
    });
}

/* se a atualização trouxer uma senha nova, ela também é gravada como hash */
async function updateUser(id, data) {
    const dados = { ...data };
    if (dados.password) {
        dados.password = await gerarHash(dados.password);
    }
    const user = await prisma.user.update({
        where: { id },
        data: dados
    });
    return semSenha(user);
}

/* grava o hash no lugar de uma senha antiga em texto puro (migração no login) */
async function atualizarHashSenha(id, senha) {
    await prisma.user.update({
        where: { id },
        data: { password: await gerarHash(senha) }
    });
}

export default {
    createUser,
    getAllUsers,
    findUserByEmail,
    findUserByEmailSemCaixa,
    deleteUser,
    updateUser,
    atualizarHashSenha,
    semSenha
};
