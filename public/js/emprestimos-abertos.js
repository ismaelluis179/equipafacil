// Tela 4 - Empréstimos em aberto e atrasados
const corpoTabela = document.getElementById('lista-emprestimos');

function celula(linha, texto, classe, subtexto) {
  const td = document.createElement('td');
  td.textContent = texto;
  if (classe) td.className = classe;
  if (subtexto) {
    const pequeno = document.createElement('small');
    pequeno.textContent = subtexto;
    td.appendChild(pequeno);
  }
  linha.appendChild(td);
}

async function carregar() {
  const emprestimos = await api('/api/emprestimos/abertos');
  corpoTabela.innerHTML = '';

  if (emprestimos.length === 0) {
    corpoTabela.innerHTML = '<tr><td class="vazio" colspan="5">Nenhum empréstimo em aberto.</td></tr>';
    return;
  }

  emprestimos.forEach((e) => {
    const atrasado = e.dias_atraso > 0;
    const linha = document.createElement('tr');
    if (atrasado) linha.className = 'atrasado';

    celula(linha, e.funcionario, '', e.setor);
    celula(linha, e.equipamento, '', e.patrimonio);
    celula(linha, formatarData(e.data_prevista), atrasado ? 'destaque' : '');
    celula(linha, atrasado ? `Atrasado (${e.dias_atraso} ${e.dias_atraso === 1 ? 'dia' : 'dias'})` : 'Em dia', atrasado ? 'destaque' : '');

    const tdAcao = document.createElement('td');
    const botao = document.createElement('button');
    botao.className = 'btn btn-secundario';
    botao.textContent = 'Registrar devolução';
    botao.addEventListener('click', () => registrarDevolucao(e));
    tdAcao.appendChild(botao);
    linha.appendChild(tdAcao);

    corpoTabela.appendChild(linha);
  });
}

async function registrarDevolucao(emprestimo) {
  esconderMensagem();
  const observacoes = prompt(`Devolução de "${emprestimo.equipamento}".\nObservações (opcional):`, '');
  if (observacoes === null) return; // cancelou

  try {
    await api(`/api/emprestimos/${emprestimo.id}/devolucao`, { method: 'POST', body: { observacoes } });
    mostrarMensagem('Devolução registrada com sucesso.', 'sucesso');
    carregar();
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
}

carregar().catch((e) => mostrarMensagem(e.message));
