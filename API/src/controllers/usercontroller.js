import userService from '../services/userService.js';
import { verificarSenha } from '../lib/senha.js';
/* Este arquivo contém os controladores relacionados aos usuários, que recebem as requisições e interagem com os serviços para processar os dados */

/*crio o usuário e retorno o resultado da criação para o cliente*/
async function create(req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }
    /* o log não mostra mais a senha */
    console.log('Requisição de cadastro recebida:', { name, email });
    const user = await userService.createUser({ name, email, password });
    res.status(201).json(user);
}

/*busco todos os usuários e retorno para o cliente*/
async function getAll(req, res) {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
};

/*verifico as credenciais do usuário comparando a senha digitada com o hash gravado e retorno os dados dele (sem a senha) se estiverem corretas.
  Usuários antigos, com senha ainda em texto puro, passam a ter o hash gravado no primeiro login correto*/
async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const user = await userService.findUserByEmail(email);
    const { valida, precisaAtualizar } = user
        ? await verificarSenha(password, user.password)
        : { valida: false, precisaAtualizar: false };
    if (!valida) {
        return res.status(401).json({ error: 'Email ou senha inválidos' });
    }

    if (precisaAtualizar) {
        await userService.atualizarHashSenha(user.id, password);
    }

    res.status(200).json(userService.semSenha(user));
}


/*removo um usuário com base no ID fornecido na URL e retorno um status de sucesso para o cliente*/
async function remove(req, res) {
    await userService.deleteUser(req.params.id);

    res.status(204).send();
}

/*atualizo um usuário com base no ID fornecido na URL e nos dados fornecidos no corpo da requisição, e retorno o usuário atualizado para o cliente*/
async function update(req, res) {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json(user);
}

    export default {
        create,
        getAll,
        login,
        remove,
        update
    };