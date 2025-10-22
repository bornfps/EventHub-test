# EventHub — Sistema de Gerenciamento de Eventos

Projeto front-end para cadastro e gerenciamento de eventos, pensado para a disciplina de Teste de Software.

Descrição rápida
- Single-page app com HTML5, CSS3 (Bootstrap) e JavaScript modular.
- Persistência simulada via `localStorage`.
- Interfaces: login (simulado), dashboard de eventos, modal de cadastro/edição, modal de detalhes e confirmação de exclusão.

Funcionalidades principais
- Tela de Login (simulado)
	- Campos: e-mail e senha
	- Validação de campos obrigatórios
	- Redirecionamento simulado para o dashboard
- Dashboard de Eventos
	- Lista de eventos (cards)
	- Botão "Adicionar Novo Evento"
	- Ações por evento: Detalhes, Editar, Excluir
- Formulário de Cadastro/Edição
	- Campos: nome, descrição, data, horário, local
	- Validações:
		- Data deve ser maior que hoje
		- Nome único (case-insensitive)
		- Local único (case-insensitive)
	- Feedback via toasts e mensagens inline
- Visualização de Detalhes
	- Modal com informações completas

Estrutura do projeto
- `index.html` — página principal
- `css/style.css` — estilos adicionais
- `js/storage.js` — camada de persistência (localStorage) com comentários onde integrar API/BD
- `js/auth.js` — autenticação simulada (comentários com pontos de integração)
- `js/events.js` — lógica de negócio (create/list/update/delete)
- `js/ui.js` — renderização, modais, toasts e limpeza de estado
- `js/main.js` — orquestração, validações e bindings

Como rodar
Esta é uma aplicação estática. Recomenda-se servir via servidor HTTP local para evitar problemas de CORS ao testar integrações.

Exemplos (PowerShell):

Usando Python:
```powershell
python -m http.server 8000
# Abrir http://localhost:8000
```

Usando npx http-server (Node.js):
```powershell
npx http-server -c-1 . -p 8080
# Abrir http://localhost:8080
```

Pontos de integração com Backend / Banco de Dados
Todos os pontos onde o front hoje usa `localStorage` têm comentários indicando onde seria feita a chamada ao backend. Principais endpoints sugeridos:

- Autenticação
	- POST /api/auth/login — autenticar usuário (retornar token/session)
	- POST /api/auth/logout — invalidar sessão
	- GET /api/auth/me — obter/validar usuário corrente

- Eventos
	- GET /api/events — listar eventos
	- GET /api/events/:id — detalhes do evento
	- POST /api/events — criar evento
	- PUT /api/events/:id — atualizar evento
	- DELETE /api/events/:id — excluir evento

Nos arquivos `js/storage.js`, `js/events.js` e `js/main.js` existem comentários em português que mostram exemplos pseudocódigo de chamadas `fetch` para esses endpoints.

Testabilidade (E2E / Playwright / Cypress)
Todos os elementos importantes possuem `id` e muitos possuem `data-testid` para testes E2E. Exemplos:

- Login
	- `#login-email` / `data-testid="input-login-email"`
	- `#login-password` / `data-testid="input-login-password"`
	- `#btn-login` / `data-testid="btn-login"`

- Dashboard / Eventos
	- `#btn-add-event` / `data-testid="btn-add-event"`
	- Evento (card): `data-testid="event-name-<id>"`
	- Botões por evento: `data-testid="btn-details-<id>", btn-edit-<id>, btn-delete-<id>`

- Formulário de evento
	- `#event-name` / `data-testid="input-event-name"`
	- `#event-date` / `data-testid="input-event-date"`
	- `#event-time` / `data-testid="input-event-time"`
	- `#event-location` / `data-testid="input-event-location"`
	- `#btn-save-event` / `data-testid="btn-save-event"`
	- Mensagens inline (para asserts): `#error-event-name`, `#error-event-date`, `#error-event-location`

Casos de teste sugeridos
- Validação de login (campos obrigatórios)
- Criação de evento: falha se data <= hoje (assert toast + `#error-event-date`)
- Criação de evento: falha se nome duplicado (assert toast + `#error-event-name`)
- Criação de evento: falha se local duplicado (assert toast + `#error-event-location`)
- Edição: não contar conflito com o próprio evento
- Exclusão: fluxo de confirmação (modal)

Mock de API local (opcional)
Para testar integrações locais, você pode usar `json-server`:

```powershell
# instalar json-server (uma vez)
npm install -g json-server
# criar db.json com { "events": [] }
json-server --watch db.json --port 3000
# endpoints em http://localhost:3000/events
```

Identificação
- Nome do projeto: EventHub — Sistema de Gerenciamento de Eventos
- Desenvolvido por: Arthur Lima Gomes (front end)
- Parte: Front-end
- Disciplina: Teste de Software
- Repositório:https://github.com/bornfps/EventHub-test
