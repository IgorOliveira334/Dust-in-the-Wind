# Dust in the Wind

Aplicação híbrida de futebol desenvolvida com **Ionic, Angular e TypeScript**. O projeto reúne notícias, consulta de placares, área de usuário e uma interface de chatbot voltada a assuntos relacionados ao futebol.

## Visão geral

O aplicativo utiliza uma base Angular com componentes standalone e navegação por rotas. A interface é construída com os componentes do Ionic, permitindo desenvolver uma experiência adaptável a dispositivos móveis e navegadores.

## Funcionalidades identificadas no projeto

- Navegação entre as áreas principais do aplicativo.
- Área de notícias e conteúdo organizada na seção inicial.
- Consulta de placares ao vivo por meio da API-Football.
- Telas de login, cadastro, recuperação de acesso e perfil.
- Chatbot com contexto de conversa limitado às mensagens recentes e integração com OpenRouter.
- Serviço de armazenamento local utilizando Ionic Storage.

> **Atenção:** algumas integrações dependem de chaves externas. No estado atual do repositório, as chaves de NewsAPI e API-Football estão como valores de exemplo, e a chave do chatbot não está configurada. Essas funções podem não responder até que as credenciais necessárias sejam adicionadas.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| Angular 19 | Estrutura da aplicação, componentes e rotas |
| Ionic 8 | Componentes e interface mobile |
| TypeScript | Lógica e tipagem |
| SCSS | Estilização |
| Capacitor 7 | Integração com recursos nativos |
| RxJS | Fluxos assíncronos |
| Ionic Storage | Persistência local |
| API-Football | Consulta de placares |
| OpenRouter | Integração do chatbot |

## Estrutura principal

- src/app/articles — área de artigos.
- src/app/chatbot — interface do chatbot.
- src/app/folder — página inicial e conteúdo.
- src/app/login — autenticação.
- src/app/news — recursos relacionados a notícias.
- src/app/perfil — perfil do usuário.
- src/app/placares — placares.
- src/app/recover — recuperação de acesso.
- src/app/register — cadastro.
- src/environments — configurações de ambiente.
- src/theme — estilos e tema.

## Requisitos

- Node.js em versão compatível com Angular 19.
- npm.
- Android Studio e SDK Android para compilar e executar no Android.
- Chaves de API válidas para os serviços externos utilizados.

## Como executar localmente

1. Clone o repositório: https://github.com/IgorOliveira334/Dust-in-the-Wind
2. Entre na pasta Dust-in-the-Wind.
3. Instale as dependências com npm install.
4. Inicie o servidor com npm start.
5. Acesse o endereço local exibido pelo Angular CLI no terminal.

## Build e testes

Gere a versão de produção com:

    npm run build

Execute os testes configurados com:

    npm test

## Configuração das integrações

As configurações de ambiente ficam em src/environments/environment.ts. O arquivo contém campos para as chaves dos serviços externos. Utilize credenciais próprias e não publique chaves privadas no repositório.

Em aplicações distribuídas, credenciais que precisam permanecer secretas devem ser mantidas em um backend, e não no código executado pelo navegador ou dispositivo. O chatbot também exige uma chave válida para o provedor configurado.

## Observações

Este README descreve a estrutura e as integrações encontradas no código do repositório. A disponibilidade de notícias, placares e respostas do chatbot depende da configuração correta dos serviços externos.

## Autor

**Igor Oliveira**

- GitHub: [IgorOliveira334](https://github.com/IgorOliveira334)
- LinkedIn: [Perfil profissional](https://www.linkedin.com/in/igor-oliveira-15b949320/)
