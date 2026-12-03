// Validações das regras de negócio (funções simples, fáceis de testar)

function textoPreenchido(valor, max) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= max;
}

function idValido(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0;
}

// Aceita somente datas reais no formato AAAA-MM-DD
function dataValida(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const data = new Date(a, m - 1, d);
  return data.getFullYear() === a && data.getMonth() === m - 1 && data.getDate() === d;
}

// RF02 - nome, patrimônio e categoria são obrigatórios
function validarEquipamento(corpo) {
  const { nome, patrimonio, categoria_id } = corpo || {};
  const erros = [];
  if (!textoPreenchido(nome, 80)) erros.push('Informe o nome do equipamento (até 80 caracteres).');
  if (!textoPreenchido(patrimonio, 20)) erros.push('Informe o código de patrimônio (até 20 caracteres).');
  if (!idValido(categoria_id)) erros.push('Selecione a categoria.');
  return erros;
}

// RF04 - funcionário, equipamento e data prevista são obrigatórios
function validarEmprestimo(corpo) {
  const { usuario_id, equipamento_id, data_prevista } = corpo || {};
  const erros = [];
  if (!idValido(usuario_id)) erros.push('Selecione o funcionário.');
  if (!idValido(equipamento_id)) erros.push('Selecione o equipamento.');
  if (!dataValida(data_prevista)) erros.push('Informe a data prevista de devolução.');
  return erros;
}

module.exports = { validarEquipamento, validarEmprestimo, dataValida };
