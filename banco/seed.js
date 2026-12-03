// Popula o banco com dados de exemplo (rode uma vez: npm run seed)
// Cria o administrador (senha em hash), categorias, funcionários, equipamentos
// e 2 empréstimos atrasados para demonstrar o destaque na tela.
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

async function main() {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM usuarios');
  if (total > 0) {
    console.log('O banco já tem dados. Nada foi alterado.');
    return;
  }

  const hash = await bcrypt.hash('admin123', 10);
  await pool.query(
    'INSERT INTO usuarios (nome, email, setor, perfil, senha_hash) VALUES ?',
    [[
      ['Administrador', 'admin@equipafacil.com', 'TI', 'administrador', hash],
      ['Rafael Mendes', 'rafael@empresa.com', 'Suporte', 'funcionario', null],
      ['Mariana Souza', 'mariana@empresa.com', 'Financeiro', 'funcionario', null],
      ['Carlos Pereira', 'carlos@empresa.com', 'Comercial', 'funcionario', null],
      ['Juliana Alves', 'juliana@empresa.com', 'Recursos Humanos', 'funcionario', null],
    ]]
  );

  await pool.query('INSERT INTO categorias (nome, descricao) VALUES ?', [[
    ['Notebook', 'Computadores portáteis'],
    ['Projetor', 'Projetores multimídia'],
    ['Mouse', 'Mouses com e sem fio'],
    ['Teclado', 'Teclados com e sem fio'],
  ]]);

  await pool.query(
    'INSERT INTO equipamentos (nome, patrimonio, categoria_id, status) VALUES ?',
    [[
      ['Notebook Dell Latitude 5420', 'PAT-00124', 1, 'emprestado'],
      ['Notebook Lenovo ThinkPad E14', 'PAT-00130', 1, 'disponivel'],
      ['Projetor Epson X49', 'PAT-00311', 2, 'emprestado'],
      ['Projetor BenQ MH535', 'PAT-00312', 2, 'disponivel'],
      ['Mouse Logitech M170', 'PAT-00457', 3, 'disponivel'],
      ['Teclado Logitech K380', 'PAT-00502', 4, 'disponivel'],
    ]]
  );

  // Dois empréstimos já vencidos (datas relativas a hoje)
  await pool.query(
    `INSERT INTO emprestimos (usuario_id, equipamento_id, data_retirada, data_prevista) VALUES
       (3, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
       (4, 3, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY))`
  );

  console.log('Dados de exemplo criados.');
  console.log('Login do administrador: admin@equipafacil.com / admin123');
}

main()
  .catch((err) => { console.error('Erro ao popular o banco:', err.message); process.exitCode = 1; })
  .finally(() => pool.end());
