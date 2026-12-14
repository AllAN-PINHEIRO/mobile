import 'dotenv/config';
import express from 'express';
import userRoutes from './routes/userRoutes.js';
import modeloBikeRoutes from './routes/modeloBikeRoutes.js';
import bikeRoutes from './routes/bikeRoutes.js';
import componenteRoutes from './routes/componenteRoutes.js';
import manutencaoRoutes from './routes/manutencaoRoutes.js';
import comunidadeRoutes from './routes/comunidadeRoutes.js';
import pedalRoutes from './routes/pedalRoutes.js';

const app = express();

app.use(express.json());

/* rota simples para o serviço de hospedagem saber que a API está no ar */
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use(userRoutes);
app.use(modeloBikeRoutes);
app.use(bikeRoutes);
app.use(componenteRoutes);
app.use('/manutencoes', manutencaoRoutes);
app.use(comunidadeRoutes);
app.use(pedalRoutes);

/* a hospedagem informa a porta pela variável PORT; localmente continua 3000 */
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});