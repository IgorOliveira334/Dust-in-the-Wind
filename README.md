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
- npm.
- Android Studio e SDK Android, caso queira preparar uma versão Android.
- Credenciais válidas para os serviços externos que exigem autenticação.

## Como executar localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/IgorOliveira334/Dust-in-the-Wind.git
   ```

2. Entre na pasta do projeto:

   ```bash
   cd Dust-in-the-Wind
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm start
   ```

5. Acesse no navegador o endereço local informado pelo Angular no terminal.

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

Consulte os arquivos de ambiente em `src/environments` para identificar as configurações necessárias aos serviços externos.

Use credenciais próprias e mantenha segredos fora do controle de versão. Em aplicações distribuídas, chaves privadas não devem ficar expostas no código executado no navegador ou no dispositivo; utilize um backend quando o serviço exigir segredo.

## Observações

Este projeto demonstra a integração de uma aplicação Angular/Ionic com serviços externos. O funcionamento de notícias, placares e chatbot depende da disponibilidade das APIs e da configuração das credenciais.

## Autor

**Igor Oliveira**

- [GitHub](https://github.com/IgorOliveira334)
- [LinkedIn](https://www.linkedin.com/in/igor-oliveira-15b949320/)
- [E-mail](mailto:igor.oliveira.7780@gmail.com)
