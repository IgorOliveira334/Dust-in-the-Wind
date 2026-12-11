// Configurações usadas durante o desenvolvimento local.
export const environment = {
  production: false,
  apiBaseUrl: '/api',

  // Estas chaves são placeholders. Não coloque credenciais reais no frontend.
  newsApiKey: 'SUA_CHAVE_AQUI',
  apiFootballKey: 'SUA_CHAVE_AQUI'
};

export const apiCommando = {
  way: [
    {
      name: "Cadastro de Usuáro",
      description: "Cria um novo usuário no sistema.",
      method: "POST",
      url: "/users",
    },
    {
      name: "Login de Usuário",
      description: "Realiza o login de um usuário existente.",
      method: "POST",
      url: "/users/login",
    },
    {
      name: "Login por Token",
      description: "Realiza o login de um usuário utilizando um token de autenticação.",
      method: "POST",
      url: "/users/login/:token",
    },
    {
      name: "Reccuperação de Senha",
      description: "Recupera a senha de um usuário através do email.",
      method: "POST",
      url: "/users/login/recover",
    },
    {
      name: "Reccuperação de Senha por token",
      description: "Recupera a senha de um usuário através do email.",
      method: "POST",
      url: "/users/login/recover/:token",
    }
  ]
};
