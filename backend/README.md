# Dust in the Wind — API

Backend REST do aplicativo Ionic/Angular.

## Stack

- Node.js 22.18+
- TypeScript + Express 5
- PostgreSQL + Prisma ORM 7
- JWT para autenticação
- bcryptjs para hash de senhas
- Zod para validação

## Rotas iniciais

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | /health | Público; verifica API e banco |
| POST | /api/auth/register | Público; cria conta |
| POST | /api/auth/login | Público; autentica |
| GET | /api/auth/me | Token Bearer |

## Configuração local

1. Instale Node.js 22.18+ ou 24.11+.
2. Dentro de `backend/`, instale dependências com `npm install`.
3. Copie `.env.example` para `.env`.
4. Preencha `DATABASE_URL` com a conexão PostgreSQL e gere um `JWT_SECRET` forte (mínimo 32 caracteres).
5. Gere o Prisma Client: `npm run prisma:generate`.
6. Crie a primeira migração: `npm run prisma:migrate:dev -- --name init`.
7. Inicie: `npm run dev`.

## Deploy na nuvem

Configure um serviço Node no Render com:

- Root Directory: `backend`
- Build Command: `npm install && npm run build`
- Start Command: `npm run prisma:migrate:deploy && npm start`
- Health Check Path: `/health`

Configure no painel do serviço, nunca no Git:

- `DATABASE_URL`
- `JWT_SECRET`
- `NODE_ENV=production`
- `CORS_ORIGINS` com a origem HTTPS real do aplicativo/site

O banco PostgreSQL deve ser provisionado separadamente e a URL de conexão adicionada como variável secreta.

## Segurança e pendências

- Não commitar `.env`, tokens ou chaves privadas.
- O JWT expira em uma hora; ainda falta implementar refresh token e revogação de sessões.
- A recuperação de senha depende da configuração de um provedor de e-mail.
- As chaves de APIs externas devem ser usadas apenas no backend, nunca no bundle Angular.
- Antes de produção: adicionar testes automatizados, logs estruturados, monitoramento e política de backup do banco.
