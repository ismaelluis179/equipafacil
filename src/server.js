// Servidor do EquipaFácil: serve as telas (pasta public) e a API (/api)
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const { router: authRouter, exigirLogin } = require('./rotas/auth');

const app = express();

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }, // 8 horas
}));

// Rotas públicas (login) e depois as protegidas
app.use('/api', authRouter);
app.use('/api', exigirLogin);
app.use('/api', require('./rotas/equipamentos'));
app.use('/api', require('./rotas/emprestimos'));

app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Telas (HTML, CSS e JS do navegador)
app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/', (req, res) => res.redirect('/emprestimos-abertos.html'));

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`EquipaFácil rodando em http://localhost:${porta}`));
