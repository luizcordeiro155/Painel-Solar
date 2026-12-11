# Redesign WM Solares Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesenhar o site público da WM Solares (paleta por seção, tipografia gigante, animação de rolagem leve) e dar ao `/admin` uma prévia ao vivo do site real.

**Architecture:** O app continua React + Vite + Tailwind 4, com o conteúdo em `public/site-content.json`. O conteúdo passa a ser embutido no build e completado com valores padrão do código; um modo prévia (`/?preview=1`) recebe o rascunho do admin por `postMessage` dentro de um `iframe` do mesmo domínio. Imagens locais ganham variantes AVIF/WebP geradas antes do build e servidas por um componente `Picture`.

**Tech Stack:** React 19, Vite, Tailwind 4, framer-motion, wouter, `sharp` (build), `vitest` (testes de lógica), `@fontsource-variable/archivo`, `@fontsource/instrument-serif`.

**Spec:** `docs/superpowers/specs/2026-12-10-redesign-wm-solares-design.md` (copiado para o repositório na Tarefa 1).

## Global Constraints

- Todos os caminhos abaixo são relativos a `artifacts/solar-site/`, salvo indicação.
- Branch `redesign-2026`; nada vai para `main` sem o dono fazer o merge.
- Chaves existentes do `site-content.json` não mudam de nome nem de formato; `public/site-content.json` não é editado à mão.
- Não tocar: `api/`, `server/`, `src/adminLoginEnhancer.ts`, `artifacts/api-server`, `artifacts/mockup-sandbox`, `lib/*`, SEO de `applyRouteSeo`, `sitemap.xml`, `robots.txt`, `llms.txt`.
- Marcação do login do admin mantida: `main form`, `h1`, `input[type=password]`, botão de envio.
- Paleta padrão: Sol `#FF5A1F`, Âmbar `#FFC531`, Piscina `#1557FF`, Creme `#F5EFE4`, Carvão `#17120E`.
- Animar só `transform` e `opacity`; nenhum ouvinte de `scroll` por quadro.
- Sem Google Fonts em runtime, sem WebGL, sem biblioteca de rolagem suave.
- Largura máxima do conteúdo 1600 px; alvos de toque ≥ 44 px; `env(safe-area-inset-*)` respeitado.
- pnpm; `minimumReleaseAge` do workspace não é alterado.
- Build de produção: `pnpm run build:vercel`, saída em `dist`.

## Review Focus

1. Campo ou lista apagados pelo dono (ex.: `hero.badges` vazio, `gallery.projects` vazio, `numbers` vazio): a seção some ou encolhe sem erro e sem buraco visual. → Tarefas 4–6.
2. Texto muito longo num título (80+ caracteres) em 360 px: quebra em linhas, sem rolagem horizontal. → Tarefa 4.
3. Cor inválida ou incompleta digitada em `theme.colors` (ex.: `#12`): a cor padrão é usada, o site não perde contraste. → Tarefa 1.
4. Mensagem de `postMessage` vinda de outra origem, ou rascunho que não é objeto: ignorada. → Tarefa 3.
5. Imagem remota, quebrada, ou ainda pendente de envio (data URL): aparece dentro da moldura de proporção fixa, sem salto de layout, e cai no original quando não há variante. → Tarefa 2.

---

### Task 1: Base — branch, testes, tema e valores padrão

**Files:**
- Create: `docs/superpowers/specs/2026-12-10-redesign-wm-solares-design.md` e `docs/superpowers/plans/2026-12-10-redesign-wm-solares-plan.md` (raiz do repositório)
- Create: `vitest.config.ts`, `src/lib/theme.ts`, `src/lib/theme.test.ts`, `src/lib/contentDefaults.ts`, `src/lib/contentDefaults.test.ts`
- Modify: `package.json` (scripts `test`, deps), `src/index.css` (reescrita dos tokens)

**Interfaces — Produces:**
- `type ThemeColors = { sol: string; ambar: string; piscina: string; creme: string; carvao: string }`
- `DEFAULT_THEME: ThemeColors`
- `isHex(value: unknown): value is string` — aceita só `#RRGGBB`
- `inkOn(bg: string): string` — devolve Carvão ou Creme (padrões), o de maior contraste
- `themeVars(colors?: Partial<ThemeColors>): Record<string, string>` — chaves `--c-sol`, `--c-ambar`, `--c-piscina`, `--c-creme`, `--c-carvao` e `--ink-on-sol` … `--ink-on-carvao`; cor inválida cai no padrão
- `withDefaults<T extends Record<string, any>>(content: T | null | undefined): T & { theme: { colors: ThemeColors } }` — junção profunda, o conteúdo salvo vence; listas não são mescladas

- [ ] **Step 1:** `git checkout -b redesign-2026`; copiar spec e plano para `docs/superpowers/`.
- [ ] **Step 2:** Adicionar devDeps `vitest`, `sharp`, `@fontsource-variable/archivo`, `@fontsource/instrument-serif`; script `"test": "vitest run"`; `vitest.config.ts` com alias `@` → `src` e `environment: "node"`. `pnpm install`.
- [ ] **Step 3: Testes que falham**

```ts
// theme.test.ts
expect(isHex("#FF5A1F")).toBe(true);
expect(isHex("#12")).toBe(false);
expect(isHex(12)).toBe(false);
expect(inkOn("#17120E")).toBe("#F5EFE4");
expect(inkOn("#FFC531")).toBe("#17120E");
expect(inkOn("#F5EFE4")).toBe("#17120E");
expect(themeVars({ sol: "#12" })["--c-sol"]).toBe("#FF5A1F");
expect(themeVars({ sol: "#000000" })["--ink-on-sol"]).toBe("#F5EFE4");
expect(themeVars()["--c-piscina"]).toBe("#1557FF");

// contentDefaults.test.ts
expect(withDefaults(null).theme.colors).toEqual(DEFAULT_THEME);
expect(withDefaults({ theme: { colors: { sol: "#000000" } } }).theme.colors)
  .toEqual({ ...DEFAULT_THEME, sol: "#000000" });
expect(withDefaults({ numbers: [] }).numbers).toEqual([]);          // lista salva vence
expect(withDefaults({ hero: { titleLine1: "X" } }).hero.titleLine1).toBe("X");
```

- [ ] **Step 4:** `pnpm test` → FALHA (módulos inexistentes).
- [ ] **Step 5:** Implementar `theme.ts` e `contentDefaults.ts`. Contraste por luminância relativa WCAG.
- [ ] **Step 6:** `pnpm test` → PASSA.
- [ ] **Step 7:** Reescrever `src/index.css`: remover `@import` do Google Fonts; importar as duas fontes locais em `src/main.tsx`; `--app-font-display` e `--app-font-sans` = `"Archivo Variable"`, `--app-font-serif` = `"Instrument Serif"`; expor as cinco cores como `--color-sol` … `--color-carvao` no `@theme inline` apontando para `var(--c-*)`; manter os tokens shadcn (`--background`, `--primary` etc.) remapeados para a paleta nova, porque `components/ui/*` dependem deles; utilitários `.display` (Archivo 800, `font-stretch: 115%`, caixa alta, `line-height: .9`), `.accent` (Instrument Serif itálico), `.shell` (largura máx. 1600 px com padding fluido e área segura).
- [ ] **Step 8:** `pnpm run typecheck && pnpm run build:vercel` → passam. Commit `chore: base do redesign (tema, defaults, fontes locais)`.

### Task 2: Imagens — variantes no build e `Picture`

**Files:**
- Create: `scripts/optimize-images.mjs`, `src/lib/images.ts`, `src/lib/images.test.ts`, `src/components/Picture.tsx`, `src/generated/.gitkeep`
- Modify: `package.json` (scripts), `.gitignore` (`public/_img/`, `src/generated/image-manifest.json`)

**Interfaces — Produces:**
- Manifesto `src/generated/image-manifest.json`: `Record<string, { width: number; height: number; avif: { w: number; src: string }[]; webp: { w: number; src: string }[] }>`, chaveado pelo caminho público original (ex.: `"/hero-bg.png"`).
- `resolveImage(src: string, manifest: ImageManifest): { fallback: string; width?: number; height?: number; avifSrcSet?: string; webpSrcSet?: string }`
- `<Picture src alt sizes ratio? priority? className? imgClassName? />` — `ratio` (ex.: `"4/3"`) define `aspect-ratio` da moldura; `priority` usa `loading="eager"` e `fetchpriority="high"`, senão `lazy` + `decoding="async"`.

- [ ] **Step 1: Teste que falha**

```ts
const m = { "/a.png": { width: 1600, height: 900,
  avif: [{ w: 480, src: "/_img/a-480.avif" }, { w: 960, src: "/_img/a-960.avif" }],
  webp: [{ w: 480, src: "/_img/a-480.webp" }] } };
expect(resolveImage("/a.png", m).avifSrcSet).toBe("/_img/a-480.avif 480w, /_img/a-960.avif 960w");
expect(resolveImage("/a.png", m).width).toBe(1600);
expect(resolveImage("https://x.com/b.jpg", m)).toEqual({ fallback: "https://x.com/b.jpg" });
expect(resolveImage("data:image/webp;base64,AAA", m)).toEqual({ fallback: "data:image/webp;base64,AAA" });
expect(resolveImage("", m)).toEqual({ fallback: "" });
```

- [ ] **Step 2:** `pnpm test` → FALHA.
- [ ] **Step 3:** Implementar `images.ts` e `Picture.tsx` (não renderiza `<img>` quando `src` é vazio; a moldura continua).
- [ ] **Step 4:** `scripts/optimize-images.mjs`: percorre `public/**/*.{png,jpg,jpeg,webp}` exceto `public/_img`, favicon e `og-image`/`opengraph`; para cada arquivo gera AVIF (q 50) e WebP (q 72) em 480, 960 e 1600 px (sem ampliar além do original) em `public/_img/<hash-do-caminho>-<w>.<ext>`; pula arquivos cujo destino já existe e é mais novo; escreve o manifesto. Scripts: `"images": "node scripts/optimize-images.mjs"`, e `dev`, `build`, `build:vercel` passam a rodar `pnpm run images &&` antes do vite.
- [ ] **Step 5:** `pnpm test` → PASSA. `pnpm run images` → manifesto com uma entrada por imagem local; `du -sh public/_img` bem abaixo de `public/*.png`.
- [ ] **Step 6:** Commit `feat: imagens responsivas AVIF/WebP no build`.

### Task 3: Conteúdo embutido, modo prévia e nível de movimento

**Files:**
- Create: `src/lib/previewBridge.ts`, `src/lib/previewBridge.test.ts`, `src/lib/motionTier.ts`, `src/lib/motionTier.test.ts`
- Modify: `src/lib/siteContent.tsx`, `src/main.tsx`, `index.html` (preload da imagem do topo via plugin simples em `vite.config*.ts`, ou `<link rel=preload>` injetado no build a partir de `hero.background` + manifesto)

**Interfaces — Produces:**
- `type PreviewMessage = { type: "wm-preview:content"; content: Record<string, any> } | { type: "wm-preview:focus"; section: string } | { type: "wm-preview:ready" } | { type: "wm-preview:edit"; path: string }`
- `isPreviewMode(search: string): boolean` — verdadeiro só para `?preview=1`
- `parsePreviewMessage(event: { origin: string; data: unknown }, selfOrigin: string): PreviewMessage | null`
- `detectMotionTier(env: { reducedMotion: boolean; saveData?: boolean; deviceMemory?: number; hardwareConcurrency?: number; preview?: boolean }): "full" | "lite"`
- `useMotionTier(): "full" | "lite"`; `<html data-motion="full|lite">` definido antes do primeiro render
- `useSiteContent()` passa a devolver sempre conteúdo (nunca `null`), já com `withDefaults`
- `editAttr(path: string): { "data-edit"?: string }` — só devolve o atributo em modo prévia

- [ ] **Step 1: Testes que falham**

```ts
// previewBridge.test.ts
const o = "https://www.wmsolares.com.br";
expect(isPreviewMode("?preview=1")).toBe(true);
expect(isPreviewMode("?preview=0")).toBe(false);
expect(isPreviewMode("")).toBe(false);
expect(parsePreviewMessage({ origin: "https://evil.com", data: { type: "wm-preview:content", content: {} } }, o)).toBeNull();
expect(parsePreviewMessage({ origin: o, data: { type: "wm-preview:content", content: "x" } }, o)).toBeNull();
expect(parsePreviewMessage({ origin: o, data: { type: "wm-preview:content", content: [] } }, o)).toBeNull();
expect(parsePreviewMessage({ origin: o, data: { type: "outro" } }, o)).toBeNull();
expect(parsePreviewMessage({ origin: o, data: { type: "wm-preview:focus", section: "hero" } }, o))
  .toEqual({ type: "wm-preview:focus", section: "hero" });

// motionTier.test.ts
expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("full");
expect(detectMotionTier({ reducedMotion: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("lite");
expect(detectMotionTier({ reducedMotion: false, saveData: true })).toBe("lite");
expect(detectMotionTier({ reducedMotion: false, deviceMemory: 4 })).toBe("lite");
expect(detectMotionTier({ reducedMotion: false, hardwareConcurrency: 4 })).toBe("lite");
expect(detectMotionTier({ reducedMotion: false })).toBe("full");          // navegador não informa
expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, preview: true })).toBe("lite");
```

- [ ] **Step 2:** `pnpm test` → FALHA.
- [ ] **Step 3:** Implementar os dois módulos.
- [ ] **Step 4:** `siteContent.tsx`: estado inicial = `withDefaults(import("../../public/site-content.json"))` (import estático); fora do modo prévia, busca `/site-content.json` em segundo plano e troca o estado só se o JSON for diferente; em modo prévia não busca, escuta `message`, aplica `wm-preview:content`, rola até `#<section>` em `wm-preview:focus`, e envia `wm-preview:ready` ao `parent` ao montar. O provedor aplica `themeVars(content.theme.colors)` em `document.documentElement.style`. Em modo prévia, um ouvinte de clique em captura procura o `[data-edit]` mais próximo, cancela a navegação e envia `wm-preview:edit`. `applyRouteSeo` não muda.
- [ ] **Step 5:** `pnpm test`, `pnpm run typecheck` → passam. Ajustar os componentes existentes que checavam `content === null` apenas o necessário para compilar. Commit `feat: conteúdo embutido, modo prévia e nível de movimento`.

### Task 4: Primitivas de movimento, Menu, Topo e Números

**Files:**
- Create: `src/components/motion/Reveal.tsx`, `SplitTitle.tsx`, `Marquee.tsx`, `Counter.tsx`, `src/components/Section.tsx`, `src/components/SunMark.tsx`, `src/lib/counter.ts`, `src/lib/counter.test.ts`
- Modify (reescrita): `src/components/Navbar.tsx`, `Hero.tsx`, `Numbers.tsx`, `src/pages/Home.tsx`

**Interfaces — Produces:**
- `<Section id tone="sol|ambar|piscina|creme|carvao" edit? className?>` — fundo `var(--c-<tone>)`, texto `var(--ink-on-<tone>)`, cantos superiores arredondados grandes e margem negativa para "subir" sobre a seção anterior, `data-edit` da seção
- `<Reveal delay? as?>` — opacidade + `translateY`, uma vez, por `IntersectionObserver`; no nível `lite` só opacidade
- `<SplitTitle line1 line2? as="h1|h2" edit1? edit2?>` — `line1` em `.display`, `line2` em `.accent`; entrada linha a linha
- `<Marquee items: string[]>` — CSS puro; parado no nível `lite`
- `parseCounter(value: string): { prefix: string; number: number | null; suffix: string }`; `<Counter value: string>` conta até o número ao entrar na tela e mostra o texto original quando não há número

- [ ] **Step 1: Teste que falha**

```ts
expect(parseCounter("500+")).toEqual({ prefix: "", number: 500, suffix: "+" });
expect(parseCounter("R$ 1.200")).toEqual({ prefix: "R$ ", number: 1200, suffix: "" });
expect(parseCounter("10 anos")).toEqual({ prefix: "", number: 10, suffix: " anos" });
expect(parseCounter("Sempre")).toEqual({ prefix: "", number: null, suffix: "Sempre" });
expect(parseCounter("")).toEqual({ prefix: "", number: null, suffix: "" });
```

- [ ] **Step 2:** `pnpm test` → FALHA; implementar `counter.ts`; → PASSA.
- [ ] **Step 3:** Implementar as primitivas e `Section`.
- [ ] **Step 4:** `Navbar`: pílula flutuante, encolhe após 40 px de rolagem (sentinela + `IntersectionObserver`), menu de tela cheia no celular com foco preso e fechamento por `Esc`. `Hero` (tone `sol`): `SplitTitle` com `titleLine1`/`titleLine2` em `clamp(2.75rem, 9vw, 10rem)`, `Picture priority` do `hero.background` com paralaxe leve (framer-motion `useScroll`, só no nível `full`), `SunMark` girando, `badges` como adesivos, dois botões de WhatsApp com as mensagens atuais; em 1366×768 tudo cabe sem rolar. `Numbers` (tone `ambar`): `Counter` por item + `Marquee` com `hero.badges`.
- [ ] **Step 5:** Todo texto e imagem editável recebe `{...editAttr("hero.titleLine1")}` etc.
- [ ] **Step 6:** `Home.tsx`: seções abaixo de Números carregadas com `React.lazy` + `Suspense`.
- [ ] **Step 7: Verificação no navegador** (`pnpm dev`): 360×740 e 1366×768 sem rolagem horizontal; título de 90 caracteres em `hero.titleLine1` (via prévia ou edição temporária do estado) quebra em linhas; `hero.badges: []` e `numbers: []` não deixam buraco nem erro no console.
- [ ] **Step 8:** Commit `feat: menu, topo e números redesenhados`.

### Task 5: Sistemas, Oferta, Benefícios e Sobre

**Files:** Modify (reescrita): `src/components/Services.tsx`, `Offer.tsx`, `Benefits.tsx`, `About.tsx`, `PromoBanner.tsx` (remover se não for usado em lugar nenhum)

**Interfaces — Consumes:** `Section`, `Reveal`, `SplitTitle`, `Picture`, `editAttr`, `useMotionTier`, `whatsappUrl`.

- [ ] **Step 1:** `Services` (tone `piscina`): `services.systems` como cartões `position: sticky` empilhados, cada um deslocado 24 px do anterior (nível `full` e largura ≥ 768 px; senão lista simples); `segments` como pílulas; `specialized` em grade 1/2/3 colunas.
- [ ] **Step 2:** `Offer` (tone `sol`): `titleStart`/`titleHighlight` via `SplitTitle`, lista `included`, botão com `whatsappMessageOffer`.
- [ ] **Step 3:** `Benefits` (tone `creme`): grade 1/2/3/4 colunas com `Reveal` em sequência (atraso de 60 ms por item, máx. 360 ms).
- [ ] **Step 4:** `About` (tone `creme`, sem troca de cor com Benefícios): `Picture ratio="4/5"` com selo `badgeNumber`/`badgeText`, parágrafos, `diferenciais`.
- [ ] **Step 5:** `editAttr` em todos os campos; listas vazias não renderizam o bloco.
- [ ] **Step 6: Verificação no navegador:** 360, 820, 1366, 1920 e 3440 de largura sem sobreposição; typecheck. Commit `feat: sistemas, oferta, benefícios e sobre redesenhados`.

### Task 6: Como funciona, Galeria, Depoimentos, FAQ, Contato, Rodapé e páginas legais

**Files:** Modify (reescrita): `src/components/HowItWorks.tsx`, `Gallery.tsx`, `Testimonials.tsx`, `FAQ.tsx`, `Contact.tsx`, `Footer.tsx`, `WhatsAppButton.tsx`, `src/pages/Terms.tsx`, `Privacy.tsx`, `not-found.tsx`

- [ ] **Step 1:** `HowItWorks` (tone `carvao`): passos com numeral em contorno (`-webkit-text-stroke`), linha de progresso com `scaleY` ligada a `useScroll` (nível `full`), estática no `lite`.
- [ ] **Step 2:** `Gallery` (tone `carvao`): trilho com `scroll-snap` no celular, grade no desktop; `Picture ratio="4/3"` para toda foto (as remotas caem no original); visualizador em tela cheia mantido com `closeLabel`/`prevLabel`/`nextLabel`, setas do teclado e `Esc`.
- [ ] **Step 3:** `Testimonials` (tone `ambar`): trilho com `scroll-snap`. `FAQ` (tone `creme`): sanfona do `components/ui/accordion`. `Contact` (tone `sol`): `contactSection.background` em `Picture` com sobreposição, `SplitTitle`, botão e telefone.
- [ ] **Step 4:** `Footer` (tone `carvao`): `brand.namePart1`+`namePart2` em tipografia `clamp(4rem, 18vw, 22rem)` cortada pela borda, links, crédito LHCDS e Instagram mantidos como hoje. `WhatsAppButton`: 56 px, acima da área segura do iPhone.
- [ ] **Step 5:** `Terms`, `Privacy`, `not-found`: mesma tipografia e paleta (tone `creme`), sem animações de rolagem.
- [ ] **Step 6:** `editAttr` em todos os campos. `gallery.projects: []`, `testimonials.items: []`, `faq.items: []` escondem a seção inteira.
- [ ] **Step 7: Verificação no navegador:** rolar a página inteira nos seis tamanhos da spec sem rolagem horizontal; console sem erros; `data-motion="lite"` forçado mostra tudo sem paralaxe/sticky. Commit `feat: restante das seções e páginas legais`.

### Task 7: Admin com prévia ao vivo

**Files:**
- Create: `src/pages/admin/AdminEditor.tsx`, `FieldRenderer.tsx`, `PreviewPane.tsx`, `ChangesBar.tsx`, `labels.ts`, `usePreviewSync.ts`, `contentOps.ts`, `contentOps.test.ts`, `src/lib/resizeImage.ts`, `dev/adminApiMock.ts`
- Modify: `src/pages/Admin.tsx` (fica com login + carregamento e delega a `AdminEditor`), `vite.config.ts` (plugin do mock, só em `serve`), `vercel.json`

**Interfaces — Consumes:** `PreviewMessage`, `withDefaults`, `isHex`, `DEFAULT_THEME`.

**Interfaces — Produces:**
- `contentOps.ts` (movidos de `Admin.tsx` sem mudar comportamento): `getValueAtPath`, `setValueAtPath`, `collectChanges`, e novo `resolvePendingImages(content, previews: Record<string, string>): content` que troca `__pending_upload__:<id>` pela data URL correspondente
- `usePreviewSync(iframeRef, content, previews): { ready: boolean; focusSection(section: string): void }` — envia `wm-preview:content` após `wm-preview:ready` e a cada mudança (agrupado por `requestAnimationFrame`), sempre com `targetOrigin = location.origin`
- `resizeToWebp(file: File, opts?: { maxDim?: number; quality?: number }): Promise<{ dataUrl: string; fileName: string }>` — padrão 2000 px e 0,82; devolve o arquivo original (como data URL) se o navegador não codificar WebP
- `fieldLabel(key: string): string` em `labels.ts` — rótulos em português, cai na própria chave

- [ ] **Step 1: Teste que falha**

```ts
const c = { hero: { background: "__pending_upload__:a1" }, gallery: { projects: [{ src: "/x.png" }, { src: "__pending_upload__:b2" }] } };
const out = resolvePendingImages(c, { a1: "data:image/webp;base64,AAA" });
expect(out.hero.background).toBe("data:image/webp;base64,AAA");
expect(out.gallery.projects[0].src).toBe("/x.png");
expect(out.gallery.projects[1].src).toBe("");            // prévia ausente → vazio, não o marcador
expect(c.hero.background).toBe("__pending_upload__:a1"); // não muta a entrada
expect(collectChanges({ a: 1 }, { a: 1 })).toEqual([]);
expect(collectChanges({ a: { b: "x" } }, { a: { b: "y" } })).toEqual([{ path: "a.b", before: "x", after: "y" }]);
```

- [ ] **Step 2:** `pnpm test` → FALHA; mover/implementar `contentOps.ts`; → PASSA.
- [ ] **Step 3:** `dev/adminApiMock.ts`: plugin Vite (`apply: "serve"`) que responde `POST /api/admin-content` (`login`, `load`, `save`) e `POST /api/admin-upload` com o mesmo formato de resposta das rotas reais (ler `api/admin-content.js` e `api/admin-upload.js` para os campos exatos), estado só em memória, senha vinda de `ADMIN_DEV_PASSWORD` com padrão documentado em `.env.example`. Registrar só em `vite.config.ts`, nunca em `vite.config.vercel.ts`.
- [ ] **Step 4:** `Admin.tsx`: ao carregar, `setContent(withDefaults(data.content))`; `originalContent` continua sendo o que veio do servidor, de modo que as chaves novas aparecem como alterações pendentes.
- [ ] **Step 5:** `AdminEditor`: grade `minmax(360px, 480px) 1fr` a partir de 1024 px; abaixo disso, abas **Editar** / **Ver**. Lateral com a lista de seções (rótulos atuais de `labels` + `theme: "Cores"`). `ChangesBar` fixa no rodapé com contagem, lista e **Salvar Alterações**.
- [ ] **Step 6:** `PreviewPane`: `<iframe src="/?preview=1" title="Prévia do site">`; botões Celular (390×844), Tablet (820×1180), Desktop (1440 de largura, reduzido por `transform: scale` para caber); `usePreviewSync` com `resolvePendingImages` aplicado antes de enviar.
- [ ] **Step 7:** Trocar de seção no formulário chama `focusSection`; mensagem `wm-preview:edit` abre a seção do primeiro segmento do `path`, rola até o campo `[data-field="<path>"]` e dá foco.
- [ ] **Step 8:** `FieldRenderer`: mesmo comportamento recursivo de hoje, com `data-field`, `fieldLabel`, seletor `<input type="color">` + texto para valores que passam em `isHex` sob `theme.colors`, e `resizeToWebp` no upload (exceto chaves `favicon`, `ogImage`, `logo`). Trocar todos os `alert()` por `toast` do `components/ui`.
- [ ] **Step 9:** `vercel.json`: `X-Frame-Options: SAMEORIGIN`; novo cabeçalho global `Content-Security-Policy: frame-ancestors 'self'`.
- [ ] **Step 10: Verificação no navegador** (`pnpm dev`, login com a senha de desenvolvimento): digitar em `hero.titleLine1` muda a prévia sem recarregar; trocar a imagem do topo aparece na prévia antes de salvar; clicar no título na prévia foca o campo; mudar a cor Sol repinta o topo; **Salvar** no mock devolve sucesso e zera as pendências; o JSON salvo contém todas as chaves originais mais `theme`; a página de login mantém o comportamento do `adminLoginEnhancer`.
- [ ] **Step 11:** Commit `feat: admin com prévia ao vivo`.

### Task 8: Verificação final e entrega

- [ ] **Step 1:** `pnpm test`, `pnpm run typecheck`, `pnpm run build:vercel` → passam.
- [ ] **Step 2:** Servir `dist` e conferir 360×740, 390×844, 820×1180, 1366×768, 1920×1080, 3440×1440: sem rolagem horizontal nem sobreposição.
- [ ] **Step 3:** Lighthouse celular na página inicial servida de `dist`: desempenho ≥ 90, LCP < 2,5 s, CLS < 0,05; transferência inicial < 1,5 MB. Corrigir o que estourar.
- [ ] **Step 4:** Conferir que `dist` não contém o mock do admin e que `sitemap.xml`, `robots.txt`, `llms.txt` e as meta tags de `index.html` estão iguais às de `main`.
- [ ] **Step 5:** Com a confirmação do dono: `git push -u origin redesign-2026` e abrir o pull request para `main` com resumo, capturas e a observação sobre o **Salvar** no endereço de prévia.

---

## Adendo (2026-12-10): mudança para a Opção B

Depois de ver a primeira versão, o dono rejeitou o visual e pediu a Opção B. O que vale a partir daqui substitui as partes visuais acima:

- **Direção:** rolagem cinematográfica com cenas presas, tema escuro, gradientes de luz no estilo do site do Kayn (fundo escuro tingido, brilhos radiais suaves, pontilhado com máscara, texto em gradiente).
- **Paleta (teoria das cores):** harmonia complementar azul ↔ laranja, lida como temperatura (frio → quente), regra 60-30-10. `theme.colors`: `fundo #060B16`, `texto #FBF4EA`, `sol #FF5A1F`, `ouro #FFB627`, `agua #2B6BFF`. Laranja reservado a botões e momentos de calor.
- **Tipos:** Bricolage Grotesque (títulos) + Instrument Sans (texto), locais.
- **Motor:** Lenis + GSAP ScrollTrigger por import dinâmico, só no modo completo (`src/lib/scroll.ts`, `useScrollScene`). Cenas presas com `position: sticky` e altura reservada. Modo leve e prévia do admin: rolagem nativa e cenas estáticas.
- **Cenas:** topo (sol nasce e se abre em janela para `hero.background`), temperatura (`heat.*`, 18° → 60°, azul → laranja), sistemas em trilho horizontal preso (≥ 1024 px; trilho nativo com encaixe no celular), fecho em pôr do sol.
- **Admin:** `src/pages/Admin.tsx` + `src/admin/*` + `src/lib/contentOps.ts`; prévia em iframe `/?preview=1` com Celular/Tablet/Computador, clique-para-editar, cores editáveis, alterações pendentes, avisos sem `alert()`.

As decisões tomadas no caminho estão no registro de execução (linhas `Ruling:`).
