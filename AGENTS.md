# athena-front

Painel da Athena V2: React 19, TypeScript estrito e Vite.

## Árvore oficial

- `src/app`: shell e rotas.
- `src/features`: `chat`, `conversa`, `command-center` e `configuracoes`.
- `src/componentes`: componentes compartilhados.
- `src/tema`: provider do tema (`TemaGex`), usado na raiz do app.
- `src/themes/gex`: fonte do tema GEX no formato que o CLI do Astryx exige (`gexTheme.ts` e `gexTheme.doc.mjs`). Os arquivos `gex.*` são gerados por `npm run theme` e não vão para o git.
- `src/astryx-themes.ts`: gerado pelo CLI do Astryx; não edite à mão.
- `src/api`: cliente da API. `generated/esquema.d.ts` é gerado do contrato OpenAPI do `athena-backend` e não se edita à mão; `cliente.ts` é a única peça escrita à mão.
- `src/auth`: autenticação.
- `public/`: arquivos estáticos.

Não crie pastas fora dessa árvore.

## Design system

Astryx com o tema GEX: azul `#1e6fd9`, azul profundo `#0b3d86`, ciano `#38bdf8`, fontes Geist e Geist Mono, modo escuro como padrão. Use componentes do Astryx (`npx astryx component`) e tokens do tema; não escreva cor, fonte ou espaçamento soltos. Mudou o tema: rode `npm run theme` e confira com `npm run theme:check`. O CI roda essa conferência depois do build.

## Verificações

Rode `npm run lint`, `npm test` e `npm run build` antes de abrir PR. O fluxo git está na skill `gex-fluxo-git`.

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
