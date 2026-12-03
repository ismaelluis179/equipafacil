// Tela 2 - Cadastro de equipamento (Funcionalidade 1)
const formulario = document.getElementById('form-equipamento');
const corpoTabela = document.getElementById('lista-equipamentos');

async function carregarCategorias() {
  const categorias = await api('/api/categorias');
  preencherSelect(
    document.getElementById('categoria'),
    categorias.map((c) => ({ valor: c.id, texto: c.nome })),
    'Selecione'
  );
}

async function carregarLista() {
  const equipamentos = await api('/api/equipamentos');
  corpoTabela.innerHTML = '';
  if (equipamentos.length === 0) {
    corpoTabela.innerHTML = '<tr><td class="vazio" colspan="4">Nenhum equipamento cadastrado.</td></tr>';
    return;
  }
  equipamentos.forEach((e) => {
    const linha = document.createElement('tr');
    [e.nome, e.patrimonio, e.categoria, e.status === 'disponivel' ? 'Disponível' : 'Emprestado'].forEach((texto) => {
      const celula = document.createElement('td');
      celula.textContent = texto;
      linha.appendChild(celula);
    });
    corpoTabela.appendChild(linha);
  });
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  esconderMensagem();

  const nome = document.getElementById('nome').value.trim();
  const patrimonio = document.getElementById('patrimonio').value.trim();
  const categoria_id = document.getElementById('categoria').value;

  // Validação no navegador (o servidor valida de novo)
  if (!nome) return mostrarMensagem('Informe o nome do equipamento.');
  if (!patrimonio) return mostrarMensagem('Informe o código de patrimônio.');
  if (!categoria_id) return mostrarMensagem('Selecione a categoria.');

  try {
    await api('/api/equipamentos', { method: 'POST', body: { nome, patrimonio, categoria_id: Number(categoria_id) } });
    mostrarMensagem('Equipamento cadastrado com sucesso.', 'sucesso');
    formulario.reset();
    carregarLista();
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
});

document.getElementById('btn-cancelar').addEventListener('click', () => {
  formulario.reset();
  esconderMensagem();
});

carregarCategorias().then(carregarLista).catch((e) => mostrarMensagem(e.message));
