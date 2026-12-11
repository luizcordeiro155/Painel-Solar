# Redesign WM Solares — desenho

Data: 2026-12-10 · Repositório: `luizcordeiro155/Painel-Solar` · App: `artifacts/solar-site`

## Intenção

Refazer o visual do site da WM Solares (aquecedores solares, Belo Horizonte) para o nível
de acabamento das referências (designwithblack.com, landonorris.com e os dois vídeos de
sites de produto): tipografia gigante, uma cor forte por seção, animação guiada pela
rolagem. O site precisa continuar leve em qualquer aparelho, e o `/admin` passa a mostrar
o site real ao lado do formulário, atualizando enquanto o dono digita.

O porquê, nas palavras do dono: mais moderno, bonito, dinâmico e divertido, sem perder a
função principal — o dono edita tudo pelo `/admin` vendo o resultado em tempo real.

## Objetivos

1. Site público redesenhado, com todas as seções atuais e todo o conteúdo ainda vindo de
   `public/site-content.json`.
2. Fluido de 360 px de largura até ultrawide (3440 px), em iPhone, Android e tablets.
3. `/admin` com prévia ao vivo: o site real ao lado do formulário, atualizado a cada tecla.
4. Página inicial leve: imagens responsivas em formato moderno, fontes locais, pouco JS.

## Fora do escopo

- 3D/WebGL, rolagem suave por biblioteca, vídeo de fundo.
- Mudar onde o conteúdo é salvo (continua: commit no GitHub → Vercel republica).
- Mudar login, limite de tentativas, proteção do admin ou os campos fixos de SEO, favicon
  e Instagram que o servidor impõe (`api/admin-content.js`).
- Mexer em `artifacts/api-server`, `artifacts/mockup-sandbox`, `lib/*`.
- Reescrever os textos do site.

## O que seria um fracasso mesmo "funcionando"

- Engasgar ou travar a rolagem em celular Android de entrada.
- Quebrar o conteúdo já salvo: o `site-content.json` atual tem que abrir sem migração.
- O dono perder alguma coisa que hoje consegue editar.
- Piorar o SEO atual (títulos, descrições, canônico, sitemap, `llms.txt`).
- Publicar direto em produção antes de o dono ver.

## Restrições

- Mesma base: React + Vite + Tailwind 4 + wouter + framer-motion (já instalados), pnpm,
  build da Vercel com `pnpm run build:vercel` e saída em `dist`.
- Chaves existentes do `site-content.json` não mudam de nome nem de formato. Só entram
  chaves novas, sempre opcionais e com valor padrão no código.
- O formulário do admin é gerado a partir do JSON carregado do GitHub; isso continua
  valendo. Como chaves novas (ex.: `theme`) não existem no arquivo salvo, o admin junta
  os valores padrão do código ao conteúdo carregado, e o primeiro **Salvar** grava as
  chaves novas. O `site-content.json` da branch não é editado à mão, para não conflitar
  com o que o dono salvar pelo admin enquanto o trabalho acontece. *(decisão minha)*

## Abordagens consideradas

- **A. Leve por construção (escolhida pelo dono).** CSS (`position: sticky`,
  transições, `IntersectionObserver`) e framer-motion, que já está no projeto. Sem 3D.
  Roda em aparelho fraco e quase não aumenta o download. Não tem objeto 3D girando.
- **B. Rolagem cinematográfica.** A + biblioteca de rolagem suave e cenas presas. Mais
  impacto no desktop, mais JS, e costuma engasgar em Android de entrada.
- **C. 3D de verdade.** Aquecedor em 3D no topo. O mais parecido com os vídeos, mas exige
  um modelo 3D que não existe e é o mais pesado.

O dono escolheu A; a fluidez em qualquer aparelho foi o que ele mais enfatizou.

## Decisões do dono

- Paleta nova, uma cor forte por seção (não manter o azul-marinho com âmbar).
- Abordagem A.
- Admin com prévia ao vivo ao lado do formulário, com troca celular/tablet/desktop e
  clique na prévia levando ao campo.

## Desenho visual (propostas minhas, o dono pode trocar)

### Paleta

| Nome | Cor | Uso |
|---|---|---|
| Sol | `#FF5A1F` | topo, oferta, chamadas de orçamento |
| Âmbar | `#FFC531` | números, depoimentos, destaques, selos |
| Piscina | `#1557FF` | sistemas e serviços |
| Creme | `#F5EFE4` | seções de leitura: benefícios, sobre, FAQ |
| Carvão | `#17120E` | como funciona, galeria, rodapé; texto sobre fundos claros |

As cinco cores ficam em `theme.colors` no `site-content.json` (chave nova e opcional) e
viram variáveis CSS, então o dono troca a paleta pelo admin com seletor de cor. Texto
sobre cada cor usa Carvão ou Creme, o que der contraste AA; a regra fica no código.

### Tipografia

- Títulos: **Archivo** variável (eixos de peso e largura), em caixa alta, pesada e larga,
  com tamanho fluido por `clamp()`.
- Acento: **Instrument Serif** itálico para a segunda linha dos títulos (o par
  "bloco pesado + itálico" dos vídeos). Os campos que já existem em pares
  (`titleLine1`/`titleLine2`, `titleStart`/`titleHighlight`) alimentam esse par.
- Texto corrido: Archivo em peso normal.
- Fontes servidas pelo próprio site (pacotes `@fontsource`), sem Google Fonts em runtime.

### Seções (mesma ordem de hoje)

1. **Menu**: pílula flutuante que encolhe ao rolar; no celular, menu de tela cheia com
   os links em tipografia grande.
2. **Topo** (Sol): título gigante entrando linha a linha, foto do `hero.background` num
   recorte arredondado com paralaxe leve, um sol em SVG girando devagar atrás, selos
   (`badges`) como adesivos inclinados, dois botões.
3. **Números** (Âmbar): quatro contadores grandes que contam ao entrar na tela, e uma
   faixa de texto correndo na horizontal.
4. **Sistemas** (Piscina): cartões empilhados que grudam e se sobrepõem ao rolar
   (`systems`), depois a grade de serviços especializados.
5. **Oferta** (Sol): bloco de chamada com a lista do que está incluso.
6. **Benefícios** (Creme): grade de cartões que entram em sequência.
7. **Sobre** (Creme): foto com o selo de número, texto e diferenciais.
8. **Como funciona** (Carvão): passos numerados com numeral gigante em contorno, linha
   de progresso que se preenche ao rolar.
9. **Galeria** (Carvão): trilho horizontal arrastável no celular, grade no desktop,
   visualizador em tela cheia (mantido).
10. **Depoimentos** (Âmbar): cartões grandes em trilho.
11. **FAQ** (Creme): sanfona.
12. **Contato** (Sol) e **Rodapé** (Carvão): nome da marca em tipografia enorme
    cortando a tela, links e crédito atual mantidos.
13. Botão flutuante do WhatsApp mantido.

A cor de fundo troca na fronteira entre seções com cantos arredondados grandes, uma
seção "subindo" sobre a outra.

As páginas de termos, privacidade e 404 recebem a mesma tipografia e paleta, sem
animações de rolagem.

### Larguras

Layout fluido, sem saltos: 360–430 (celular), 768–1024 (tablet), 1366×768, 1920×1080 e
ultrawide. O conteúdo tem largura máxima de 1600 px; acima disso só os fundos e os
títulos-faixa vão de ponta a ponta. Em 1366×768 o topo inteiro cabe sem rolar. Áreas de
toque de no mínimo 44 px, e respeito à área segura do iPhone (`env(safe-area-inset-*)`).

## Movimento e aparelhos fracos

Dois níveis, decididos uma vez ao carregar:

- **Completo**: tudo descrito acima.
- **Leve**: sem paralaxe, sem cartões grudados, sem faixa correndo, sem sol girando; só
  aparições simples por opacidade. Entra quando o usuário pede menos movimento
  (`prefers-reduced-motion`), quando o navegador pede economia de dados, ou quando o
  aparelho declara pouca memória ou poucos núcleos (≤ 4 GB ou ≤ 4 núcleos, quando o
  navegador informa).

Regras gerais: animar só `transform` e `opacity`; nada de ouvinte de `scroll` por quadro
(usar `IntersectionObserver` e os recursos de rolagem do framer-motion); as seções abaixo
da dobra carregam sob demanda.

## Imagens

Hoje cada foto é um PNG de 1,6–2,1 MB (cerca de 25 MB no total).

- **No build**: um script com `sharp` lê `public/` (incluindo `public/uploads`) e gera,
  para cada imagem, versões AVIF e WebP em 480, 960 e 1600 px de largura, mais um
  manifesto. Um componente `Picture` usa o manifesto para montar `<picture>` com
  `srcset`, e cai no arquivo original quando a imagem não está no manifesto (por exemplo,
  a prévia de um upload ainda não salvo). Os caminhos no `site-content.json` não mudam.
- **No upload do admin**: a imagem é reduzida no navegador para no máximo 2000 px e
  convertida para WebP antes de ir ao GitHub. Favicon e imagem de compartilhamento
  (`ogImage`) seguem como estão.
- Cinco das seis fotos da galeria hoje apontam para outro servidor
  (`assets.zyrosite.com`). Elas ficam onde estão: carregam sob demanda, dentro de
  molduras com proporção fixa (sem salto de layout), sem as versões otimizadas. Para
  otimizá-las basta o dono reenviá-las pelo admin. *(decisão minha)*
- O conteúdo passa a ser embutido no build: o `site-content.json` é importado na
  compilação e a página já nasce com texto e imagem do topo, sem esperar uma requisição.
  Como cada **Salvar** já dispara um novo build na Vercel, nada muda para o dono. O site
  ainda busca o JSON em segundo plano e atualiza se houver diferença. *(decisão minha)*
- A imagem do topo é pré-carregada; as demais são `loading="lazy"` com largura e altura
  declaradas para não haver salto de layout.

## Admin com prévia ao vivo

- Tela dividida: formulário à esquerda, prévia à direita. No celular, duas abas:
  **Editar** e **Ver**.
- A prévia é o site real num `iframe` do mesmo domínio, aberto em `/?preview=1`. O admin
  manda o rascunho por `postMessage` (com checagem de origem) a cada alteração; nesse
  modo o provedor de conteúdo usa o rascunho no lugar do `site-content.json`. Imagens
  pendentes de envio vão como dados locais, então aparecem na prévia antes de salvar.
- Barra da prévia: celular (390), tablet (820), desktop (largura livre, em escala).
- Trocar de aba no formulário rola a prévia até a seção correspondente. Clicar num
  trecho da prévia abre a aba e foca o campo (os elementos do site levam um atributo
  `data-edit` com o caminho do campo). Esse comportamento só existe no modo prévia.
- No modo prévia as animações de entrada ficam desligadas, para o conteúdo estar sempre
  visível enquanto se edita.
- Formulário reorganizado: lista de seções na lateral, rótulos em português para os
  campos, seletor de cor para `theme.colors`, e avisos na própria tela no lugar dos
  `alert()`. A lista de alterações pendentes e o botão de salvar ficam numa barra fixa.
- Salvar, login, limite de tentativas e `adminLoginEnhancer.ts` não mudam de
  comportamento.
- `vercel.json`: `X-Frame-Options` passa de `DENY` para `SAMEORIGIN` (necessário para o
  `iframe` do próprio site), e entra `Content-Security-Policy: frame-ancestors 'self'`.
  Outros sites continuam impedidos de embutir o site.

## Entrega

- Trabalho numa branch `redesign-2026`, com pull request para `main`. A Vercel gera um
  endereço de prévia da branch; a produção só muda quando o dono aprovar e fizer o merge.
- Observação: no endereço de prévia, o `/admin` continua lendo e salvando o conteúdo da
  branch configurada na Vercel (`GITHUB_BRANCH`, hoje `main`). A prévia ao vivo pode ser
  testada lá à vontade; só o botão **Salvar** deve ser evitado até o merge.

- Para desenvolver e testar o admin sem tocar no GitHub real, o servidor local ganha uma
  imitação das rotas `/api/admin-*` que lê e grava só em memória; ela não entra no build
  de produção. *(decisão minha)*
- No endereço de prévia da Vercel, o login do admin só funciona se as variáveis
  (`ADMIN_PASSWORD`, `GITHUB_*`) estiverem liberadas para o ambiente Preview. Se não
  estiverem, o dono vê o site novo pela prévia e decide se libera as variáveis para
  testar o admin lá.
- A marcação do formulário de login (`main form`, `h1`, campo de senha, botão) é mantida,
  porque `adminLoginEnhancer.ts` depende dela.

## Como saber que deu certo

- `pnpm run typecheck` e `pnpm run build:vercel` passam.
- Sem rolagem horizontal nem sobreposição em 360×740, 390×844, 820×1180, 1366×768,
  1920×1080 e 3440×1440.
- Lighthouse no celular (página inicial): desempenho ≥ 90, LCP < 2,5 s, CLS < 0,05.
- Página inicial transfere menos de 1,5 MB no primeiro carregamento em celular.
- No admin: digitar num campo muda a prévia sem recarregar; trocar imagem aparece na
  prévia antes de salvar; o `site-content.json` atual carrega e salva sem perder chaves.

## Deixado para quem constrói

- Curvas e durações das animações, medidas exatas de espaçamento e de `clamp()`.
- Desenho do sol em SVG e dos adesivos.
- Organização interna dos componentes e nomes de arquivos.
- Limpeza de dependências sem uso, se não trouxer risco.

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
