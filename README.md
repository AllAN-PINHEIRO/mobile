# Ciclo: manutenção de bicicletas com dados colaborativos

Aplicativo móvel que estima o momento de manutenção de nove componentes da bicicleta a partir da quilometragem registrada por GPS, do tempo de uso e das trocas informadas pela comunidade de ciclistas.

Projeto desenvolvido como Trabalho de Conclusão de Curso de Análise e Desenvolvimento de Sistemas no IFBA, Campus Eunápolis.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `API/` | Back-end em Node.js com Express, Prisma e MongoDB |
| `ciclo/` | Aplicativo em React Native com Expo |

## Pré-requisitos

- Node.js (versão LTS)
- Um banco MongoDB acessível por URL de conexão (local ou em nuvem). O Prisma com MongoDB exige que o banco esteja configurado como replica set.
- Aplicativo Expo Go no celular, ou um emulador Android/iOS

## Como executar a API

```bash
cd API
npm install
npm install dotenv          # usado por prisma.config.ts
```

Crie o arquivo `API/.env`:

```
DATABASE_URL="mongodb+srv://USUARIO:SENHA@SERVIDOR/NOME_DO_BANCO"
```

Gere o cliente do Prisma, sincronize o esquema e carregue o catálogo de componentes:

```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

As senhas são gravadas apenas como hash (scrypt com salt aleatório, módulo `crypto` do Node). Se o banco já tiver usuários cadastrados antes dessa mudança, com senha em texto puro, eles continuam entrando normalmente e a senha de cada um é convertida no primeiro login. Para converter todas de uma vez:

```bash
node prisma/migrar-senhas.js
```

Para rodar os testes automatizados:

```bash
npm test
```

Inicie o servidor (porta 3000):

```bash
npm run dev
```

## Como executar o aplicativo

```bash
cd ciclo
npm install
```

Edite `ciclo/constants/api.ts` e coloque em `API_URL` o endereço IP do computador que está rodando a API, por exemplo `http://192.168.0.10:3000`. O celular e o computador precisam estar na mesma rede.

```bash
npx expo start
```

Leia o QR Code com o Expo Go.

## Principais rotas da API

| Método | Rota | Função |
|---|---|---|
| POST | `/usuario` | Cadastra usuário |
| POST | `/login` | Autentica usuário |
| POST | `/bikes` | Cadastra bicicleta e cria as peças do catálogo |
| GET | `/bikes/usuario/:userId` | Lista as bicicletas do usuário |
| GET | `/bikes/:bikeId/pecas` | Estado de cada componente (referência e comunidade) |
| POST | `/pedais` | Registra um pedal e soma a distância ao hodômetro |
| POST | `/manutencoes` | Registra manutenção de rotina ou troca |
| GET | `/manutencoes/:bikeId` | Histórico de manutenções |
| GET | `/comunidade/:tipoBike` | Médias da comunidade por categoria |
| GET | `/componentes` | Catálogo técnico |
| GET | `/modelos` | Busca de modelos de bicicleta |

## Aviso

Os indicadores do aplicativo são estimativas de manutenção e não garantem a integridade mecânica dos componentes. Eles não substituem a avaliação de um profissional especializado.
