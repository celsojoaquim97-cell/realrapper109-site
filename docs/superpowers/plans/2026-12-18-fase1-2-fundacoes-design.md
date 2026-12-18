# RealRapper109 — Fases 1–2: Fundações + Design — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reformular o website institucional atual para a identidade premium do brief (paleta, tipografia editorial, páginas novas) com base técnica sólida (SEO, 404, testes, analytics preparados), sem inventar dados comerciais e sem tocar no Shopify (Fase 3, plano separado).

**Architecture:** Mantém-se Astro 7 + Tailwind 4, output estático, deploy Netlify. O catálogo existente (7 peças com dados reais de `src/data/collections.js`) passa a ser exposto por uma camada de dados (`src/lib/products.ts`) com interface estável que a Fase 3 substituirá por chamadas à Shopify Storefront API. Playwright cobre smoke tests por tarefa.

**Tech Stack:** Astro ^7.5.1, Tailwind CSS 4 (CSS-first `@theme`), @astrojs/sitemap, @playwright/test, Netlify (build estático), avconvert/sips (macOS, sem ffmpeg).

**Spec:** `docs/superpowers/specs/2026-12-18-shopify-headless-design.md`

## Global Constraints

- Paleta exata do brief: preto `#111111`, branco `#F4F4F0`, azul `#174C91`, cinzento `#A5A5A0`. O azul atual `#2563EB` e o `#60A5FA` devem desaparecer por completo.
- **Nunca inventar dados comerciais:** preços, tamanhos, medidas, composição, stock, custos de envio, prazos, dados fiscais. Campos por preencher usam o marcador literal `[POR PREENCHER` e a página fica marcada como pendente.
- **Nunca simular compras:** nenhum botão de compra funcional sem Shopify real. ADD TO CART fica `disabled` até à Fase 3.
- **Nunca publicar em produção sem aprovação do proprietário.** Este plano não faz deploy a produção — apenas builds e testes locais.
- **Nunca comprar serviços/subscrições.** Sem novos serviços pagos. `@astrojs/sitemap` e `@playwright/test` são dependências open source gratuitas.
- Copy existente preservada: "Assim é Assim.", manifesto, valores. Idioma da interface: português europeu (`lang="pt-PT"`).
- Node `>=22.23.4`. Um commit Git por tarefa, mensagem no estilo do repositório (`feat:`/`fix:`/`chore:`).
- Conteúdo pendente do proprietário (contactos, dados fiscais, prazos) fica com marcador — nunca texto inventado que pareça final.

## Review Focus

Falhas que o spec implica mas que nenhum teste de tarefa apanharia sem estes testes específicos:

1. **Azul antigo a sobreviver no CSS construído** — qualquer uso esquecido de `#2563EB`/`#60A5FA` quebra a identidade. → Teste no Task 2: varrer `dist/` por esses hexadecimais.
2. **Conteúdo escondido sem JavaScript** (o mecanismo `.reveal` do Layout) — se o script falhar, texto invisível = site branco. → Teste no Task 1: carregar `/` com `javaScriptEnabled: false` e afirmar que o manifesto está visível.
3. **Menu móvel inoperável por teclado** — navegação mobile sem Escape/aria é bloqueio de acessibilidade. → Teste no Task 1: abrir botão, Escape fecha.
4. **Página de produto com compra acional sem Shopify** — simular vendas viola o brief. → Teste no Task 9: botão ADD TO CART tem `disabled`.
5. **Páginas legais com factos comerciais inventados** — prazos/custos/IVA escritos como se fossem finais. → Teste no Task 6: cada página legal contém o marcador `[POR PREENCHER`.

---

### Task 1: Harness de testes (Playwright smoke)

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/smoke.spec.ts`
- Modify: `package.json` (devDependency `@playwright/test`, script `"test": "playwright test"`)
- Modify: `.gitignore` (adicionar `test-results/`, `playwright-report/`)

**Interfaces:**
- Produces: execução `npx playwright test` (usado por TODAS as tarefas seguintes). Config: `webServer` = `npm run dev`, `url: http://localhost:4321`, `reuseExistingServer: !process.env.CI`, `testDir: 'tests'`.

- [ ] **Step 1: Escrever o teste smoke que falha**

`tests/smoke.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('home carrega com H1 da marca', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/REALRAPPER109/);
  await expect(page.locator('h1')).toContainText('REALRAPPER109');
});

test('conteúdo visível sem JavaScript (reveal degrade-safe)', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('text=Protocolo de rua')).toBeVisible();
});

test('menu móvel abre e fecha com Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test`
Expected: FAIL — `@playwright/test` não instalado / sem `playwright.config.ts`.

- [ ] **Step 3: Instalar e configurar**

```bash
npm i -D @playwright/test
npx playwright install chromium
```

`playwright.config.ts`: `testDir: 'tests'`, `use: { baseURL: 'http://localhost:4321' }`, `webServer: { command: 'npm run dev', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI }`. Em `package.json`: `"test": "playwright test"`. Em `.gitignore`: `test-results/`, `playwright-report/`.

- [ ] **Step 4: Correr e ver passar**

Run: `npx playwright test`
Expected: PASS (3 testes).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "test: playwright smoke harness"
```

---

### Task 2: Paleta da marca (tokens Tailwind)

**Files:**
- Modify: `src/styles/global.css` (bloco `@theme`)
- Modify: `src/components/HeroSection.astro` (2 usos de `text-brand-blue-light`)
- Modify: `src/pages/colecoes/[slug].astro` (2 usos de `text-brand-blue-light`)
- Test: `tests/palette.spec.ts`

**Interfaces:**
- Produces: tokens `--color-black: #111111`, `--color-white: #F4F4F0`, `--color-brand-blue: #174C91` (redefine `black`/`white` do Tailwind — todas as classes existentes cumprem a paleta automaticamente). Token `brand-blue-light` é **removido**; usos passam a `text-white`.

- [ ] **Step 1: Escrever o teste que falha**

`tests/palette.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('corpo usa branco da marca #F4F4F0', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(244, 244, 240)');
});

test('texto principal é #111111', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(17, 17, 17)');
});

test('kicker da marca usa azul #174C91', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.text-brand-blue')).color)).toBe('rgb(23, 76, 145)');
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/palette.spec.ts`
Expected: FAIL — corpo é `rgb(255, 255, 255)`.

- [ ] **Step 3: Implementar tokens**

Em `global.css`, bloco `@theme`: substituir por

```css
--color-black: #111111;
--color-white: #F4F4F0;
--color-brand-blue: #174C91;
--font-display: "Tinos", "Times New Roman", Times, serif;
--font-body: "Tinos", "Times New Roman", Times, serif;
```

(eliminar `--color-brand-blue-light`; trocar `text-brand-blue-light` → `text-white` nas 4 ocorrências de `HeroSection.astro` e `colecoes/[slug].astro`).

- [ ] **Step 4: Correr testes e varrer azul antigo no build**

Run: `npx playwright test` && `npm run build && grep -ri "2563EB\|60A5FA" dist/ ; echo exit=$?`
Expected: PASS nos testes; `exit=1` (nenhuma ocorrência do azul antigo).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: paleta da marca #111111 #F4F4F0 #174C91"
```

---

### Task 3: netlify.toml + página 404

**Files:**
- Create: `netlify.toml`
- Create: `src/pages/404.astro`
- Test: em `tests/smoke.spec.ts` (novo teste)

**Interfaces:**
- Produces: `netlify.toml` com `[build] command = "npm run build"`, `publish = "dist"` (base para redirects do Task 12).

- [ ] **Step 1: Escrever o teste que falha**

Em `tests/smoke.spec.ts`:

```ts
test('rota inexistente devolve 404 com página própria', async ({ page }) => {
  const res = await page.goto('/nao-existe');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('não encontrada');
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/smoke.spec.ts`
Expected: FAIL — 404 genérico do Astro sem o H1 esperado.

- [ ] **Step 3: Implementar**

`src/pages/404.astro`: usar `Layout` existente, `title="Página não encontrada"`, `<main class="pt-16">` com H1 "Página não encontrada" e link "← Voltar ao início" para `/`.
`netlify.toml` na raiz:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

- [ ] **Step 4: Correr e ver passar**

Run: `npx playwright test tests/smoke.spec.ts`
Expected: PASS (4 testes).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: netlify.toml na raiz e página 404"
```

---

### Task 4: Ativos pesados — favicon e vídeo

**Files:**
- Create: `media/filme.mov` (movido de `public/videos/`)
- Create: `public/videos/filme.mp4` (gerado)
- Delete: `public/favicon.png` (339 KB), `public/videos/filme.mov`
- Modify: `src/layouts/Layout.astro:54` (link favicon), `src/pages/index.astro:14` (src do vídeo)
- Test: novo teste em `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: vídeo atual `public/videos/filme.mov` (2.9 MB) e `public/favicon.png` (339 KB).
- Produces: `public/videos/filme.mp4`; HeroSection recebe `/videos/filme.mp4`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
test('site não serve .mov nem favicon.png pesado', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('video')).toHaveAttribute('src', '/videos/filme.mp4');
  expect((await request.get('/favicon.png')).status()).toBe(404);
  expect((await request.get('/videos/filme.mov')).status()).toBe(404);
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/smoke.spec.ts`
Expected: FAIL — vídeo ainda `.mov`.

- [ ] **Step 3: Converter e limpar**

```bash
mkdir -p media && mv public/videos/filme.mov media/
avconvert --source media/filme.mov --preset Preset1280x720 --output public/videos/filme.mp4 --replace
rm public/favicon.png
```

Em `index.astro`: `video="/videos/filme.mp4"`. Em `Layout.astro`: `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` (o `favicon.svg` de 749 B já existe).

- [ ] **Step 4: Verificar tamanho e correr testes**

Run: `du -h public/videos/filme.mp4 && npx playwright test`
Expected: MP4 ≤ 1.5 MB; todos os testes PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "perf: vídeo hero em mp4 e favicon svg leve"
```

---

### Task 5: SEO base — lang, meta, OG, canonical, sitemap, robots

**Files:**
- Modify: `astro.config.mjs` (campo `site` + integração sitemap)
- Modify: `src/layouts/Layout.astro` (lang, canonical, Open Graph)
- Create: `public/robots.txt`
- Modify: `src/pages/*.astro` (descrições específicas via prop `description`)
- Test: `tests/seo.spec.ts`

**Interfaces:**
- Produces: `Layout` aceita `title` e `description` (já existe) e gera sempre `canonical` + `og:*` a partir de `Astro.site` (`https://realrapper109.netlify.app`). Mudança de domínio na Fase 6 = alterar só `site` no `astro.config.mjs`.

- [ ] **Step 1: Escrever o teste que falha**

`tests/seo.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('home tem canonical e Open Graph', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://realrapper109.netlify.app/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /REALRAPPER109/);
});

test('documento em pt-PT', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
});

test('robots.txt aponta o sitemap', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain('Sitemap: https://realrapper109.netlify.app/sitemap-index.xml');
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/seo.spec.ts`
Expected: FAIL — sem canonical/OG, `lang="pt-PT"` ausente (está `pt-BR`), robots.txt 404.

- [ ] **Step 3: Implementar**

- `npm i @astrojs/sitemap`; em `astro.config.mjs`: `site: 'https://realrapper109.netlify.app'` e `integrations: [sitemap()]`.
- `Layout.astro`: `<html lang="pt-PT">`; no `<head>`: canonical `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)} />`, `meta property="og:title|og:description|og:type|og:url|og:image` (imagem = `/images/editorial-bw.jpg`), `meta name="twitter:card"`.
- `public/robots.txt`:

```
User-agent: *
Allow: /

Sitemap: https://realrapper109.netlify.app/sitemap-index.xml
```

- Descrições específicas por página via prop `description` (home: "RealRapper109 — streetwear premium…", sobre, coleções — texto breve e fiel ao manifesto, sem promessas comerciais inventadas).

- [ ] **Step 4: Correr testes e confirmar sitemap no build**

Run: `npx playwright test tests/seo.spec.ts && npm run build && ls dist/sitemap-index.xml`
Expected: PASS; `sitemap-index.xml` existe.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: seo base — canonical, og, sitemap, robots, pt-PT"
```

---

### Task 6: Páginas legais + Envios & Devoluções (rascunhos com marcadores)

**Files:**
- Create: `src/pages/envios-e-devolucoes.astro`
- Create: `src/pages/privacidade.astro`
- Create: `src/pages/cookies.astro`
- Create: `src/pages/termos.astro`
- Create: `src/pages/devolucoes.astro`
- Test: `tests/legal.spec.ts`

**Interfaces:**
- Produces: 5 rotas públicas. Todas usam `Layout` e incluem obrigatoriamente o marcador `[POR PREENCHER` nos campos comerciais por confirmar (custos/prazos de envio, política de devolução da loja, dados fiscais: nome/NIF/morada, IVA).

- [ ] **Step 1: Escrever o teste que falha**

`tests/legal.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

const pages = [
  { path: '/envios-e-devolucoes', h1: 'Envios e Devoluções' },
  { path: '/privacidade', h1: 'Privacidade' },
  { path: '/cookies', h1: 'Cookies' },
  { path: '/termos', h1: 'Termos' },
  { path: '/devolucoes', h1: 'Devoluções' },
];

for (const p of pages) {
  test(`${p.path} existe e mantém campos por preencher`, async ({ page }) => {
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(p.h1);
    await expect(page.locator('body')).toContainText('[POR PREENCHER');
  });
}
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/legal.spec.ts`
Expected: FAIL — rotas 404.

- [ ] **Step 3: Implementar as 5 páginas**

Estrutura comum: `Layout` + `<main class="pt-16">` + secções com H2. Conteúdo:
- **Envios & Devoluções**: secções Portugal (custos `[POR PREENCHER`, prazos `[POR PREENCHER`), Angola (texto "Angola — entregas em breve. Estamos a preparar a operação." sem preços), devoluções (direito de retração de 14 dias da legislação europeia é facto legal — incluir; prazo de reembolso e condições da loja `[POR PREENCHER`).
- **Privacidade**: finalidade de dados (formulários Netlify, cookies de analytics quando ativos), direitos RGPD, controlador `[POR PREENCHER — nome, NIF, morada]`.
- **Cookies**: só cookies necessários por defeito; analytics (GA4/Meta) apenas com consentimento; sem cookies de publicidade até Fase 4.
- **Termos**: compras via Shopify, preços com IVA `[POR PREENCHER — confirmar se incluído]`, entrega em Portugal.
- **Devoluções**: processo passo-a-passo + condições `[POR PREENCHER]`.

Copy em português europeu, tom direto, sem promessas de prazo/custo inventadas.

- [ ] **Step 4: Correr e ver passar**

Run: `npx playwright test tests/legal.spec.ts`
Expected: PASS (5 testes).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: páginas legais e envios com campos pendentes marcados"
```

---

### Task 7: Página de contacto + formulário Netlify

**Files:**
- Create: `src/pages/contacto.astro`
- Test: novo teste em `tests/legal.spec.ts` (ou `tests/contact.spec.ts`)

**Interfaces:**
- Produces: rota `/contacto` com formulário `name="contacto"` (Netlify Forms: `method="POST" data-netlify="true"`, campo oculto `form-name`, honeypot `bot-field`).

- [ ] **Step 1: Escrever o teste que falha**

```ts
test('contacto tem formulário Netlify e contacto por preencher', async ({ page }) => {
  const res = await page.goto('/contacto');
  expect(res?.status()).toBe(200);
  await expect(page.locator('form[name="contacto"]')).toHaveAttribute('data-netlify', 'true');
  await expect(page.locator('body')).toContainText('[POR PREENCHER');
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/contact.spec.ts`
Expected: FAIL — rota 404.

- [ ] **Step 3: Implementar**

`contacto.astro`: H1 "Contacto"; canais — Email `[POR PREENCHER]`, WhatsApp `[POR PREENCHER]`, Instagram link real do rodapé (`https://www.instagram.com/raelrapper109` — manter até confirmação do proprietário sobre o typo); formulário com campos Nome, Email, Mensagem + honeypot + botão "Enviar". Nota: submete para o Netlify Forms (funciona após primeiro deploy; em dev o POST não é processado — esperado).

- [ ] **Step 4: Correr e ver passar**

Run: `npx playwright test tests/contact.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: página de contacto com formulário netlify forms"
```

---

### Task 8: Componente Analytics (gated por variáveis de ambiente)

**Files:**
- Create: `src/components/Analytics.astro`
- Modify: `src/layouts/Layout.astro` (incluir antes de `</head>`)
- Test: `tests/analytics.spec.ts`

**Interfaces:**
- Consumes: `import.meta.env.PUBLIC_GA4_ID`, `import.meta.env.PUBLIC_META_PIXEL_ID`.
- Produces: componente `Analytics` que **não renderiza nada** quando os IDs estão ausentes. Fase 4 ativa com IDs reais via Netlify env — nenhum ID fake.

- [ ] **Step 1: Escrever o teste que falha**

`tests/analytics.spec.ts`:

```ts
test('sem IDs reais não há scripts de analytics', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  expect(html).not.toContain('googletagmanager');
  expect(html).not.toContain('connect.facebook.net');
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/analytics.spec.ts`
Expected: PASS logo à primeira se o componente não existe… se passar sem implementação, inverter: o passo de implementação garante que o componente existe e está no Layout — verificar com `grep Analytics src/layouts/Layout.astro`. (Se o teste passar sem código, avançar: ele é a rede de segurança que impede IDs fake; o Step 3 continua obrigatório.)

- [ ] **Step 3: Implementar**

`Analytics.astro`: lê os dois env vars; se `PUBLIC_GA4_ID` existir → script `gtag.js` + `gtag('config', id)`; se `PUBLIC_META_PIXEL_ID` existir → snippet base do Meta Pixel com `fbq('init', id)`. Caso contrário, retorna vazio. Incluir no `Layout` `<head>`. Criar `.env.example` (sem valores reais) a documentar as duas variáveis.

- [ ] **Step 4: Correr testes**

Run: `npx playwright test tests/analytics.spec.ts && grep -c "Analytics" src/layouts/Layout.astro`
Expected: PASS; componente incluído.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: componente analytics gated por env vars"
```

---

### Task 9: Camada de dados de produtos + página de produto

**Files:**
- Create: `src/lib/products.ts`
- Create: `src/pages/produto/[handle].astro`
- Test: `tests/product.spec.ts`

**Interfaces:**
- Consumes: `collections` de `src/data/collections.js` (fonte única existente — 7 peças, preços reais `€ 109`).
- Produces (Fase 3 substitui o interior por Shopify Storefront API mantendo estas assinaturas):

```ts
export interface Product {
  handle: string;        // slug do nome, sem acentos, minúsculas
  name: string;
  price: string;         // exatamente como em collections.js: '€ 109'
  priceValue: number;    // 109 — apenas para ordenação
  image: string;
  width: number;
  height: number;
  category: string;      // 'T-shirts' (derivado do nome conter 'Camiseta')
  collectionSlug: string;
}
export function getProducts(): Product[];
export function getProduct(handle: string): Product | undefined;
export function getRelated(handle: string, limit?: number): Product[]; // outros produtos, default 3
```

- Produces: rota `/produto/[handle]` estática para cada produto.

- [ ] **Step 1: Escrever o teste que falha**

`tests/product.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('produto existe com preço real e compra indisponível', async ({ page }) => {
  const res = await page.goto('/produto/camiseta-geometrica-preta');
  expect(res?.status()).toBe(200);
  await expect(page.locator('h1')).toContainText('Camiseta Geométrica Preta');
  await expect(page.locator('body')).toContainText('€ 109');
  await expect(page.getByRole('button', { name: /adicionar/i })).toBeDisabled();
});

test('dados por preencher nunca aparecem como finais', async ({ page }) => {
  await page.goto('/produto/camiseta-geometrica-preta');
  await expect(page.locator('body')).toContainText('[POR PREENCHER');
});

test('todos os produtos têm rota própria', async ({ request }) => {
  for (const h of ['camiseta-geometrica-preta', 'camiseta-geometrica-branca', 'editorial-preto-e-branco']) {
    expect((await request.get(`/produto/${h}`)).status()).toBe(200);
  }
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/product.spec.ts`
Expected: FAIL — rotas 404.

- [ ] **Step 3: Implementar camada de dados**

`src/lib/products.ts`: importa `collections`, achata `pieces` da primeira coleção, `handle` = `name` normalizado (minúsculas, sem acentos, espaços→`-`), `priceValue` = `parseInt(price.replace(/\D/g, ''))`, `category` = nome contém `'Camiseta'` → `'T-shirts'`. Slugify exato esperado: `Camiseta Geométrica Preta` → `camiseta-geometrica-preta`.

- [ ] **Step 4: Implementar página de produto**

`produto/[handle].astro` com `getStaticPaths` sobre `getProducts()`. Secções: galeria (imagem), H1 nome, referência (`handle`), preço, **botão "Adicionar ao carrinho" `disabled`** com nota "Disponível em breve", secções Tamanhos / Tabela de medidas / Composição / Descrição / Acabamentos / Disponibilidade — cada uma com `[POR PREENCHER — dados do proprietário]`, link "Informação de entrega → `/envios-e-devolucoes`", secção "Pode também gostar" com `getRelated(handle)`.

- [ ] **Step 5: Correr e ver passar**

Run: `npx playwright test tests/product.spec.ts`
Expected: PASS (3 testes).

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: camada de dados de produtos e página de produto"
```

---

### Task 10: Página /shop — filtros, ordenação, pesquisa

**Files:**
- Create: `src/pages/shop.astro`
- Test: `tests/shop.spec.ts`

**Interfaces:**
- Consumes: `getProducts()` do Task 9.
- Produces: rota `/shop`; categorias derivadas dos dados (hoje só `T-shirts` — novas categorias aparecem quando os dados existirem, nunca inventadas).

- [ ] **Step 1: Escrever o teste que falha**

`tests/shop.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('shop lista todas as peças reais', async ({ page }) => {
  await page.goto('/shop');
  await expect(page.locator('[data-product]')).toHaveCount(7);
});

test('pesquisa filtra por nome', async ({ page }) => {
  await page.goto('/shop');
  await page.locator('input[type="search"]').fill('branca');
  await expect(page.locator('[data-product]:visible')).toHaveCount(3);
});

test('ordenação por preço mantém ordem crescente nos atributos', async ({ page }) => {
  await page.goto('/shop');
  await page.locator('select').selectOption('price-asc');
  const values = await page.locator('[data-product]').evaluateAll(els =>
    els.map(e => Number(e.getAttribute('data-price'))));
  expect([...values].sort((a, b) => a - b)).toEqual(values);
});

test('chip de categoria T-shirts presente', async ({ page }) => {
  await page.goto('/shop');
  await expect(page.getByRole('button', { name: 'T-shirts' })).toBeVisible();
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/shop.spec.ts`
Expected: FAIL — rota 404.

- [ ] **Step 3: Implementar**

`shop.astro`: H1 "Shop"; barra com chips de categoria (derivados de `new Set(products.map(p => p.category))`), `select` de ordenação (Preço: mais barato/primeiro `price-asc`, mais caro `price-desc`, original), `input type="search"` (filtra por `name`, case-insensitive, cliente); grelha `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` com `data-product`, `data-price`, `data-name` em cada card (imagem, nome, preço, link para `/produto/[handle]`); estado vazio "Nenhuma peça corresponde à pesquisa."; script `<script>` cliente que alterna `hidden` nos cards. Sem botões de compra.

- [ ] **Step 4: Correr e ver passar**

Run: `npx playwright test tests/shop.spec.ts`
Expected: PASS (4 testes).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: shop com categorias, ordenação e pesquisa"
```

---

### Task 11: Home reformulada + Sobre + navegação

**Files:**
- Modify: `src/pages/index.astro` (reformular)
- Modify: `src/pages/sobre.astro` (reformular)
- Modify: `src/components/Header.astro` (links)
- Modify: `src/components/Footer.astro` (navegação)
- Test: `tests/home.spec.ts`

**Interfaces:**
- Consumes: `getProducts()` (Task 9), páginas legais (Task 6), `/shop` (Task 10).
- Produces: home com as secções do spec; Header com `/shop`, `/sobre`, `/contacto`; Footer com navegação completa. Redes sociais **sem alteração** (typo do Instagram pendente de confirmação).

- [ ] **Step 1: Escrever o teste que falha**

`tests/home.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('home tem mensagem principal e SHOP NOW para a loja', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('NOT MADE TO BLEND IN');
  const shopNow = page.getByRole('link', { name: /shop now/i });
  await expect(shopNow).toBeVisible();
  expect(await shopNow.getAttribute('href')).toBe('/shop');
});

test('home mostra produtos em destaque com preço', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-featured-product]')).toHaveCount(4);
  await expect(page.locator('[data-featured-product]').first()).toContainText('€ 109');
});

test('newsletter tem formulário', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('form[name="newsletter"]')).toHaveAttribute('data-netlify', 'true');
});

test('header e footer apontam às páginas novas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header').getByRole('link', { name: 'Shop' })).toBeVisible();
  await expect(page.locator('footer').getByRole('link', { name: 'Envios e Devoluções' })).toBeVisible();
  await expect(page.locator('footer').getByRole('link', { name: 'Contacto' })).toBeVisible();
});

test('sobre tem as secções da marca', async ({ page }) => {
  await page.goto('/sobre');
  for (const s of ['Filosofia', 'Processo criativo', 'Cultura urbana']) {
    await expect(page.locator('body')).toContainText(s);
  }
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/home.spec.ts`
Expected: FAIL — H1 atual é "REALRAPPER109", sem SHOP NOW, sem newsletter, sem links novos.

- [ ] **Step 3: Reformular a home**

`index.astro` — secções exatamente nesta ordem:
1. Hero (manter vídeo `HeroSection`): heading `NOT MADE TO BLEND IN`, subheading `Streetwear. Identity. Individuality.`, CTA principal **SHOP NOW** → `/shop` (estilo do botão atual do hero) + CTA secundário "A marca" → `/sobre`. (Adaptar `HeroSection` para aceitar o label do CTA via prop `ctaLabel` mantendo comportamento atual.)
2. Manifesto (manter logo + `manifest`).
3. **Produtos em destaque**: 4 primeiros de `getProducts()`, cards com `data-featured-product`, imagem, nome, preço, link `/produto/[handle]`.
4. **Coleções**: manter `CollectionCard` com a coleção existente.
5. **Identidade editorial**: bloco de imagem (`editorial-bw.jpg`) com citação existente.
6. **Newsletter**: `form[name="newsletter"]` Netlify com campo Email + botão "Subscrever" + nota "Novidades, lançamentos e edições limitadas."
7. Slogan final "Assim é Assim." (manter).

- [ ] **Step 4: Reformular Sobre + navegação**

`sobre.astro`: H1 "Sobre a marca"; secções: Origem (`[POR PREENCHER — ano, cidade, fundador]` + manifesto atual), Filosofia (manifesto), Processo criativo (estampas aplicadas à mão — copy existente dos values), Identidade (preto/branco/azul), Cultura urbana (citação editorial), Exclusividade (value "Edições limitadas"). Manter os 3 valores.
`Header.astro`: links → `/shop` (Shop), `/sobre` (Sobre), `/contacto` (Contacto).
`Footer.astro`: Navegar → Início, Shop, Envios e Devoluções, Contacto, Privacidade, Cookies, Termos; coluna Seguir inalterada.

- [ ] **Step 5: Correr e ver passar**

Run: `npx playwright test`
Expected: PASS — suite completa (smoke, palette, seo, legal, contact, analytics, product, shop, home).

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: home reformulada, sobre e navegação"
```

---

### Task 12: Redirects /colecoes → /shop e remoção das rotas antigas

**Files:**
- Modify: `netlify.toml` (redirects)
- Delete: `src/pages/colecoes/index.astro`, `src/pages/colecoes/[slug].astro`, `src/components/PieceCard.astro`, `src/components/CollectionCard.astro` (após confirmar uso)
- Test: novo teste em `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: `/shop` (Task 10), navegação já migrada (Task 11).
- Nota: `CollectionCard` continua usado pela home (Task 11 secção Coleções) — **não apagar**; apagar apenas `PieceCard` (usado só pelas rotas removidas) após `grep -r PieceCard src/` confirmar.

- [ ] **Step 1: Escrever o teste que falha**

```ts
test('nenhuma referência interna a /colecoes sobra no site', async ({ page }) => {
  for (const path of ['/', '/shop', '/sobre']) {
    await page.goto(path);
    expect(await page.locator('a[href^="/colecoes"]').count()).toBe(0);
  }
});
```

- [ ] **Step 2: Correr e ver falhar**

Run: `npx playwright test tests/smoke.spec.ts`
Expected: PASS provavelmente (Task 11 já migrou a navegação) — se passar, o teste é a rede de segurança; avançar. Se falhar, corrigir links na navegação primeiro.

- [ ] **Step 3: Implementar redirects e remover rotas**

Em `netlify.toml`:

```toml
[[redirects]]
  from = "/colecoes"
  to = "/shop"
  status = 301

[[redirects]]
  from = "/colecoes/*"
  to = "/shop"
  status = 301
```

Apagar `src/pages/colecoes/` inteiro e `PieceCard.astro` (após `grep -r "PieceCard\|colecoes" src/ --include="*.astro"` — corrigir qualquer resto). Manter `collections.js` (alimenta `products.ts` e o manifesto).

- [ ] **Step 4: Correr testes e build**

Run: `npx playwright test && npm run build`
Expected: PASS; build sem rotas `/colecoes` em `dist/`.

- [ ] **Step 5: Commit (nota: 301s só ficam ativos no deploy — verificar manualmente depois do próximo deploy de preview)**

```bash
git add -A && git commit -m "feat: redirects /colecoes para /shop e remoção de rotas antigas"
```

---

### Task 13: Documentação e QA final

**Files:**
- Modify: `README.md` (desatualizado: Astro 5, azul `#2563EB`)
- Modify: `docs/superpowers/specs/2026-12-18-shopify-headless-design.md` (estado → "Fases 1–2 implementadas")
- Test: execução completa

**Interfaces:**
- Produzes: README fiel ao estado real do projeto; relatório de QA para o proprietário.

- [ ] **Step 1: Atualizar README**

Stack (Astro 7, Tailwind 4), paleta `#111111 / #F4F4F0 / #174C91 / #A5A5A0`, estrutura de pastas atual (sem `colecoes/`), comandos incluindo `npm test`, nota de deploy Netlify (`netlify.toml` na raiz), nota "e-commerce Shopify: Fase 3 — ver spec".

- [ ] **Step 2: QA — correr tudo**

Run: `npx playwright test && npm run build && grep -ri "2563EB\|60A5FA\|pt-BR" dist/ ; echo exit=$?`
Expected: todos os testes PASS; build ok; `exit=1` (sem azul antigo nem pt-BR).

- [ ] **Step 3: Revisão visual manual em preview**

Run: `npm run preview` (modo background conforme AGENTS.md) e verificar em 390px e 1280px: home, shop, produto, legais. Anotar problemas no relatório ao proprietário.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "docs: readme e estado do design doc atualizados"
```

- [ ] **Step 5: Relatório ao proprietário**

Entregar: o que mudou, screenshots/seções revisadas, lista de campos `[POR PREENCHER` que dependem dele, e os próximos passos (aprovação de deploy de preview + respostas para a Fase 3 Shopify).

---

## Fora do âmbito deste plano (planos futuros)

- **Fase 3 (Shopify headless):** conta, custos aprovados, Storefront API, carrinho, checkout, pagamentos PT — escreve-se quando o proprietário responder aos pontos em aberto (spec §8).
- **Fase 4:** ativação GA4/Pixel/GSC com IDs reais, newsletter com provedor.
- **Fase 5–6:** testes de compra reais, deploy de produção (com aprovação), domínio.
