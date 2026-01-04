# Sorteador de Rolês

Aplicação web construída com Next.js (App Router) + TypeScript, Tailwind e Supabase que permite que grupos de amigos cadastrem indicações de lugares com privacidade e façam sorteios anônimos.

## Requisitos

- Node.js 20+
- npm 10+
- Conta Supabase

## Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com/).
2. No SQL Editor do projeto, execute o conteúdo de `../supabase/migrations/001_init.sql` para criar tabelas, relacionamentos e políticas RLS.
3. Em Authentication → Providers, mantenha o provedor de email habilitado (o app usa magic link via OTP).
4. Copie:
   - `Project URL`
   - `anon public key`
   - `service_role key` (apenas uso server-side)

## Variáveis de ambiente

Crie o arquivo `.env.local` na pasta `app` com base em `.env.example`:

```bash
cp .env.example .env.local
```

Preencha:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (nunca exponha no cliente; no Vercel marque como `Encrypted` e apenas server)

## Instalação e scripts

```bash
npm install         # instala dependências
npm run dev         # ambiente local em http://localhost:3000
npm run lint        # checagem eslint
npm run build       # build de produção (usado no deploy)
npm start           # roda build em modo produção
```

## Fluxo principal

- Home: autenticação por email, criação de grupo (gera `invite_code`) e entrada em grupo via código.
- Página do grupo:
  - Aba **Minhas indicações**: CRUD de sugestões privadas por usuário, limite de 5 registros por grupo.
  - Aba **Sorteio**: botão que chama `/api/draw` (route handler) usando o Supabase Service Role. O endpoint verifica se o usuário pertence ao grupo, sorteia uma indicação sem expor o autor e registra o resultado na tabela `draws`. Há também `/api/draw/history` para exibir os últimos 10 sorteios.

## Segurança

- Todas as tabelas têm RLS ativo.
- Policies em `suggestions` restringem qualquer operação a `user_id = auth.uid()`.
- `groups` e `group_members` usam policies baseadas em membership para SELECT; inserts exigem `auth.uid()`.
- Sorteios e histórico usam o Service Role apenas no servidor e nunca retornam `user_id`.

## Deploy (Vercel)

1. Conecte o repositório ao Vercel.
2. Configure as mesmas variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) no projeto Vercel.
3. Execute `npm run build` durante o deploy (já é o script padrão).
4. Garanta que as migrations do Supabase foram aplicadas antes do primeiro deploy.

## Estrutura relevante

- `src/app/page.tsx`: dashboard com grupos dos quais o usuário participa.
- `src/app/groups/[groupId]/page.tsx`: fluxo completo do grupo (abas, formulários).
- `src/app/api/draw/*`: endpoints server-side com service role.
- `src/app/actions.ts`: Server Actions para grupos e sugestões.
- `src/lib/supabase/*`: factories para clientes Supabase (browser, server e service role).
- `supabase/migrations/001_init.sql`: schema + RLS.

Com isso o app está pronto para uso local e deploy na Vercel, mantendo a privacidade exigida pelo sorteio.
