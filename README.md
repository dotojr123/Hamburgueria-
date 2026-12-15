# Ember & Bun — Hamburgueria Artesanal & Scroll Story 3D Interativo

> **Projeto de Portfólio por [IAgencia](https://vercel.com) & Roberto Oliveira**  
> Desenvolvido com React 19, TypeScript, Tailwind CSS v4, Lenis, WebCodecs (`mp4box.js`) e Three.js (WebGL PBR).

---

## Visão Geral

**Ember & Bun** é uma hamburgueria artesanal fictícia criada como vitrine de portfólio de nível mundial pela **IAgencia** e por **Roberto Oliveira**, estruturada para publicação imediata na **Vercel**.

O projeto combina uma narrativa cinematográfica em tela cheia controlada pela rolagem (Scroll Story) com uma loja virtual completa, Atelier 3D procedural em tempo real, configurador interativo de produtos e checkout com retirada no balcão ou entrega local.

### Destaques Principais

1. **Scroll Story em Três Seções (`/`)**
   - **Seção 1 — O Burger:** Ingredientes flutuantes caem em sequência sobre a base de brioche por meio da reprodução temporal do Clipe A, emoldurados pelas colunas tipográficas em Castoro.
   - **Seção 2 — A Montagem:** Controlada pela roda do mouse com Lenis; a bisnaga aplica o molho da casa, anéis de cebola e picles se espalham e o burger se abre em seis camadas suspensas com linhas-guia animadas (`BRIOCHE`, `MOLHO DA CASA`, `DUPLO SMASH`, `PICLES`).
   - **Seção 3 — O Cardápio da Casa:** As camadas se fecham enquanto o cheddar cremoso escorre do topo (`0 → 3,3s`), e o burger finalizado diminui e pousa exatamente sobre o pedestal **TRUFADO** na vitrine dos seis clássicos usando máscara radial elíptica `destination-in`.
2. **Atelier Smash Burger 3D Interativo (`/3d-lab` e Inspetor 3D na página do produto)**
   - Construído com **Three.js** (`MeshPhysicalMaterial`, `MeshStandardMaterial`, `LatheGeometry`, `ExtrudeGeometry`, `InstancedMesh` para as sementes de gergelim).
   - Iluminação de estúdio PBR via `RoomEnvironment` + `PMREMGenerator`, `ACESFilmicToneMapping`, mapas procedurais em `CanvasTexture` para textura da carne e basalto, além de painel inferior retrátil para explodir camadas, alternar sabores, presets de câmera e base (Basalto ou Chapa).
3. **Loja Virtual Completa & Fluxo de Pedido**
   - **Catálogo de Burgers (`/burgers`)**: Filtros por categoria (`Duplo Bovino`, `Frango Crocante`, `Vegetal`, `Picante`) e ordenação de preço.
   - **Detalhe e Configurador (`/burgers/:slug`)**: Seletor de discos (`Simples`, `Duplo`, `Triplo`), extras da cozinha, observações e alternância entre Foto de Estúdio e Modelo 3D.
   - **Porções (`/sides`) & Bebidas (`/drinks`)**: Batatas com alecrim, fonduta de cheddar, milk-shakes artesanais e refrigerantes autorais.
   - **Nossa Arte (`/craft`) & Endereços (`/locations`)**: Filosofia culinária, 3 unidades em São Paulo e formulário validado para eventos privados.
   - **Pedir & Checkout (`/order`)**: Sacola persistida em `localStorage`, cupom promocional (`EMBER10`), retirada ou entrega, validação completa em português e comprovante do pedido.
   - **Portfólio (`/portfolio`)**: Estudo de caso técnico no próprio app com créditos para **IAgencia & Roberto Oliveira**.

---

## Stack Tecnológica

- **Framework:** React 19 + TypeScript + Vite 8
- **Estilização:** Tailwind CSS v4 (`@tailwindcss/vite`) + tipografia Castoro & Jost
- **Motor do Scroll Story:** Lenis `1.1.13` + Web Worker (`mp4box.js@0.5.2`) + WebCodecs `VideoDecoder` + cache LRU de 60 quadros `ImageBitmap`
- **Motor 3D:** Three.js (`OrbitControls`, `RoomEnvironment`, `PMREMGenerator`, `InstancedMesh`)
- **Testes Automatizados:** Executor nativo do Node (`node:test` + `tsx`)

---

## Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar testes unitários (linha do tempo do scroll story e regras do catálogo/carrinho)
npx --yes tsx --test src/utils/scrollStoryMath.test.ts src/utils/catalogLogic.test.ts

# Checagem de tipos e build de produção
npm run lint
npm run build

# Iniciar servidor de desenvolvimento na porta 3000
npm run dev
```

---

## Deploy na Vercel

Este repositório já inclui o arquivo `vercel.json` configurado para reescrever todas as rotas SPA (`/burgers`, `/burgers/truffle`, `/3d-lab`, `/sides`, `/drinks`, `/order`, `/portfolio`, etc.) para `/index.html`.

### Opção 1 — Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

### Opção 2 — GitHub + Painel da Vercel
1. Envie este repositório para o GitHub.
2. Importe o projeto no **Vercel Dashboard**.
3. Mantenha o preset detectado **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Clique em **Deploy**.

---

## Créditos

- **Agência:** IAgencia
- **Direção Criativa & Engenharia:** Roberto Oliveira
- **Licença:** Apache-2.0
