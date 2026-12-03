// Monta o cabeçalho (menu) das telas internas e confere se há login
(async function () {
  const topo = document.getElementById('topo');
  if (!topo) return;

  let usuario;
  try { usuario = await api('/api/sessao'); } catch (e) { return; } // api() já redireciona

  const paginas = [
    { arquivo: 'equipamento-novo.html', texto: 'Equipamentos' },
    { arquivo: 'emprestimo-novo.html', texto: 'Novo empréstimo' },
    { arquivo: 'emprestimos-abertos.html', texto: 'Empréstimos em aberto' },
  ];
  const atual = document.body.dataset.pagina;

  topo.innerHTML = '<span class="logo">EquipaFácil</span><nav></nav><span class="usuario"></span><button class="link" id="btn-sair">Sair</button>';
  const nav = topo.querySelector('nav');
  paginas.forEach((p) => {
    const a = document.createElement('a');
    a.href = p.arquivo;
    a.textContent = p.texto;
    if (p.arquivo === atual) a.className = 'ativo';
    nav.appendChild(a);
  });
  topo.querySelector('.usuario').textContent = usuario.nome;

  document.getElementById('btn-sair').addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' });
    location.href = 'login.html';
  });
})();
