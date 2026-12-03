// FUNCIONALIDADE 1 - Cadastro de equipamento (RF01, RF02)
const express = require('express');
const pool = require('../db');
const { rota } = require('../util');
const { validarEquipamento } = require('../validacao');

const router = express.Router();

// Lê as categorias para preencher a lista da tela
router.get('/categorias', rota(async (req, res) => {
  const [categorias] = await pool.query('SELECT id, nome FROM categorias ORDER BY nome');
  res.json(categorias);
}));

// Lista equipamentos (opcional: ?status=disponivel)
router.get('/equipamentos', rota(async (req, res) => {
  let sql = `SELECT eq.id, eq.nome, eq.patrimonio, c.nome AS categoria, eq.status
               FROM equipamentos eq
               JOIN categorias c ON c.id = eq.categoria_id`;
  const params = [];
  if (req.query.status === 'disponivel') {
    sql += ' WHERE eq.status = ?';
    params.push('disponivel');
  }
  sql += ' ORDER BY eq.nome';
  const [equipamentos] = await pool.query(sql, params);
  res.json(equipamentos);
}));

// Grava um equipamento novo, sempre com status "disponivel"
router.post('/equipamentos', rota(async (req, res) => {
  const erros = validarEquipamento(req.body);
  if (erros.length) return res.status(400).json({ erro: erros.join(' ') });

  const { nome, patrimonio, categoria_id } = req.body;

  const [[categoria]] = await pool.query('SELECT id FROM categorias WHERE id = ?', [categoria_id]);
  if (!categoria) return res.status(400).json({ erro: 'Categoria não encontrada.' });

  try {
    const [resultado] = await pool.query(
      "INSERT INTO equipamentos (nome, patrimonio, categoria_id, status) VALUES (?, ?, ?, 'disponivel')",
      [nome.trim(), patrimonio.trim(), categoria_id]
    );
    res.status(201).json({ id: resultado.insertId, mensagem: 'Equipamento cadastrado com sucesso.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um equipamento com esse código de patrimônio.' });
    }
    throw err;
  }
}));

module.exports = router;
