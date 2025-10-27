const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3000;
const SECRET_KEY = 'grupo4ucb';

// Middleware para parsear JSON
app.use(bodyParser.json());

// --- Banco de Dados Falso ---
const users = [
  { id: 1, email: 'user1@teste.com', senha: '12345' },
  { id: 2, email: 'user2@teste.com', senha: 'abc123' },
  // Adicione mais usuários se quiser
];

const sampleEvents = [
  { id: 1, name: 'Festival de Música', location: 'São Paulo' },
  { id: 2, name: 'Conferência Tech', location: 'Rio de Janeiro' },
];
// --- Fim do Banco de Dados Falso ---

/**
 * Endpoint de Login
 * Recebe email e senha, retorna um token JWT.
 * Adicionamos um delay artificial para simular a latência do banco de dados.
 */
app.post('/login', (req, res) => {
  const { email, senha } = req.body;

  // Simula busca no banco
  setTimeout(() => {
    const user = users.find(u => u.email === email && u.senha === senha);

    if (user) {
      // Cria o token
      const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, {
        expiresIn: '1h',
      });
      res.json({ token });
    } else {
      // 401 Unauthorized
      res.status(401).json({ error: 'Credenciais inválidas' });
    }
  }, 300); // 300ms de delay para simular o DB
});

/**
 * Middleware de Autenticação
 * Verifica o token JWT no header 'Authorization'
 */
function checkAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Formato "Bearer TOKEN"

  if (token == null) {
    return res.status(401).json({ error: 'Token não fornecido' }); // Unauthorized
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' }); // Forbidden
    }
    req.user = user;
    next();
  });
}

/**
 * Endpoint Protegido
 * Só pode ser acessado com um token JWT válido.
 */
app.get('/events', checkAuth, (req, res) => {
  // Retorna os eventos para o usuário autenticado
  res.json({
    user: req.user.email,
    events: sampleEvents
  });
});

// Inicia o servidor
app.listen(port, () => {
  console.log(`API de teste de carga rodando em http://localhost:${port}`);
});