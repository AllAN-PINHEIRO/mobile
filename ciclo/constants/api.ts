/*
  Endereço da API.
  - No APK gerado pelo EAS Build, o valor vem de EXPO_PUBLIC_API_URL, definido no eas.json
    (endereço fixo da API publicada no Render).
  - No desenvolvimento com Expo Go, crie um arquivo .env.local na pasta ciclo (ele não vai para o GitHub) com
    EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000 ou use o endereço do Render.
  - Se nada for definido, usa o IP local abaixo.
*/
const API_URL_LOCAL = 'http://192.168.1.7:3000';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || API_URL_LOCAL).trim().replace(/\/+$/, '');
