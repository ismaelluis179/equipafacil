// Tela 1 - Login
document.getElementById('form-login').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  esconderMensagem();

  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;
  if (!email || !senha) return mostrarMensagem('Informe e-mail e senha.');

  try {
    await api('/api/login', { method: 'POST', body: { email, senha } });
    location.href = 'emprestimos-abertos.html';
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
});
