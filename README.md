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
```

Crie o arquivo `API/.env` (há um modelo em `API/.env.example`):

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

Inicie o servidor (porta 3000, ou a definida na variável `PORT`):

```bash
npm run dev
```

## Como executar o aplicativo

```bash
cd ciclo
npm install
```

O endereço da API vem da variável `EXPO_PUBLIC_API_URL`. Para desenvolver, crie `ciclo/.env.local` com o endereço da API publicada (por exemplo `EXPO_PUBLIC_API_URL=https://ciclo-api.onrender.com`) ou com o IP do computador que roda a API local (por exemplo `http://192.168.0.10:3000`, com celular e computador na mesma rede). Sem esse arquivo, vale a API publicada definida em `ciclo/constants/api.ts`.

```bash
npx expo start
```

Leia o QR Code com o Expo Go.

## Publicação (API com endereço fixo e APK)

A API é publicada no [Render](https://render.com) a partir do arquivo `render.yaml` (plano gratuito) e usa o banco no MongoDB Atlas:

1. No MongoDB Atlas, em Network Access, libere o acesso de `0.0.0.0/0` (o plano gratuito do Render não tem IP fixo).
2. No Render, crie um Blueprint apontando para este repositório e informe `DATABASE_URL` quando for pedido.
3. Ao terminar o deploy, a API responde em `https://ciclo-api.onrender.com` (o nome pode mudar se já estiver em uso; confira no painel e ajuste o `ciclo/eas.json`).

No plano gratuito a API "dorme" depois de 15 minutos sem uso e a primeira requisição seguinte pode levar cerca de um minuto.

O APK do aplicativo é gerado pelo EAS Build, já apontando para a API publicada (variável `EXPO_PUBLIC_API_URL` no `ciclo/eas.json`):

```bash
cd ciclo
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Ao final, o EAS mostra um link e um QR Code para baixar o APK.

### Atualizar o app instalado sem novo APK (EAS Update)

Mudanças só no código (telas, textos, regras em TypeScript) chegam ao app já instalado, que baixa a atualização ao ser aberto e a aplica na abertura seguinte:

```bash
cd ciclo
eas update --channel preview --message "descrição da mudança"
```

É preciso gerar um APK novo quando mudar algo nativo: `app.json` (nome, ícone, modo claro/escuro, permissões), instalação ou atualização de bibliotecas nativas, ou a `version` do app (a atualização só vale para APKs da mesma versão). Antes de `eas update`, não deixe um `ciclo/.env.local` apontando para a API local.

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
