# athena-front

Athena V2 · painel do agente de atendimento (React 19, TypeScript e Vite, com o design system Astryx no tema GEX). O tema é gerado por `npm run theme`, que roda sozinho antes de `dev`, `build`, `lint` e `test`.

## Rodar local

Pré-requisito: Node 24 ou superior.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173`. Com o backend no ar, a rota inicial leva ao login; sem ele, aparece o aviso de que não foi possível confirmar a sessão.

As chamadas a `/v1` e `/health` vão por proxy para `http://localhost:8000`. Para usar outro servidor, defina `ATHENA_BACKEND` com o endereço dele no `.env.local` ou como variável de ambiente.

## Produção

O app chama `/v1` na própria origem e a imagem nginx só serve os arquivos estáticos. `/v1` e `/health` precisam ser roteados para o backend no mesmo endereço do painel. Se um pedido a `/v1/` ou `/health` chegar ao nginx, a resposta é 502, sinal de que falta essa regra de roteamento.

## Verificações

```bash
npm run lint
npm test
npm run build
```

A CI roda lint, test, build e gitleaks em toda PR para `development` e `main`.

## Tipos da API

`src/api/generated/esquema.d.ts` é gerado do contrato OpenAPI que fica no repositório `athena-backend`, em `openapi/openapi.yaml`. Com os dois repositórios lado a lado, gere de novo sempre que o contrato mudar:

```bash
npx -y -p openapi-typescript@7.13.0 -p typescript@5.9.3 openapi-typescript ../athena-backend/openapi/openapi.yaml -o src/api/generated/esquema.d.ts
```

O gerador roda fora das dependências do projeto porque ainda pede TypeScript 5, e o projeto usa TypeScript 6.

O `api` de `src/api` chama sempre `/v1`. O `/health` fica na raiz do servidor e não passa por ele.

## Painel dentro do Chatwoot

O build lê duas variáveis, que entram como argumentos de build da imagem (`--build-arg`):

- `VITE_CHATWOOT_URL`: endereço do Chatwoot. Define de onde o painel aceita a conversa aberta, monta o link "abrir no Chatwoot" e entra no cabeçalho `Content-Security-Policy: frame-ancestors`, que deixa só o Chatwoot embutir o app. Formato: `http(s)://host[:porta]` em minúsculas, com ou sem caminho. Espaços e quebras de linha nas pontas são ignorados; um valor fora do formato interrompe o build da imagem.
- `VITE_CHATWOOT_CONTA`: número da conta no Chatwoot, usado no link da conversa.

Sem `VITE_CHATWOOT_URL`, nenhum outro site consegue embutir o app e o painel não recebe a conversa do Chatwoot. Em desenvolvimento, as duas ficam no `.env.local`.

## Fluxo git

- `main` é produção e `development` é integração; as duas só recebem código por PR.
- Cada issue tem uma branch curta `feature/`, `fix/` ou `chore/`, criada de `development`.
- Commits seguem Conventional Commits e cada PR soma até 300 linhas, sem contar lockfiles.
- A PR entra em `development` por squash, com CI verde; a release vai de `development` para `main` com tag semver.
- As regras completas estão na skill `gex-fluxo-git`.
