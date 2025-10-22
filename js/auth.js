// auth.js - simula autenticação (somente frontend)
const Auth = (function(){
  // OBS: Ponto de integração com backend / autenticação
  // A função login() normalmente faria um POST com as credenciais para um endpoint de autenticação
  // (ex.: POST /api/auth/login) e receberia um token ou informações de sessão como resposta.
  // Esse token seria armazenado (cookie/localStorage) e usado nas chamadas subsequentes à API.
  // Para fins deste demo frontend mantemos abaixo um login simulado local.
  function login(email, password){
    if(!email || !password) return {ok:false, message:'E-mail e senha são obrigatórios.'};
    if(password.length < 4) return {ok:false, message:'Senha deve ter pelo menos 4 caracteres.'};
    const user = {email, name:'Usuário Demo'};
    Storage.setAuth(user);
    return {ok:true, user};
  }

  function logout(){
  // OBS: Ponto de integração com backend / autenticação
  // Opcionalmente chamar POST /api/auth/logout para invalidar a sessão ou token no servidor.
    Storage.clearAuth();
  }

  function currentUser(){
    return Storage.getAuth();
  }

  return {login, logout, currentUser};
})();
