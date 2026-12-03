// FUNCIONALIDADE 2 - Registro de empréstimo (RF04, RF06) + devolução e lista (RF05, RF08)
const express = require('express');
const pool = require('../db');
const { rota } = require('../util');
const { validarEmprestimo } = require('../validacao');

const router = express.Router();

// Funcionários para a lista da tela de empréstimo
router.get('/funcionarios', rota(async (req, res) => {
  const [funcionarios] = await pool.query(
    "SELECT id, nome, setor FROM usuarios WHERE perfil = 'funcionario' ORDER BY nome"
  );
  res.json(funcionarios);
}));

// Registra um empréstimo. Tudo acontece numa transação:
// ou grava o empréstimo E muda o status, ou não grava nada.
router.post('/emprestimos', rota(async (req, res) => {
  const erros = validarEmprestimo(req.body);
  if (erros.length) return res.status(400).json({ erro: erros.join(' ') });

  const { usuario_id, equipamento_id, data_prevista } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // FOR UPDATE trava a linha: evita dois empréstimos do mesmo equipamento ao mesmo tempo
    const [[equipamento]] = await conn.query(
      'SELECT status FROM equipamentos WHERE id = ? FOR UPDATE', [equipamento_id]
    );
    if (!equipamento) {
      await conn.rollback();
      return res.status(404).json({ erro: 'Equipamento não encontrado.' });
    }
    // RF06 - não empresta equipamento que já está emprestado
    if (equipamento.status !== 'disponivel') {
      await conn.rollback();
      return res.status(409).json({ erro: 'Este equipamento já está emprestado.' });
    }

    const [[funcionario]] = await conn.query(
      "SELECT id FROM usuarios WHERE id = ? AND perfil = 'funcionario'", [usuario_id]
    );
    if (!funcionario) {
      await conn.rollback();
      return res.status(404).json({ erro: 'Funcionário não encontrado.' });
    }

    // RF04 - data prevista não pode ser anterior à retirada (a retirada é hoje)
    const [[{ hoje }]] = await conn.query('SELECT CURDATE() AS hoje');
    if (data_prevista < hoje) {
      await conn.rollback();
      return res.status(400).json({ erro: 'A data prevista de devolução não pode ser anterior à data de retirada.' });
    }

    await conn.query(
      'INSERT INTO emprestimos (usuario_id, equipamento_id, data_retirada, data_prevista) VALUES (?, ?, CURDATE(), ?)',
      [usuario_id, equipamento_id, data_prevista]
    );
    await conn.query("UPDATE equipamentos SET status = 'emprestado' WHERE id = ?", [equipamento_id]);

    await conn.commit();
    res.status(201).json({ mensagem: 'Empréstimo registrado com sucesso.' });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// Empréstimos sem devolução. Atrasado = data prevista anterior a hoje (RF08).
router.get('/emprestimos/abertos', rota(async (req, res) => {
  const [linhas] = await pool.query(
    `SELECT e.id, u.nome AS funcionario, u.setor, eq.nome AS equipamento, eq.patrimonio,
            e.data_retirada, e.data_prevista,
            GREATEST(DATEDIFF(CURDATE(), e.data_prevista), 0) AS dias_atraso
       FROM emprestimos e
       JOIN usuarios u ON u.id = e.usuario_id
       JOIN equipamentos eq ON eq.id = e.equipamento_id
       LEFT JOIN devolucoes d ON d.emprestimo_id = e.id
      WHERE d.id IS NULL
      ORDER BY dias_atraso DESC, e.data_prevista ASC`
  );
  res.json(linhas.map((l) => ({ ...l, dias_atraso: Number(l.dias_atraso) })));
}));

// Registra a devolução e libera o equipamento (RF05)
router.post('/emprestimos/:id/devolucao', rota(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ erro: 'Empréstimo inválido.' });

  const observacoes = String((req.body && req.body.observacoes) || '').trim();
  if (observacoes.length > 200) {
    return res.status(400).json({ erro: 'As observações devem ter no máximo 200 caracteres.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[emprestimo]] = await conn.query(
      'SELECT equipamento_id FROM emprestimos WHERE id = ? FOR UPDATE', [id]
    );
    if (!emprestimo) {
      await conn.rollback();
      return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    }
    const [[jaDevolvido]] = await conn.query('SELECT id FROM devolucoes WHERE emprestimo_id = ?', [id]);
    if (jaDevolvido) {
      await conn.rollback();
      return res.status(409).json({ erro: 'Este empréstimo já foi devolvido.' });
    }

    await conn.query(
      'INSERT INTO devolucoes (emprestimo_id, data_devolucao, observacoes) VALUES (?, CURDATE(), ?)',
      [id, observacoes || null]
    );
    await conn.query("UPDATE equipamentos SET status = 'disponivel' WHERE id = ?", [emprestimo.equipamento_id]);

    await conn.commit();
    res.json({ mensagem: 'Devolução registrada com sucesso.' });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

module.exports = router;
