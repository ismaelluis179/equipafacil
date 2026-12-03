// Testes simples das validações (npm test)
const assert = require('node:assert');
const { validarEquipamento, validarEmprestimo, dataValida } = require('./validacao');

// CT01 - equipamento válido
assert.deepStrictEqual(validarEquipamento({ nome: 'Notebook', patrimonio: 'PAT-1', categoria_id: 1 }), []);
// CT02 - sem nome
assert.ok(validarEquipamento({ nome: '  ', patrimonio: 'PAT-1', categoria_id: 1 }).length > 0);
// patrimônio vazio e categoria ausente
assert.strictEqual(validarEquipamento({ nome: 'X', patrimonio: '', categoria_id: '' }).length, 2);
// empréstimo válido
assert.deepStrictEqual(validarEmprestimo({ usuario_id: 2, equipamento_id: 3, data_prevista: '2026-12-09' }), []);
// empréstimo sem data / data inexistente
assert.ok(validarEmprestimo({ usuario_id: 2, equipamento_id: 3 }).length > 0);
assert.strictEqual(dataValida('2026-02-31'), false);
assert.strictEqual(dataValida('09/12/2026'), false);
assert.strictEqual(dataValida('2026-12-09'), true);

console.log('Todos os testes de validação passaram.');
