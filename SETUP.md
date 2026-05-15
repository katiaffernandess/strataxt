# Strat Tax — CNIS Analyzer · Guia de Setup

## Pré-requisitos
- Node.js 18+ → https://nodejs.org
- Conta Clerk → https://clerk.com
- Conta Supabase → https://supabase.com
- Chave OpenAI → https://platform.openai.com
- Conta Vercel → https://vercel.com

---

## 1. Instalar Node.js
Baixe em https://nodejs.org/en/download e instale a versão LTS.

## 2. Instalar dependências
```bash
cd strataxt
npm install
```

## 3. Configurar Clerk
1. Acesse https://clerk.com → "Create application"
2. Nome: **Strat Tax** | Habilite Email + Google
3. Em "API Keys" copie:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

## 4. Configurar Supabase
1. Acesse https://supabase.com → "New project"
2. Nome: **strataxt** | Região: **South America (São Paulo)**
3. Em Settings → API copie:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon/public)
   - `SUPABASE_SERVICE_ROLE_KEY` (service_role — nunca exponha)
4. Acesse **SQL Editor** e execute o conteúdo de `supabase/migrations/001_schema.sql`
5. Em Storage → "New bucket":
   - Nome: `cnis-files`
   - Public: **OFF** (privado)

## 5. Configurar OpenAI
1. Acesse https://platform.openai.com/api-keys
2. Crie uma chave → copie o valor para `OPENAI_API_KEY`

## 6. Criar .env.local
```bash
cp .env.local.example .env.local
```
Edite `.env.local` com todas as chaves acima.

## 7. Rodar localmente
```bash
npm run dev
```
Acesse: http://localhost:3000

## 8. Deploy no Vercel
```bash
npm install -g vercel
vercel
```
Ou conecte o repositório GitHub em https://vercel.com/new e configure as mesmas variáveis de ambiente no painel do Vercel.

---

## Estrutura do projeto

```
strataxt/
├── app/
│   ├── layout.tsx              # Root layout + ClerkProvider
│   ├── page.tsx                # Redirect para /dashboard
│   ├── sign-in/                # Página de login (Clerk)
│   ├── sign-up/                # Página de cadastro (Clerk)
│   ├── dashboard/
│   │   ├── page.tsx            # Lista de análises do usuário
│   │   ├── nova/page.tsx       # Upload + análise nova
│   │   └── analise/[id]/       # Visualizar análise salva
│   └── api/
│       ├── parse-cnis/         # OpenAI: extrai dados do CNIS
│       ├── generate-laudo/     # OpenAI: gera laudo de auditoria
│       └── analises/           # CRUD de análises no Supabase
├── components/analyzer/        # Componentes da interface
├── lib/
│   ├── inss.ts                 # Cálculo INSS e competências
│   ├── selic.ts                # Acumulação SELIC
│   └── supabase/               # Clientes Supabase
├── types/cnis.ts               # Tipos TypeScript
└── supabase/migrations/        # Schema SQL
```

## Custos estimados (plano free)

| Serviço    | Limite grátis         |
|------------|----------------------|
| Vercel     | Ilimitado (hobby)    |
| Clerk      | 10.000 MAU/mês       |
| Supabase   | 500 MB DB, 1 GB storage |
| OpenAI     | Pago por uso (~R$ 0,20/análise com GPT-4o) |
