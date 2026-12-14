/*
  Endereço da API.
  - Padrão: a API publicada no Render. É o que vai no APK e também nas
    atualizações enviadas com "eas update" (que não leem o eas.json).
  - Para testar com a API rodando no computador, crie um arquivo .env.local na pasta ciclo
    (ele não vai para o GitHub) com EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000.
    Apague ou renomeie esse arquivo antes de rodar "eas update", senão o app instalado
    passa a procurar a API no seu computador.
*/
const API_URL_PUBLICADA = 'https://ciclo-api-1unk.onrender.com';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || API_URL_PUBLICADA).trim().replace(/\/+$/, '');
