// Configurações de desenvolvimento. Nunca coloque segredos de produção no frontend.
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api',
  newsApiKey: '',
  apiFootballKey: ''
};

// Contratos de endpoints documentados pelo projeto.
export const apiCommando = {
  way: [
    { name: 'Cadastro de Usuário', description: 'Cria um novo usuário.', method: 'POST', url: '/users' },
    { name: 'Login de Usuário', description: 'Autentica um usuário.', method: 'POST', url: '/users/login' },
    { name: 'Login por Token', description: 'Autentica utilizando um token.', method: 'POST', url: '/users/login/:token' },
    { name: 'Recuperação de Senha', description: 'Solicita recuperação de senha.', method: 'POST', url: '/users/login/recover' },
    { name: 'Recuperação de Senha por Token', description: 'Conclui recuperação usando token.', method: 'POST', url: '/users/login/recover/:token' }
  ]
};
