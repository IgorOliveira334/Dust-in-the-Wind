# Dust in the Wind

Aplicação híbrida voltada ao universo do futebol, desenvolvida com **Ionic, Angular e TypeScript**. O repositório reúne um frontend baseado em Angular/Ionic e um backend Node.js para intermediar parte das integrações externas.

## Visão geral

O aplicativo organiza diferentes áreas em uma única interface: notícias, consulta de placares, telas de conta e uma interface de chatbot. O Ionic fornece os componentes de interface, o Angular organiza componentes, serviços e rotas, e o Capacitor dá suporte à preparação para plataformas móveis.

Alguns recursos dependem de serviços externos e de credenciais configuradas no ambiente. A disponibilidade dessas integrações varia conforme a configuração local e o provedor utilizado.

## Funcionalidades e módulos

- Navegação entre as áreas do aplicativo.
- Seção de notícias e conteúdo relacionado a futebol.
- Consulta de partidas e placares por meio da integração com API-Football.
- Telas de cadastro, login, recuperação de acesso e perfil.
- Interface de chatbot conectada ao serviço OpenRouter.
- Persistência local com Ionic Storage.
- Backend para intermediar chamadas externas e proteger credenciais que não devem ficar no cliente.

## Tecnologias

| Tecnologia | Papel no projeto |
| --- | --- |
| Angular | Componentes, serviços e roteamento do frontend |
| Ionic | Componentes e experiência de interface |
| TypeScript | Implementação tipada do frontend |
| SCSS | Estilização |
| Capacitor | Integração e preparação para dispositivos móveis |
| RxJS | Fluxos assíncronos |
| Ionic Storage | Persistência local |
| Node.js | Execução do backend |
| API-Football | Fonte externa para dados de partidas |
| OpenRouter | Serviço utilizado pela interface de chatbot |

As versões exatas das dependências estão registradas em `package.json` e nos arquivos de configuração do projeto.

## Requisitos

- Node.js e npm compatíveis com as dependências do frontend.
- Node.js 22.18 ou superior para o backend, conforme a configuração documentada.
- Android Studio e SDK Android caso queira compilar e testar a versão Android.
- Credenciais próprias para os serviços externos que exigem autenticação.

## Executar localmente

### 1. Clonar e instalar o frontend

```bash
git clone https://github.com/IgorOliveira334/Dust-in-the-Wind.git
cd Dust-in-the-Wind
npm install
```

### 2. Instalar o backend

Em outro terminal:

```bash
cd Dust-in-the-Wind/backend
npm install
```

### 3. Configurar variáveis de ambiente

Copie `backend/.env.example` para `backend/.env` e preencha as variáveis exigidas pelo backend, como:

- `DATABASE_URL`
- `JWT_SECRET`
- `API_FOOTBALL_KEY`

Use valores próprios para o ambiente local. Nunca envie o arquivo `.env` com credenciais reais ao GitHub.

### 4. Iniciar o backend

Na pasta `backend`:

```bash
npm run dev
```

A configuração documentada utiliza a porta `3333` como padrão para a API local.

### 5. Iniciar o frontend

Na raiz do projeto:

```bash
npm start
```

O proxy de desenvolvimento em `proxy.conf.json` encaminha chamadas `/api/*` para o backend local.

## API de placares

A consulta de partidas utiliza o endpoint do backend:

```http
GET /api/football/fixtures
```

Os parâmetros documentados permitem consultar partidas ao vivo ou partidas de uma data específica. A chave da API-Football deve permanecer no ambiente do servidor, não nos arquivos executados pelo navegador.

## Build, testes e qualidade

Na raiz do frontend:

```bash
npm run build
npm test
npm run lint
```

Os comandos correspondem aos scripts declarados no `package.json`. A execução bem-sucedida depende das dependências e da configuração do ambiente.

## Preparação para Android

O projeto utiliza Capacitor. Para testar em Android, configure o ambiente de produção para apontar para a URL pública do backend. O caminho relativo `/api` utilizado pelo proxy de desenvolvimento não substitui a URL pública quando o app roda dentro do WebView.

Revise também o `appId` em `capacitor.config.ts` antes de gerar uma versão distribuível.

## Segurança e limitações

- Não versione arquivos `.env`, tokens ou chaves privadas.
- Mantenha credenciais de provedores externos no backend sempre que forem segredos.
- Configure CORS e a URL pública da API de acordo com o ambiente.
- Notícias, placares e chatbot dependem da disponibilidade e das credenciais dos serviços externos.

## Autor

**Igor Oliveira**

- [GitHub](https://github.com/IgorOliveira334)
- [LinkedIn](https://www.linkedin.com/in/igor-oliveira-15b949320/)
- [E-mail](mailto:igor.oliveira7780@gmail.com)
