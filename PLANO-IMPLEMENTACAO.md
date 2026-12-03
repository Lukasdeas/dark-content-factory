# Plano de Implementação — Site de Vendas Dark Content Factory

## 1. Objetivo

Criar uma landing page de conversão, direta ao ponto, para vender a Dark Content Factory por **R$ 49,90 (pagamento único)**, com entrega percebida como imediata, segura e simples — sem exigir que o comprador execute comandos manualmente.

**Promessa central:** "Você recebe o projeto + o guia completo. Usa Claude Code ou OpenCode para subir tudo. Começa a usar no mesmo dia."

**Meta de conversão:** visitante entende a oferta em menos de 10 segundos e clica em "Quero começar" sem precisar ler tudo.

---

## 2. Público e objeções

| Público | Dor | Objeção | Como o site responde |
|---|---|---|---|
| Criador de conteúdo | Edita Shorts por horas | "Não sei programar" | Agente instala e configura por você |
| Afiliado / produtor | Precisa de volume | "Vai dar trabalho" | 10 etapas automáticas, 1 vídeo → até 20 Shorts |
| Infoprodutor | Quer reciclar conteúdo | "Preciso de muitas ferramentas" | Um sistema só: corte, legenda, voz, capa, publicação |
| Iniciante | Quer começar hoje | "Quanto tempo leva?" | Instalação ~10 min, primeiro Short ~15 min |
| Comprador cauteloso | Medo de golpe | "Como recebo?" | Área de membros, login individual, link assinado |

---

## 3. Estrutura da página (direto ao ponto)

1. **Nav fixa** — logo, 4 âncoras, CTA.
2. **Hero** — headline de impacto, subheadline, CTA principal, prova rápida, mockup animado do produto.
3. **Faixa de benefícios** — marquee com as etapas: corta, legenda, narra, capa, publica.
4. **O problema / a virada** — 1 parágrafo + 3 cards de benefício.
5. **Como funciona** — 3 passos: pague, abra com agente, importe e publique.
6. **Tutorial em destaque** — terminal animado com o Prompt 01 + botão copiar.
7. **Por dentro** — abas com telas do produto (Importar, Pipeline, Review, Estúdio).
8. **O que você recebe** — 4 entregáveis + card de preço R$ 49,90.
9. **Entrega segura** — explicação honesta de login individual, link assinado, limite de dispositivos e licença.
10. **FAQ** — 8 perguntas que travam a compra.
11. **CTA final** — repetição da oferta + garantia.
12. **Footer** — termos, privacidade, contato, copyright.

---

## 4. Direção visual

- **Tema:** dark premium (`#09090b`) com roxo (`#7c3aed` / `#a78bfa`) e acento lima (`#bef264`) para status/CTA.
- **Tipografia:** Anton para headlines (impacto), Poppins para corpo, Bebas para labels.
- **Elementos:** grid sutil, glow radial, waveform, cards com borda 1px, mockups 3D com tilt suave.
- **Animações (respeitando `prefers-reduced-motion`):**
  - reveal on scroll;
  - aurora animada no hero (EffectCraft → WebM);
  - waveform e barras de pipeline em CSS;
  - terminal com efeito de digitação;
  - contadores e marquee;
  - hover/tilt nos cards;
  - tabs do showcase com transição.
- **Crafts:**
  - **VectorCraft:** logo mark, onda do hero, formas abstratas, ícones.
  - **EffectCraft:** loop de fundo do hero (aurora/partículas) exportado em WebM.
  - **Screenshots reais:** Importar e Pipeline (já sanitizados).
  - **UI recriada:** Review e telas com rostos/títulos de terceiros, feitas em HTML/CSS com gradientes abstratos.

---

## 5. Stack e estrutura de arquivos

Site estático, sem build, para publicar em Netlify/Vercel/Cloudflare Pages:

```
site/
├── index.html
├── styles.css
├── script.js
├── assets/
│   ├── fonts/            # Poppins, Anton, Bebas (WOFF2)
│   ├── img/              # screenshots otimizadas (WebP/PNG)
│   ├── vector/           # SVGs do VectorCraft
│   └── video/            # loop do EffectCraft (WebM + poster)
├── PLANO-IMPLEMENTACAO.md
└── README.md             # como publicar e trocar o checkout
```

- **Zero dependências de runtime.** JS puro, CSS puro.
- **Performance:** fontes com `font-display: swap`, imagens WebP, vídeo `preload="none"` com poster, lazy loading.
- **SEO:** title, description, Open Graph, JSON-LD `Product` + `Offer`, favicon.
- **Acessibilidade:** HTML semântico, contraste AA, foco visível, `aria-*` nos tabs/accordion, textos alternativos.
- **Checkout:** botão aponta para uma constante `CHECKOUT_URL` (Kiwify/Stripe/Pagar.me) documentada no README; sem backend na landing.

---

## 6. Entrega segura e antifraude (arquitetura recomendada)

### 6.1 O limite técnico que precisa ser dito

Um **link puro sempre pode ser copiado**. Não existe link estático que "só o comprador consiga baixar". Para impedir que outra pessoa use o link, o download precisa **exigir autenticação**. A arquitetura abaixo resolve o compartilhamento do link; ela não impede que o comprador baixe o arquivo e repasse — para isso entram marca d'água e licença de ativação.

### 6.2 Modelo em 3 camadas

**Camada 1 — Checkout e identidade**
- Checkout: Kiwify/Hotmart (Pix, cartão, boleto, antifraude embutido) ou Stripe/Pagar.me.
- Webhook de compra aprovada cria o comprador na base com e-mail + ID do pedido.
- Acesso por **login mágico**: o comprador informa o e-mail e recebe um link de uso único (15 min). Sem senha para esquecer.

**Camada 2 — Download protegido**
- Arquivos ficam em bucket privado (Cloudflare R2/S3) sem URL pública.
- A área de membros gera **URLs assinadas com expiração de 5 minutos**.
- Limites: 10 downloads/dia, 3 dispositivos, 1 sessão ativa por vez.
- Logs de IP, horário e dispositivo para auditoria.
- PDF e ZIP com **marca d'água** contendo e-mail e ID do comprador (dissuasão + rastreio).

**Camada 3 — Licença do app**
- Chave `DCF-XXXX-XXXX` vinculada ao comprador.
- O app valida a chave no primeiro uso e a cada 7 dias; limite de 2 máquinas.
- Revogação remota em caso de abuso.
- Licença de revenda separada (mais cara) para quem quiser distribuir.

### 6.3 Comparativo de fornecedores

| Opção | Prós | Contras | Indicado para |
|---|---|---|---|
| **Kiwify / Hotmart** | Checkout, Pix, antifraude, área de membros pronta | Menos controle sobre URLs assinadas | **MVP e validação rápida** |
| **Stripe + Supabase + R2** | Controle total, links assinados, licença | Exige desenvolvimento do backend | **Escala e proteção máxima** |
| **Pagar.me + backend próprio** | Pix forte, antifraude | Mais integração manual | Operação brasileira madura |

**Recomendação:** começar com **Kiwify** para validar vendas e usar a área de membros com login. Em paralelo, evoluir para **Stripe + Supabase + R2** quando houver volume, para aplicar links assinados, limite de dispositivos e licença.

### 6.4 Antifraude e políticas
- Validar CPF/e-mail e bloquear e-mails descartáveis.
- 3D Secure no cartão; Pix com confirmação em tempo real.
- Limite de tentativas e detecção de múltiplos IPs/países.
- Termos de uso claros: licença de uso, proibição de redistribuição, política de reembolso.
- **Direito de arrependimento (CDC, 7 dias):** manter política explícita; não prometer "sem reembolso" para consumo online.
- Canal de suporte e prazo de resposta visíveis.
- Monitoramento de pirataria e takedown (DMCA).

### 6.5 O que o site fala sobre isso
Texto curto e tranquilizador, sem juridiquês:
> "Seu acesso é individual. O download exige login e gera um link que expira em minutos. Se você compartilhar o link, ele não funciona para outra pessoa. Quer revender? Existe licença própria para isso."

---

## 7. Copy principal (rascunho aprovado para o build)

**Hero**
- Eyebrow: `PARA CRIADORES QUE QUEREM VOLUME`
- H1: `Sua fábrica de Shorts, no ar hoje.`
- Sub: `Transforme vídeos longos em Shorts verticais com IA: corte, legenda, narração, capa e publicação. Receba o projeto + guia completo e suba tudo com Claude Code ou OpenCode — sem editar manualmente.`
- CTA: `Quero minha fábrica — R$ 49,90`
- Secundário: `Ver como funciona`
- Trust: `Acesso imediato · Pagamento seguro · Guia completo · Suporte na instalação`

**Problema**
- Título: `Você não precisa de mais um editor. Precisa de um sistema.`
- Texto: `Editar Shorts manualmente consome horas que você não tem. A Dark Content Factory pega o vídeo bruto e entrega clipes prontos para revisar e publicar.`

**Como funciona**
1. `Pague e receba na hora` — `Checkout seguro. O acesso é liberado por e-mail assim que o pagamento é confirmado.`
2. `Abra com um agente` — `Cole o Prompt 01 no Claude Code ou no OpenCode. Ele instala, configura e sobe a aplicação por você.`
3. `Importe e publique` — `Jogue o vídeo, acompanhe as 10 etapas e aprove os Shorts. O resto é com a fábrica.`

**Oferta**
- `Projeto completo` — código, workers, integrações e configuração.
- `Guia de instalação e chaves` — 28 páginas, 8 credenciais, passo a passo.
- `4 prompts prontos` — instalar, configurar, conectar contas e diagnosticar.
- `Checklist imprimível` — para não esquecer nada.
- `R$ 49,90` — pagamento único, acesso imediato, 7 dias de garantia.

**FAQ (respostas curtas)**
1. Preciso saber programar? Não. O agente faz a parte técnica; você cola o prompt e responde.
2. Funciona no meu sistema? Windows, macOS e Linux. Python, Node e ffmpeg são instalados pelo agente.
3. Preciso pagar APIs? O básico roda sem chave. Para qualidade máxima, OpenAI/ElevenLabs são pagos por uso.
4. Quanto tempo leva? Instalação ~10 min; primeiro Short ~15 min, dependendo do vídeo.
5. Como recebo? E-mail com acesso à área de membros após a confirmação.
6. Posso revender? Sim, com licença de revenda separada.
7. E se eu não conseguir instalar? Prompt 04 de diagnóstico + suporte + garantia de 7 dias.
8. É seguro pagar? Checkout criptografado, Pix/cartão e antifraude.

---

## 8. Etapas de execução

| # | Etapa | Entrega |
|---|---|---|
| 1 | Estrutura e plano | `site/` + este documento |
| 2 | Assets | Logo/ondas (VectorCraft), loop do hero (EffectCraft), screenshots otimizadas |
| 3 | HTML semântico | Todas as seções e âncoras |
| 4 | CSS | Design system, responsivo, animações |
| 5 | JS | Tabs, accordion, typing, reveal, contadores, copiar prompt |
| 6 | QA | Desktop 1440, notebook 1280, mobile 390; reduced motion; links |
| 7 | Publicação | README com Netlify/Vercel/Cloudflare + troca do checkout |
| 8 | Pós-lançamento | Pixel/GA4, teste A/B de headline, checkout real, área de membros |

---

## 9. Métricas e experimentos

- **Conversão da página:** CTA clicks / visitas.
- **Scroll depth:** até oferta e FAQ.
- **Tempo até o CTA:** meta < 15 s.
- **A/B tests:** headline (dor vs. resultado), preço ancorado, CTA ("Quero começar" vs. "Quero minha fábrica"), prova social.
- **Eventos:** `view_hero`, `click_cta`, `open_faq`, `copy_prompt`, `play_video`, `begin_checkout`, `purchase`.

---

## 10. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Link compartilhado | Login + URL assinada + limite de dispositivos |
| Arquivo repassado | Marca d'água + licença de ativação + termos |
| Chargeback | Antifraude do checkout + suporte rápido + evidências |
| Promessa exagerada | Copy honesta: "até 20 Shorts", "depende do vídeo" |
| Performance lenta | Assets otimizados, vídeo com poster, lazy loading |
| Bloqueio de anúncios | Página leve e sem dependências de terceiros no carregamento |

---

## 11. Critérios de aceite

- [ ] Hero comunica oferta, preço e CTA sem scroll.
- [ ] Site funciona em 390 px, 768 px e 1440 px.
- [ ] Nenhuma imagem com rosto ou título de terceiro sem tratamento.
- [ ] Todos os CTAs apontam para o checkout configurável.
- [ ] FAQ responde às 8 objeções.
- [ ] Animações respeitam `prefers-reduced-motion`.
- [ ] Lighthouse mobile ≥ 90 em performance e acessibilidade (meta).
- [ ] README explica publicação e troca de checkout em 5 minutos.
