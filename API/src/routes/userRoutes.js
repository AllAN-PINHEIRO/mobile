import { Router } from 'express';
import userController from '../controllers/userController.js';

/* Este arquivo define as rotas relacionadas aos usuários e as associa aos controladores correspondentes */
const router = Router();

router.post('/usuario', userController.create);

router.post('/login', userController.login);

/* a rota GET /usuario (listar todos os usuários) foi retirada: o app não usa e,
   com a API publicada, ela exporia nome e email de todos os cadastrados */

router.delete('/usuario/:id', userController.remove);

router.put('/usuario/:id', userController.update);

export default router;