# Design — RealRapper109: Website Premium + E-commerce (Shopify Headless)

**Data:** 2026-12-18
**Estado:** Fases 1–2 implementadas; Fases 3–6 pendentes (Fase 3 aguarda aprovação do proprietário e respostas da §8)
**Decisão do proprietário:** Opção A — Shopify headless

---

## 1. Intenção e porquê

Transformar o website institucional atual (Astro estático, sem comércio) numa loja online premium orientada a vendas, mantendo a identidade da marca e a arquitetura já existente. Mercados iniciais: Portugal; Angola entra apenas após validação logística.

Porquê Shopify headless (Opção A) em vez das alternativas:

- **Opção B (Shopify completo com tema)** — substituiria o site Astro atual, perdendo o design premium e o trabalho já feito. Rejeitada pelo proprietário.
- **C (Stripe + carrinho próprio)** — exigiria construir à mão stock, encomendas, cupões, confirmações por email e gestão de clientes: mais demora e mais risco com o mesmo resultado. Rejeitada.
- **A (escolhida)** — mantém Astro como frontend (design sob controlo total), Shopify fornece catálogo, variantes, stock, preços, cupões, checkout e pagamentos prontos (incluindo MB WAY via Stripe em Portugal) sem construir infraestrutura de pagamentos.

## 2. Objetivos

1. Identidade digital premium (paleta, tipografia editorial, fotografia) conforme o brief.
2. Loja com catálogo, pesquisa/filtros, produto completo, carrinho e checkout real (não simulado).
3. Pagamentos funcionais em Portugal: cartões + MB WAY.
4. Gestão de encomendas, stock, clientes e promoções via admin Shopify.
5. SEO, GA4, Meta Pixel, Search Console, newsletter.
6. Conformidade: RGPD, cookies, termos, políticas de devolução/envio.
7. Base escalável para Angola (fase futura).

## 3. Objetivos NÃO-objetivos (anti-objetivos)

- **Não** ativar entregas para Angola até validação logística e comercial.
- **Não** inventar produtos, fotos, preços, stock, tamanhos ou materiais — só dados reais do proprietário.
- **Não** publicar em produção sem aprovação explícita.
- **Não** comprar subscrições sem aprovação (custo Shopify é aprovação explícita do proprietário).
- **Não** substituir o site atual sem versão de desenvolvimento validada.
- **Não** armazenar dados de cartões no website (o checkout é hospedado pela Shopify).

## 4. Restrições

- Stack atual preservada: Astro 7 + Tailwind 4, output estático, deploy Netlify, GitHub.
- Trabalhar por etapas pequenas e verificáveis, com Git.
- Frontend não expõe segredos: apenas o Storefront API token (público por design) em variáveis de ambiente.
- Conteúdo editorial (manifesto, coleções) mantido no repositório até eventual migração; produtos vivem no Shopify.

## 5. Abordagens consideradas

| | A — Shopify headless ✅ | B — Shopify tema | C — Stripe próprio |
|---|---|---|---|
| Design premium atual | Mantido | Perdido | Mantido |
| Pagamentos/stock/encomendas | Prontos | Prontos | Construir tudo |
| Custo mensal | Shopify (~36 €/mês, a confirmar) | Shopify | Só taxas por transação |
| Esforço | Médio | Baixo | Alto |

Escolhida a **A** — equilíbrio entre qualidade visual, rapidez e solidez comercial.

## 6. Design da solução (Opção A)

### 6.1 Arquitetura

```
Astro (estático, Netlify)          Shopify (headless)
├── Home / Shop / Produto          ├── Produtos, variantes, preços
├── Carrinho (UI própria)    ───►  ├── Stock e disponibilidade
├── Páginas editoriais/legais      ├── Cupões e descontos
├── GA4 / Meta Pixel / SEO         ├── Checkout hospedado (pagamentos)
└── Netlify Functions (opcional)   └── Admin: encomendas, clientes, envios
```

- **Catálogo:** Shopify é a fonte de verdade de produtos/preços/stock. Frontend lê via Storefront API (token público, sem segredos no cliente).
- **Carrinho:** UI própria (drawer/página) sobre o Cart API da Shopify, persistido em `localStorage`.
- **Checkout:** redirect para o checkout hospedado da Shopify (cartões; MB WAY em Portugal — a validar na configuração). Nenhum dado de cartão passa pelo nosso frontend.
- **Envios:** cálculo e regras configurados no Shopify (Portugal primeiro).

### 6.2 Páginas novas e reformuladas

| Página | Rota | Notas |
|---|---|---|
| Home reformulada | `/` | Hero campanha, SHOP NOW, produtos em destaque, coleções, identidade, editorial, newsletter |
| Shop | `/shop` | Categorias (T-shirts, Casacos, Novidades, Edições limitadas), filtros, ordenação por preço, pesquisa, estado de stock |
| Produto | `/produto/[handle]` | Nome, referência, preço, galeria (+vídeo quando existir), tamanhos, tabela de medidas, composição, descrição, detalhes, entrega, ADD TO CART, relacionados |
| Carrinho | `/carrinho` (ou drawer) | Quantidades, subtotal, checkout |
| Sobre | `/sobre` | Reformular: origem, filosofia, processo criativo, cultura urbana |
| Envios & Devoluções | `/envios-e-devolucoes` | PT (e secção Angola como "em breve") |
| Contacto | `/contacto` | Email, WhatsApp, Instagram, formulário (Netlify Forms ou API) |
| Legais | `/privacidade`, `/cookies`, `/termos`, `/devolucoes` | RGPD + informação fiscal |
| 404 | `404.astro` | Personalizada |

### 6.3 Sistema visual

- Paleta do brief: `#111111`, `#F4F4F0`, `#174C91` (azul assinatura — substitui o `#2563EB` atual), `#A5A5A0`.
- Tipografia editorial forte (manter/atualizar Tinos ou avaliar alternativa conforme FASE 2).
- Animações discretas (reveal atual mantido), mobile-first, foco em fotografia profissional.

### 6.4 Infraestrutura e marketing

- `netlify.toml` na raiz (build reprodutível), 404, favicon leve, vídeo convertido para MP4/WebM.
- SEO: meta description por página, Open Graph, canonical, sitemap, robots.txt, `lang="pt-PT"`, structured data (Product/Offer).
- GA4 + Meta Pixel + Search Console; checkout Shopify emite eventos (purchase) — configurar a correspondência de eventos.
- Newsletter: fase 1 com formulário (provedor a definir — ex. Shopify Email ou Brevo) — sem custo sem aprovação.
- Cookies banner RGPD (script próprio leve, sem serviço pago).

### 6.5 Variáveis de ambiente (Netlify)

- `PUBLIC_SHOPIFY_STORE_DOMAIN`
- `PUBLIC_SHOPIFY_STOREFRONT_TOKEN` (público por design)
- Eventuais tokens de analytics via admin Netlify.

Nenhuma credencial no GitHub. Nunca.

### 6.6 Angola (fase futura — fora do âmbito desta fase)

Pagamentos internacionais, transportadoras, alfândega e moeda a estudar antes de ativar. A página Envios mostrará "Angola — em breve".

## 7. Fases de implementação (mapeadas ao brief)

1. **Fundações** — paleta/tipografia, `netlify.toml`, 404, favicon, vídeo MP4, SEO base, páginas legais + Envios & Devoluções, Analytics.
2. **Design** — homepage reformulada, shop, página de produto, sobre (responsivo).
3. **E-commerce** — conta Shopify, importar catálogo real, Storefront API, carrinho, checkout, pagamentos PT.
4. **Marketing** — GA4/Pixel/GSC, newsletter, estrutura de campanhas.
5. **Testes** — dispositivos, navegação, compras reais (transação de teste), stock, envios, segurança.
6. **Lançamento** — publicação aprovada, domínio, campanha inicial, monitorização.

## 8. Dados que dependem do proprietário — estado (resposta: "ainda não sei", 2026-12-18)

Todos os pontos abaixo estão **em aberto**. Cada um tem um default proposto para não bloquear o trabalho que dele não depende. Nenhum default é decisão final — nada disto é publicado sem aprovação.

| # | Ponto | Bloqueia | Default proposto até haver resposta |
|---|---|---|---|
| 1 | **Conta Shopify + custo mensal (~36 €/mês)** | Fase 3 inteira | Criar conta só depois de aprovação explícita do custo. Fases 1–2 avançam sem Shopify. |
| 2 | **Dados fiscais (nome/NIF/morada, IVA incluído?)** | Páginas legais finais + impostos do checkout | Escrever páginas legais com campos por preencher, marcados como pendentes; não publicar até preenchidos. |
| 3 | **Fotografia/copy de campanha nova** | Direção artística da Fase 2 | Desenhar à volta dos atuais (`editorial-bw.jpg`, fotos de produto, `filme.mov`, logo). Se chegar fotografia nova, iterar. |
| 4 | **Taxas de envio Portugal** | Configuração Shopify + texto da página Envios | Página de Envios escrita com estrutura pronta e valores por preencher. Valores entram na Fase 3. |
| 5 | **Contas GA4 / Meta Pixel / Search Console** | Fase 4 | Deixar o código preparado com placeholders (`G-XXX`, `PIXEL-XXX`); ativar quando forem passados os IDs. |
| 6 | **Domínio próprio** | Canonical final, redirects, Search Console | Trabalhar sobre `realrapper109.netlify.app`; migrar canonical/sitemap no lançamento (Fase 6). |
| 7 | **MB WAY vs cartões** | Definição de pagamentos (Fase 3) | Lançar só com cartões se MB WAY não estiver disponível; fallback Stripe só com aprovação de custo. |
| 8 | **Newsletter** | Fase 4 | Shopify Email + dupla opt-in (RGPD). Se exceder limite grátis, pedir aprovação. |

**Dados dos 4 produtos** (fotos, preços, tamanhos, composição, stock) continuam a ser bloqueio P0 da Fase 3 — sem eles não há catálogo publicável, mas as Fases 1–2 usam o conteúdo existente.

### Perguntas em aberto para o proprietário (quando souber)

- Shopify: conta existe? Sob que email? Plano aceite?
- Dados fiscais e se os preços incluem IVA.
- Valores de envio Portugal.
- Quem cria GA4/Pixel/GSC e quem passa os IDs.
- Domínio: comprar ou não, e qual.
- MB WAY: aceitar lançamento só com cartões se falhar?

## 9. Chamadas minhas (marcadas para revisão do proprietário)

- **Rotas `/colecoes`** → redirecionar com 301 para `/shop` (preserva links antigos e SEO; evita duas UIs de categoria concorrentes).
- **Categorias do Shop** → coleções Shopify geridas pelo proprietário no admin (T-shirts, Casacos, Novidades, Edições limitadas) — o site fica gerível sem programador.
- **Newsletter** → Shopify Email com dupla opt-in (RGPD); custo extra só com aprovação.
- **Lançamento sem domínio próprio** é aceitável (fica em `realrapper109.netlify.app` até Fase 6), mas recomenda-se domínio próprio para credibilidade da marca.

## 10. Riscos

| Risco | Mitigação |
|---|---|
| Dados de produto em falta | Bloqueio P0; trabalhar primeiro nas fases 1–2 com conteúdo existente |
| MB WAY/Shopify não disponível como esperado | Validar cedo na conta Shopify; fallback Stripe via app |
| Custo Shopify não aprovado | Aprovação explícita antes de criar conta |
| Âmbito grande | Execução faseada, etapas verificáveis, aprovação por fase |
| Perda do design atual durante reescrita | Trabalhar em branch, validar em deploy de preview antes de produção |

## 11. O que fica para o implementador

- Estrutura de ficheiros e componentes detalhada (dentro do padrão Astro atual).
- Escolha de bibliotecas mínimas (ex.: SDK Storefront API oficial vs. fetch próprio — preferir mínimo de dependências).
- Implementação das camadas visuais dentro do sistema visual aprovado na FASE 2.
- Testes e checklists por fase (QA).
