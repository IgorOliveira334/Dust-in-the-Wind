# Dust in the Wind

Aplicação híbrida relacionada ao futebol, desenvolvida com **Ionic, Angular e TypeScript**. O projeto reúne áreas de notícias, consulta de placares, gerenciamento de conta e uma interface de chatbot.

## Visão geral

A aplicação utiliza Angular para estruturar componentes e rotas, Ionic para os elementos de interface e Capacitor para integração com recursos de dispositivos móveis.

A disponibilidade de alguns recursos depende da configuração das APIs e dos serviços externos utilizados pelo projeto.

## Funcionalidades

- Navegação entre as principais áreas do aplicativo.
- Área de notícias e conteúdo.
- Consulta de placares por meio da API-Football.
- Telas de login, cadastro, recuperação de acesso e perfil.
- Interface de chatbot integrada ao serviço OpenRouter.
- Armazenamento local com Ionic Storage.

> **Importante:** recursos que utilizam serviços externos precisam de credenciais válidas. Não publique chaves privadas no repositório. A integração do chatbot e as consultas externas podem não funcionar até que sejam configuradas corretamente.

## Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| Angular 19 | Componentes, serviços e rotas |
| Ionic 8 | Componentes de interface |
| TypeScript | Lógica e tipagem |
| SCSS | Estilização |
| Capacitor 7 | Integração com recursos nativos |
| RxJS | Operações assíncronas |
| Ionic Storage | Persistência local |
| API-Football | Consulta de placares |
| OpenRouter | Integração do chatbot |

## Requisitos

- Node.js compatível com Angular 19.
- Node.js 22.18 ou superior para o backend.
- npm.
- Android Studio e SDK Android, caso queira preparar uma versão Android.
- Credenciais válidas para os serviços externos que exigem autenticação.

## Como executar localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/IgorOliveira334/Dust-in-the-Wind.git
   ```

2. Entre na pasta do projeto e instale as dependências do frontend:

   ```bash
   cd Dust-in-the-Wind
   npm install
   ```

3. Em outro terminal, instale as dependências do backend:

   ```bash
   cd backend
   npm install
   ```

4. Configure as variáveis do backend: copie `backend/.env.example` para `backend/.env` e preencha `DATABASE_URL`, `JWT_SECRET` e `API_FOOTBALL_KEY`. Nunca envie o arquivo `.env` real ao GitHub.

5. Inicie o backend na pasta `backend`:

   ```bash
   npm run dev
   ```

   Por padrão, a API fica disponível em `http://localhost:3333`.

6. Na pasta raiz do projeto, inicie o frontend:

   ```bash
   npm start
   ```

   O proxy de desenvolvimento em `proxy.conf.json` encaminha as chamadas `/api/*` para `http://localhost:3333/api/*`. Assim, o frontend usa o caminho relativo `/api` sem precisar fixar uma URL local no código.

## Integração da API-Football

As consultas de placares passam pelo endpoint `GET /api/football/fixtures` do backend. A chave fica somente na variável de ambiente `API_FOOTBALL_KEY` do servidor e não deve ser colocada nos arquivos Angular.

O endpoint aceita uma destas opções:

- `/api/football/fixtures?live=all`
- `/api/football/fixtures?date=AAAA-MM-DD&timezone=America/Sao_Paulo`

O backend valida os parâmetros, aplica limite de requisições e consulta o provedor externo. Sem a chave configurada, responde com status `503`.

## Integração da API em produção

O ambiente de produção usa o caminho relativo `/api`. O servidor que hospeda o frontend precisa configurar um proxy reverso para encaminhar as requisições iniciadas em `/api` ao endereço público do backend, preservando o caminho original.

O proxy do Angular em `proxy.conf.json` é usado somente pelo servidor de desenvolvimento; ele não é incluído no build de produção.

## Build e testes

Para gerar a versão de produção:

```bash
npm run build
```

Para executar os testes configurados:

```bash
npm test
```

Para executar a verificação de código:

```bash
npm run lint
```

## Configuração das integrações

Consulte os arquivos de ambiente em `src/environments` para identificar as configurações públicas necessárias ao frontend.

Use credenciais próprias e mantenha segredos fora do controle de versão. Em aplicações distribuídas, chaves privadas não devem ficar expostas no código executado no navegador ou no dispositivo; utilize o backend quando o serviço exigir segredo.

## Versão Android (Capacitor)

No navegador, o caminho relativo `/api` funciona porque o frontend e o proxy ficam na mesma origem. Dentro do app Android, porém, `/api` aponta para o próprio WebView e não chega ao backend. Antes de gerar o APK, defina em `src/environments/environment.prod.ts` a URL pública completa do backend (por exemplo, `https://sua-api.onrender.com/api`) e inclua `http://localhost` e `https://localhost` em `CORS_ORIGINS` no servidor. Troque também o `appId` em `capacitor.config.ts` (hoje é o padrão `io.ionic.starter`) por um identificador seu.

## Observações

Este projeto demonstra a integração de uma aplicação Angular/Ionic com serviços externos. O funcionamento de notícias, placares e chatbot depende da disponibilidade das APIs e da configuração das credenciais.

## Autor

**Igor Oliveira**

- [GitHub](https://github.com/IgorOliveira334)
- [LinkedIn](https://www.linkedin.com/in/igor-oliveira-15b949320/)
- [E-mail](mailto:igor.oliveira.7780@gmail.com)
