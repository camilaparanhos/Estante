let modoCadastro = false;

const telaLogin = document.getElementById('tela-login');
const telaApp = document.getElementById('tela-app');
const formLogin = document.getElementById('form-login');
const loginErro = document.getElementById('login-erro');

const mensagensAuth = {
  'auth/invalid-email': 'E-mail inválido.',
  'auth/missing-password': 'Informe a senha.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.'
};

function mostrarErroLogin(codigo) {
  loginErro.textContent = mensagensAuth[codigo] || 'Não foi possível concluir. Tente novamente.';
  loginErro.hidden = false;
}

function atualizarModoLogin() {
  document.getElementById('login-titulo').textContent = modoCadastro ? 'Criar conta' : 'Entrar';
  document.getElementById('login-enviar').textContent = modoCadastro ? 'Criar conta' : 'Entrar';
  document.getElementById('login-alternar').textContent = modoCadastro
    ? 'Já tenho conta'
    : 'Ainda não tenho conta';
  document.getElementById('login-senha').autocomplete = modoCadastro ? 'new-password' : 'current-password';
  loginErro.hidden = true;
}

document.getElementById('login-alternar').addEventListener('click', () => {
  modoCadastro = !modoCadastro;
  atualizarModoLogin();
});

formLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  loginErro.hidden = true;

  const email = document.getElementById('login-email').value.trim();
  const senha = document.getElementById('login-senha').value;

  try {
    if (modoCadastro) {
      await auth.createUserWithEmailAndPassword(email, senha);
    } else {
      await auth.signInWithEmailAndPassword(email, senha);
    }
  } catch (erro) {
    mostrarErroLogin(erro.code);
  }
});

document.getElementById('botao-sair').addEventListener('click', () => auth.signOut());

auth.onAuthStateChanged((usuario) => {
  if (usuario) {
    telaLogin.hidden = true;
    telaApp.hidden = false;
    document.getElementById('usuario-email').textContent = usuario.email;
    iniciarApp();
  } else {
    pararObservacao();
    telaApp.hidden = true;
    telaLogin.hidden = false;
    formLogin.reset();
    modoCadastro = false;
    atualizarModoLogin();
  }
});
