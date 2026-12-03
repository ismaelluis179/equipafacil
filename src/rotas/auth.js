// Login do administrador (RNF02: senha guardada com hash)
const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { rota } = require('../util');

const router = express.Router();

router.post('/login', rota(async (req, res) => {
  const { email, senha } = req.body || {};
  if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }

  const [[usuario]] = await pool.query(
    "SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ? AND perfil = 'administrador'",
    [email.trim()]
  );
  const confere = usuario && usuario.senha_hash && (await bcrypt.compare(senha, usuario.senha_hash));
  if (!confere) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
  }

  req.session.usuario = { id: usuario.id, nome: usuario.nome, email: usuario.email };
  res.json({ nome: usuario.nome });
}));

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ mensagem: 'Sessão encerrada.' }));
});

router.get('/sessao', (req, res) => {
  if (!req.session.usuario) return res.status(401).json({ erro: 'Faça login para continuar.' });
  res.json(req.session.usuario);
});

// Middleware: bloqueia as rotas seguintes se não houver login
function exigirLogin(req, res, next) {
  if (!req.session.usuario) return res.status(401).json({ erro: 'Faça login para continuar.' });
  next();
}

module.exports = { router, exigirLogin };
