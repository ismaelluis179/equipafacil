// Funções de apoio usadas por todas as telas

// Chama a API. Em caso de erro, lança uma Error com a mensagem do servidor.
async function api(url, opcoes = {}) {
  const resposta = await fetch(url, {
    method: opcoes.method || 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  });

  let dados = {};
  try { dados = await resposta.json(); } catch (e) { /* resposta sem corpo */ }

  // Sem login: volta para a tela de login (exceto na própria tela de login)
  if (resposta.status === 401 && !location.pathname.endsWith('login.html')) {
    location.href = 'login.html';
    throw new Error('Faça login para continuar.');
  }
  if (!resposta.ok) throw new Error(dados.erro || 'Erro inesperado. Tente novamente.');
  return dados;
}

// Mostra uma mensagem de erro ou sucesso no elemento #mensagem
function mostrarMensagem(texto, tipo) {
  const caixa = document.getElementById('mensagem');
  caixa.textContent = texto;
  caixa.className = 'mensagem ' + (tipo || 'erro');
  caixa.hidden = false;
}

function esconderMensagem() {
  document.getElementById('mensagem').hidden = true;
}

// "2026-12-09" -> "09/12/2026"
function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// Data de hoje no formato AAAA-MM-DD (horário local do computador)
function hojeISO() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

// Preenche uma lista <select> com opções {valor, texto}
function preencherSelect(select, itens, textoInicial) {
  select.innerHTML = '';
  const inicial = document.createElement('option');
  inicial.value = '';
  inicial.textContent = textoInicial;
  select.appendChild(inicial);
  itens.forEach((item) => {
    const opcao = document.createElement('option');
    opcao.value = item.valor;
    opcao.textContent = item.texto;
    select.appendChild(opcao);
  });
}
