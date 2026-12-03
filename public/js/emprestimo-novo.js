// Tela 3 - Novo empréstimo (Funcionalidade 2)
const formulario = document.getElementById('form-emprestimo');
const campoRetirada = document.getElementById('retirada');
const campoPrevista = document.getElementById('prevista');

// A retirada é sempre hoje; a devolução não pode ser antes de hoje
campoRetirada.value = formatarData(hojeISO());
campoPrevista.min = hojeISO();

async function carregarListas() {
  const [funcionarios, equipamentos] = await Promise.all([
    api('/api/funcionarios'),
    api('/api/equipamentos?status=disponivel'), // só equipamentos disponíveis (RF06)
  ]);
  preencherSelect(
    document.getElementById('funcionario'),
    funcionarios.map((f) => ({ valor: f.id, texto: `${f.nome} (${f.setor})` })),
    'Selecione o funcionário'
  );
  preencherSelect(
    document.getElementById('equipamento'),
    equipamentos.map((e) => ({ valor: e.id, texto: `${e.nome} - ${e.patrimonio}` })),
    equipamentos.length ? 'Selecione o equipamento' : 'Nenhum equipamento disponível'
  );
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  esconderMensagem();

  const usuario_id = document.getElementById('funcionario').value;
  const equipamento_id = document.getElementById('equipamento').value;
  const data_prevista = campoPrevista.value;

  if (!usuario_id) return mostrarMensagem('Selecione o funcionário.');
  if (!equipamento_id) return mostrarMensagem('Selecione o equipamento.');
  if (!data_prevista) return mostrarMensagem('Informe a data prevista de devolução.');
  if (data_prevista < hojeISO()) {
    return mostrarMensagem('A data prevista de devolução não pode ser anterior à data de retirada.');
  }

  try {
    await api('/api/emprestimos', {
      method: 'POST',
      body: { usuario_id: Number(usuario_id), equipamento_id: Number(equipamento_id), data_prevista },
    });
    mostrarMensagem('Empréstimo registrado com sucesso.', 'sucesso');
    formulario.reset();
    campoRetirada.value = formatarData(hojeISO());
    carregarListas(); // o equipamento emprestado sai da lista
  } catch (erro) {
    mostrarMensagem(erro.message);
    carregarListas(); // atualiza a lista caso o equipamento tenha sido emprestado por outro acesso
  }
});

document.getElementById('btn-cancelar').addEventListener('click', () => {
  formulario.reset();
  campoRetirada.value = formatarData(hojeISO());
  esconderMensagem();
});

carregarListas().catch((e) => mostrarMensagem(e.message));
