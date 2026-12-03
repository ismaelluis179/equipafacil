// Conexão com o MySQL (pool de conexões)
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'equipafacil',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // datas voltam como texto "AAAA-MM-DD" (sem problemas de fuso)
});

module.exports = pool;
