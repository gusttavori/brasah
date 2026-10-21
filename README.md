# BRASAH — Plataforma Audiovisual Comercial

Plataforma SaaS moderna para streaming de cursos, treinamentos e especializações em edição e produção audiovisual cinematográfica. Desenvolvida para alta performance, segurança robusta com controle de acesso baseado em funções (RBAC), player com salvamento contínuo de progresso e gestão administrativa de matrículas e conteúdo.

---

## 1. Visão Geral da Arquitetura

O projeto é estruturado como um monorepo contendo backend e frontend desacoplados:

```
bshfilmes/
├── backend/
│   ├── prisma/              # Modelagem de dados, migrations e schema PostgreSQL
│   ├── uploads/             # Armazenamento local seguro de mídias enviadas (UUID)
│   ├── scripts/             # Testes de integração E2E e automação
│   └── src/
│       ├── config/          # Instância do Prisma Client e pool PostgreSQL
│       ├── controllers/     # Controladores HTTP (Auth, Cursos, Aulas, Alunos, Webhooks, Uploads)
│       ├── middlewares/     # JWT, RBAC (requireAdmin), rate limiting e erro global
│       ├── routes/          # Definição e proteção das rotas da API
│       ├── services/        # Regras de negócio e integrações externas (Resend, etc.)
│       └── utils/           # Utilitários (JWT, catchAsync)
│
└── frontend/
    ├── public/              # Favicon BRASAH e assets estáticos
    ├── src/
    │   ├── assets/          # Ícones e imagens
    │   ├── components/      # Landing page, layout e ProtectedRoute
    │   ├── contexts/        # AuthContext com persistência de tema e sessão BRASAH
    │   ├── pages/
    │   │   ├── Admin/       # Dashboard, Alunos, Conteúdo, Configurações, CursoDetalhes
    │   │   ├── Aluno/       # DashboardAluno, Aula (Player Avançado), PerfilAluno, CursoDetalhes
    │   │   ├── Auth/        # Login, RecuperarSenha, RedefinirSenha
    │   │   └── System/      # NotFound (404)
    │   └── services/        # Axios clients para API de auth, cursos, alunos, aulas e uploads
```

---

## 2. Tecnologias Utilizadas

### Frontend
- **React 19** com **Vite 8** (Fast HMR e bundle otimizado).
- **React Router v7** para roteamento declarativo e rotas protegidas (`ProtectedRoute`).
- **react-hot-toast** para notificações fluidas ao usuário.
- **lucide-react** e **react-icons** para iconografia contemporânea.
- **@dnd-kit** (core, sortable, utilities) para reordenação drag-and-drop de módulos no painel admin.
- **CSS Puro / CSS Modules**: Design minimalista, paleta em modo escuro profundo (`#09090b`), gradientes roxo neon (`#9333ea`, `#c084fc`), skeletons e efeitos de glassmorphism.

### Backend
- **Node.js (ES Modules)** com **Express 5**.
- **Prisma ORM 7** com `@prisma/adapter-pg` e pooling Neon PostgreSQL.
- **PostgreSQL Serverless (Neon)** com conexões SSL seguras.
- **bcryptjs** (hashing de senhas com salt 10) e **jsonwebtoken** (JWT).
- **express-rate-limit** para mitigação de força bruta em `/auth/login`, `/auth/forgot-password` e `/auth/reset-password`.
- **multer** para upload seguro de mídias com nomes gerados por UUID e validação estrita de MIME types.
- **Resend SDK** para envio real de e-mails transacionais (boas-vindas e redefinição de senha).

---

## 3. Segurança e Controle de Acesso (RBAC)

1. **Separação Rígida de Papéis (`Role`)**:
   - `STUDENT`: Visualiza seus cursos matriculados, assiste aulas autorizadas, salva progresso contínuo e atualiza seu perfil.
   - `ADMIN`: Gerencia cursos, cria/edita/exclui módulos e aulas, visualiza métricas financeiras reais, altera status de alunos (Ativo/Bloqueado) e gera links seguros de redefinição de senha.
2. **Proteção no Backend**:
   - Endpoints administrativos possuem middleware `requireAdmin`. Clientes que enviem papéis arbitrários são impedidos de executar ações privilegiadas.
   - Cadastro público força `role: 'STUDENT'`, impossibilitando auto-escalonamento de privilégios.
3. **Contas Bloqueadas**:
   - O middleware `authenticate` consulta o status no banco de dados. Usuários com `status === 'Bloqueado'` têm acesso suspenso instantaneamente, mesmo com token válido.
4. **Recuperação Segura de Senha**:
   - Geração de tokens de 32 bytes criptograficamente aleatórios com expiração curta (30 minutos).
   - O token cru nunca é salvo no banco de dados; apenas seu hash SHA-256 é persistido.
   - Prevenção total de enumeração de contas (respostas idênticas para e-mails cadastrados e não cadastrados).
   - Invalidação automática após o uso (prevenção contra replay attacks).

---

## 4. Player de Vídeo e Progresso de Aprendizagem

- **Suporte Híbrido**:
  - Arquivos de vídeo diretos (MP4/WebM) com player HTML5 customizado: Play/Pause, Seekbar interativa, controle de volume, mudo, seletor de velocidade (`0.5x`, `0.75x`, `1.0x`, `1.25x`, `1.5x`, `2.0x`) e modo Tela Cheia.
  - Links do YouTube com conversão automática para embed e parâmetro de retomada de tempo (`&start=SEGUNDOS`).
- **Retomada Inteligente**:
  - Ao entrar em uma aula com progresso salvo (> 5s), o player automaticamente posiciona a reprodução no segundo exato onde o aluno parou e exibe aviso sutil.
- **Persistência Contínua**:
  - Salva a posição e percentual assistido no servidor a cada 10 segundos de reprodução, ao pausar e ao finalizar o vídeo.
  - Toggle inteligente de aula concluída persistido na tabela `LessonProgress`.

---

## 5. Instalação e Execução Local

### Pré-requisitos
- Node.js 18+ instalado
- Conta Neon PostgreSQL (ou PostgreSQL local)
- Conta Resend (opcional, para envio real de e-mails em desenvolvimento)

### Passo 1: Configurar Variáveis de Ambiente

No diretório `backend`:
```bash
cp .env.example .env
```
Preencha a variável `DATABASE_URL`, `JWT_SECRET`, e opcionalmente `RESEND_API_KEY`.

No diretório `frontend`:
```bash
cp .env.example .env
```

### Passo 2: Instalar Dependências e Sincronizar Banco

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma db push

# Frontend
cd ../frontend
npm install
```

### Passo 3: Executar em Desenvolvimento

Em dois terminais separados:

```bash
# Terminal 1: Backend (porta 3000)
cd backend
npm run dev

# Terminal 2: Frontend (porta 5173)
cd frontend
npm run dev
```

---

## 6. Execução dos Testes Automatizados

Com o backend rodando na porta 3000, execute a suíte de testes de integração e auditoria:

```bash
cd backend
node scripts/run-e2e-audit.js
node scripts/test-password-reset-cycle.js
node scripts/test-lesson-progress.js
```

Para validar a integridade do bundle do frontend:
```bash
cd frontend
npm run build
```

---

## 7. Preparação para Produção

- **Frontend (Vercel / Netlify / Cloudflare Pages)**:
  - Comando de build: `npm run build`
  - Diretório de saída: `dist`
  - Variável de ambiente: `VITE_API_URL=https://sua-api.brasah.com.br`
- **Backend (Render / Railway / Fly.io)**:
  - Comando de inicialização: `npm start`
  - Variáveis obrigatórias: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `API_BASE_URL`.
  - Health check: `GET /health` (retorna `{ status: "ok" }`).

---

## 8. Licença e Direitos

© BRASAH. Todos os direitos reservados.
