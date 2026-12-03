# athena-front

Athena V2 · painel do agente de atendimento (React 19, TypeScript e Vite; o design system GEX via Astryx entra em tarefa própria).

## Rodar local

Pré-requisito: Node 24 ou superior.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173` e a rota inicial mostra "Athena".

As chamadas a `/v1` e `/health` vão por proxy para `http://localhost:8000`. Para usar outro servidor, defina `ATHENA_BACKEND` com o endereço dele no `.env.local` ou como variável de ambiente.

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

## Fluxo git

- `main` é produção e `development` é integração; as duas só recebem código por PR.
- Cada issue tem uma branch curta `feature/`, `fix/` ou `chore/`, criada de `development`.
- Commits seguem Conventional Commits e cada PR soma até 300 linhas, sem contar lockfiles.
- A PR entra em `development` por squash, com CI verde; a release vai de `development` para `main` com tag semver.
- As regras completas estão na skill `gex-fluxo-git`.
