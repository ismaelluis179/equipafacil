// Envolve uma rota assíncrona: se der erro inesperado, responde 500 em vez de travar.
function rota(fn) {
  return (req, res) => {
    fn(req, res).catch((err) => {
      console.error(err);
      res.status(500).json({ erro: 'Erro interno do servidor. Tente novamente.' });
    });
  };
}

module.exports = { rota };
