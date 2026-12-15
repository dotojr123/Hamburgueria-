# Ember & Bun — Documentação Técnica & de Design

**Elaborado por:** IAgencia & Roberto Oliveira  
**Plataforma Alvo:** Vercel (SPA Estática em Edge)

---

## 1. Tokens de Design & Tipografia

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#110E09` | Fundo contínuo do palco e das páginas |
| `--ink` | `#F6EEDC` | Tipografia principal, barras do menu, linhas-guia e traços |
| `--mus` | `#E3B23C` | Sobretítulos, chama do logo, CTAs principais e marcador ativo |
| `--dark-on-mus` | `#17130F` | Texto e ícones aplicados sobre botões ouro mostarda |
| `--surface` | `#18140E` | Superfícies elevadas de cards, gavetas e painéis |

### Fontes
- **Display & Corpo:** `Castoro` (400 Regular e 400 Itálico, `display=block`, `-webkit-text-stroke: 0.2px currentColor` nos títulos).
- **UI & Controles:** `Jost` (400–700, `600` em sobretítulos, links de navegação, botões pílula, rótulos das camadas e tags da vitrine).

### Unidade Responsiva `--u`
- **Desktop (`width > 820px`)**: `u = min(innerWidth / 1440, innerHeight / 810)`. Cada coordenada `(x, y)` no quadro de referência `1440 × 810` é convertida em `(W/2 + (x - 720) * u, H/2 + (y - 405) * u)`.
- **Mobile (`width <= 820px`)**: `u = 1px`, com posicionamento vertical dedicado (`filmWidth = 2.2 * W`, `plateWidth = 1.04 * W`, `5.2 * H` de curso de rolagem).

---

## 2. Motor de Scroll Story (`src/utils/scrollStoryMath.ts` & `filmDecoder.ts`)

### Por que WebCodecs + `mp4box.js`?
Os clipes pré-renderizados estão em `1920×1080`, `25 fps`, com um único keyframe. Fazer busca reversa em uma tag `<video>` nativa força a redecodificação completa do GOP e trava a rolagem suave. Em vez disso:
1. Um Blob Web Worker importa `mp4box@0.5.2`, baixa cada MP4 via CORS, extrai a caixa `avcC` de configuração e decodifica todas as amostras com `VideoDecoder` (WebCodecs).
2. Cada quadro decodificado (`i = round(timestamp_us / 1e6 * 25)`) é desenhado em um `OffscreenCanvas` `1600×900` e armazenado como `Blob` JPEG de qualidade `0.9`.
3. A thread principal hidrata até 60 entradas `ImageBitmap` em cache LRU, fazendo pré-carregamento de `-3` quadros atrás e `+8` à frente na direção da rolagem, com mistura sub-quadro e fallback seguro para `<video>`/still estático caso o navegador não possua codec H.264.

### Linha do Tempo da Rolagem (`s = clamp(scrollY / (6 * H))`)
| Faixa | Estado do Filme | Evento Visual |
|---|---|---|
| `s = 0` | Clipe A (`0 → 4,24s` por tempo) | Ingredientes suspensos caem sobre o brioche inferior |
| `0 → 0,30` | Clipe B (`0 → 2,0s` linear) | Bisnaga aplica molho da casa; cebola e picles se espalham |
| `0,30 → 0,40` | Clipe B (`2,0 → 4,2s` easeOutCubic) | Dissolução rápida para a pilha explodida em 6 camadas |
| `0,40 → 0,55` | Clipe B fixo em `4,2s` | 4 rótulos com linhas-guia visíveis (`BRIOCHE`, `MOLHO DA CASA`, `DUPLO SMASH`, `PICLES`) |
| `0,55 → 0,75` | Clipe C (`0 → 3,3s` linear) | Camadas se fecham e cheddar alaranjado escorre sobre o burger |
| `0,75 → 1,00` | Clipe C fixo em `3,3s` | Recorte elíptico `destination-in` reduz e pousa o burger no pedestal `TRUFADO` |

---

## 3. Atelier Burger 3D em Three.js (`src/components/ThreeBurgerScene.tsx`)

- **Modelo Procedural Composto:** 8 grupos verticais de camadas + base alternável (`Basalto` chanfrado com `ExtrudeGeometry` vs `Chapa de Ferro Fundido`), pão brioche em `LatheGeometry`, `InstancedMesh` (48 sementes de gergelim) e discos de carne com deslocamento orgânico.
- **PBR & Iluminação de Estúdio:** Reflexos PMREM com `RoomEnvironment`, `ACESFilmicToneMapping`, luz principal quente com frustum ajustado de sombra, preenchimento frio `HemisphereLight`, contra-luz quente e névoa `FogExp2` em `#110E09`.
- **Proteção para WebGL por Software:** Detecta SwiftShader/llvmpipe via `WEBGL_debug_renderer_info` e ativa automaticamente renderização sob demanda `requestRender()` + sincronização `afterDraw()`.

---

## 4. Rotas & Módulos da Aplicação

| Rota | Componente | Finalidade |
|---|---|---|
| `/` | `HomePage` | Scroll Story completo em 3 seções da Ember & Bun |
| `/burgers` | `BurgersPage` | Catálogo filtrável e ordenável dos smash burgers |
| `/burgers/:slug` | `ProductDetailPage` | Configurador de discos/extras + alternância Foto / 3D |
| `/3d-lab` | `ThreeDLabPage` | Atelier 3D em tela cheia com painel retrátil |
| `/sides` | `SidesPage` | Catálogo de porções e fritas |
| `/drinks` | `DrinksPage` | Shakes artesanais e bebidas da casa |
| `/craft` | `CraftPage` | Técnica culinária e origem dos ingredientes |
| `/locations` | `LocationsPage` | Unidades em São Paulo + formulário validado para eventos |
| `/order` | `OrderPage` | Checkout em R$, cupom `EMBER10` e confirmação do pedido |
| `/portfolio` | `PortfolioPage` | Estudo de caso da IAgencia & Roberto Oliveira |

---

## 5. Verificação Automatizada

A matemática da linha do tempo, regras de carrinho, formatação `R$` e validações de formulário são desacopladas da interface React e testadas com o executor nativo do Node:

```bash
npx --yes tsx --test src/utils/scrollStoryMath.test.ts src/utils/catalogLogic.test.ts
```
