# EquipaFácil – Fase 4 (Desenvolvimento)

Sistema de empréstimo e controle de equipamentos, feito em **JavaScript**:

- **Navegador (telas):** HTML + CSS + JavaScript puro (pasta `public/`)
- **Servidor:** Node.js + Express (pasta `src/`)
- **Banco de dados:** MySQL (script em `banco/`)

## O que já funciona

| Tela (wireframe) | Arquivo | O que faz |
|---|---|---|
| 1. Login | `public/login.html` | Entra com e-mail e senha do administrador (senha com hash, RNF02) |
| 2. Cadastro de equipamento | `public/equipamento-novo.html` | **Funcionalidade 1** – grava equipamento com status "disponivel" (RF02) |
| 3. Novo empréstimo | `public/emprestimo-novo.html` | **Funcionalidade 2** – grava empréstimo e muda o status para "emprestado" (RF04, RF06) |
| 4. Empréstimos em aberto | `public/emprestimos-abertos.html` | Lista os empréstimos sem devolução, destaca atrasados e registra a devolução (RF05, RF08) |

## Como rodar (passo a passo)

1. Instale o **Node.js 18 ou mais novo** (nodejs.org) e o **MySQL 8** (o mesmo que você usa no Workbench).
2. No **MySQL Workbench**, abra e execute `banco/criar_banco_equipafacil.sql` (cria o banco e as 5 tabelas).
3. Copie `.env.example` para `.env` e coloque a **senha do seu MySQL** em `DB_PASSWORD`.
4. No terminal, dentro da pasta do projeto:
   ```
   npm install
   npm run seed
   npm start
   ```
   - `npm install` baixa as bibliotecas.
   - `npm run seed` cria dados de exemplo (rode **uma vez**).
   - `npm start` liga o sistema.
5. Abra **http://localhost:3000** no navegador.
6. Login de exemplo: **admin@equipafacil.com** / senha **admin123**.

## Estrutura

```
equipafacil/
├── banco/
│   ├── criar_banco_equipafacil.sql   script das tabelas (seção 5.2 do relatório)
│   └── seed.js                       dados de exemplo
├── src/
│   ├── server.js                     liga o servidor e as rotas
│   ├── db.js                         conexão com o MySQL
│   ├── validacao.js                  regras de validação dos formulários
│   ├── validacao.teste.js            testes simples (npm test)
│   └── rotas/
│       ├── auth.js                   login / logout
│       ├── equipamentos.js           FUNCIONALIDADE 1
│       └── emprestimos.js            FUNCIONALIDADE 2 + devolução + lista
└── public/                           telas
    ├── *.html
    ├── css/estilo.css
    └── js/                           um arquivo JS por tela + api.js e layout.js
```

## Para o relatório

- **5.1 Tecnologias:** JavaScript (Node.js), MySQL (MySQL Workbench), IDE a sua escolha (ex.: VS Code), repositório Git (GitHub).
- **5.3 Funcionalidade 1 (código):** `src/rotas/equipamentos.js` (rota `POST /equipamentos`) e `public/js/equipamento-novo.js`.
- **5.4 Funcionalidade 2 (código):** `src/rotas/emprestimos.js` (rota `POST /emprestimos`) e `public/js/emprestimo-novo.js`.
  Cole só o trecho principal, como texto.

## Plano de testes (Fase 5) – como executar

| ID | Como testar | Resultado esperado |
|---|---|---|
| CT01 | Tela "Equipamentos": preencha tudo e clique em Salvar | Mensagem de sucesso e equipamento na lista como "Disponível" |
| CT02 | Mesma tela, deixe o nome vazio e clique em Salvar | "Informe o nome do equipamento." e nada é salvo |
| CT03 | "Novo empréstimo": escolha funcionário, equipamento e data futura e clique em Confirmar | Sucesso; o equipamento some da lista de disponíveis e aparece em "Empréstimos em aberto" |
| CT04 | Tente emprestar um equipamento que já está emprestado (ex.: abra a tela em duas abas e confirme nas duas) | "Este equipamento já está emprestado." |
| CT05 | "Novo empréstimo": escolha uma data anterior a hoje | "A data prevista de devolução não pode ser anterior à data de retirada." |

Dica: tire os prints do resultado de cada teste e, no MySQL Workbench, confira as tabelas com
`SELECT * FROM equipamentos;` e `SELECT * FROM emprestimos;`.

## Observações

- Usuários **funcionários** não fazem login: quem registra tudo é o administrador (como no relatório).
- Não há tela de exclusão: o banco também impede apagar equipamento ou usuário com empréstimos (RNF04).
- Para testar os dois "atrasados" de exemplo, use os dados criados pelo `npm run seed`.
