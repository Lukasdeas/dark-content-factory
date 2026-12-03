# Dark Content Factory — site de vendas

Landing page estática de conversão para vender a Dark Content Factory por **R$ 49,90** (pagamento único). Sem build, sem dependências de runtime: HTML, CSS e JavaScript puros.

- **Página principal:** `index.html`
- **Termos:** `termos.html`
- **Privacidade:** `privacidade.html`
- **Plano aprovado:** `PLANO-IMPLEMENTACAO.md`

---

## 1. Rodar localmente

```bash
cd site
python3 -m http.server 8088
# abra http://127.0.0.1:8088/
```

Qualquer servidor estático funciona (Live Server, `npx serve`, etc.). Não abra via `file://`, porque o vídeo e os caminhos relativos podem falhar.

---

## 2. Configurar antes de publicar

Todo o ajuste de negócio fica em **`config.js`**:

| Campo | O que faz | Exemplo |
|---|---|---|
| `checkoutUrl` | URL do checkout. Enquanto vazio, os CTAs levam para `#oferta` e mostram um aviso. | `"https://pay.kiwify.com.br/abc123"` |
| `supportEmail` | E-mail de suporte. | `"contato@seudominio.com"` |
| `whatsapp` | WhatsApp com DDI + DDD, só números. Opcional. | `"5511999999999"` |
| `legalLinks` | Links de termos, privacidade e contato. | `"termos.html"` |
| `price` | Preço de referência exibido. | `"R$ 49,90"` |

> O preço real é sempre o do checkout. Se mudar o valor, atualize o texto do HTML (`index.html`) e o JSON-LD.

### Ajustes de domínio e SEO

Depois de definir o domínio:

1. Troque `https://darkcontentfactory.com` no JSON-LD (`index.html`) pelo domínio real.
2. Troque `og:image` e `twitter:image` por **URL absoluta** (`https://seudominio.com/assets/img/og.jpg`). Redes sociais não resolvem caminho relativo.
3. Atualize o `Sitemap:` em `robots.txt` (opcional).
4. Revise `termos.html` e `privacidade.html` com os dados reais da empresa/CNPJ e o e-mail de contato.

---

## 3. Publicar

O site é 100% estático. Escolha uma opção:

### Netlify (mais rápido)
1. Arraste a pasta `site/` para https://app.netlify.com/drop, **ou**
2. Conecte o repositório e configure:
   - **Base directory:** `site`
   - **Build command:** *(vazio)*
   - **Publish directory:** `site` (ou `.` se a base já for `site`)

O arquivo `_headers` já configura cache e cabeçalhos de segurança.

### Vercel (recomendado para este site)
1. Importe o repositório em https://vercel.com/new.
2. **Framework preset:** Other.
3. **Root directory:**
   - `.` se o repositório contém apenas o site (index.html na raiz);
   - `site` se estiver usando o monorepo da fábrica.
4. **Build command:** vazio. **Output directory:** `.`.
5. Deploy. O `vercel.json` já aplica cache e cabeçalhos de segurança (o `_headers` é ignorado pela Vercel).

### Cloudflare Pages
1. **Build command:** vazio.
2. **Build output directory:** `site`.
3. `_headers` é respeitado pelo Cloudflare Pages.

> **Nunca** publique `docs/material/build/guia-completo.pdf` junto com o site. O guia é entregue na área de membros, não no domínio público.

---

## 4. Checkout

O site não processa pagamento. Ele apenas envia o comprador para o checkout escolhido.

**Opções recomendadas:**
- **Kiwify / Hotmart / Perfect Pay** — Pix, cartão, boleto, antifraude e área de membros pronta. Melhor para validar rápido.
- **Stripe** — controle total, ótimo para cartão internacional; Pix via parceiro.
- **Pagar.me** — Pix forte e antifraude para operação brasileira.

Depois de criar o produto, cole a URL em `config.js`:

```js
window.DCF_CONFIG = {
  checkoutUrl: "https://pay.kiwify.com.br/SEU-CODIGO",
  // ...
};
```

Os botões com `data-checkout` passam a abrir o checkout em nova aba. Sem URL, eles levam para a seção de oferta e exibem um toast de aviso — útil para testar a página antes de vender.

### Kiwify — passo a passo

1. Crie o produto em https://dashboard.kiwify.com.br como **produto digital**, preço **R$ 49,90**.
2. Em **Checkout**, copie o link (ex.: `https://pay.kiwify.com.br/abc123`) e cole em `checkoutUrl` no `config.js`.
3. Em **Entrega**, use a **área de membros** da Kiwify para liberar:
   - o guia completo em PDF;
   - o acesso/download da fábrica;
   - instruções de instalação e uso.
4. Ative **Pix, cartão e boleto**. Opcional: order bump ou upsell.
5. Faça um teste real com cupom de 100% ou ambiente de teste antes de divulgar.
6. Só prometa “link assinado” ou “limite de dispositivos” se isso estiver implementado. Com a área de membros da Kiwify, a promessa correta é **login individual + conteúdo protegido**.

---

## 5. Analytics e eventos

O site já empurra eventos para `window.dataLayer` e chama `gtag`/`fbq` se existirem:

| Evento | Quando dispara |
|---|---|
| `click_cta` | Clique em qualquer CTA de compra (com `location`) |
| `view_showcase` | Troca de aba em "Por dentro" |
| `copy_prompt` | Cópia do Prompt 01 |
| `open_faq` | Abertura de uma pergunta do FAQ |

Para ativar GA4 ou Meta Pixel, cole o snippet padrão **antes** de `config.js` no `index.html` (e nas páginas legais, se quiser medir). Se adicionar novos domínios de script, atualize a `Content-Security-Policy` em `_headers`.

Sugestão de eventos de negócio: `begin_checkout` no clique do CTA e `purchase` no webhook/checkout.

---

## 6. Entrega segura e antifraude

### O limite técnico que precisa ser dito

**Um link puro sempre pode ser copiado.** Não existe link estático que "só o comprador consiga baixar". O que impede outra pessoa de usar o link é **exigir login** antes do download. A arquitetura abaixo resolve o compartilhamento do link; ela não impede que o comprador baixe o arquivo e repasse — para isso entram marca d'água, licença e termos.

### MVP (validar vendas rápido)

1. Venda pela **Kiwify/Hotmart** com área de membros.
2. Ative **login por e-mail** na área de membros.
3. Suba o projeto (ZIP) e o guia (PDF) como arquivos privados.
4. Configure limite de downloads e log de acessos, se o plano permitir.
5. Personalize o e-mail de boas-vindas com o passo a passo do Prompt 01.

Isso já impede que o link da área de membros seja usado por quem não comprou, porque o acesso exige autenticação.

### Versão completa (controle total)

**Fluxo:**
1. Checkout aprovado → webhook cria o comprador (e-mail + ID do pedido).
2. Comprador informa o e-mail → recebe **magic link** de uso único (15 min).
3. Área de membros gera **URL assinada** (5 min) para o arquivo no bucket privado.
4. Limites: 10 downloads/dia, 3 dispositivos, 1 sessão ativa.
5. PDF/ZIP com **marca d'água** (e-mail + ID do pedido).
6. Chave de licença `DCF-XXXX-XXXX` validada pelo app (2 máquinas, revalidação a cada 7 dias).
7. Logs de IP, horário e dispositivo para auditoria e revogação.

**Stack sugerida:** Stripe (ou Pagar.me) + Supabase (auth + banco) + Cloudflare R2/S3 (bucket privado) + função serverless para assinar URLs.

### O que o site promete (e é verdade)

- Acesso individual por e-mail.
- Download com login e link que expira em minutos.
- Se o link vazar, não funciona para outra pessoa.
- Licença de revenda separada para quem quiser distribuir.

Mantenha essa promessa alinhada com a implementação real. Se o MVP usar apenas a área de membros da Kiwify, o texto ainda é verdadeiro (login individual), mas não prometa "link assinado de 5 minutos" se ele não existir.

### Licença de revenda

A compra padrão é licença de uso para os canais do comprador. Para revender/distribuir, ofereça uma licença separada (preço maior) e registre o comprador. Deixe isso explícito nos termos e no FAQ (já está).

---

## 7. Estrutura de arquivos

```
site/
├── index.html                 # landing page
├── styles.css                 # design system + responsivo + animações
├── script.js                  # tabs, FAQ, terminal, contadores, checkout, analytics
├── config.js                  # checkout, contato, links legais, preço
├── termos.html
├── privacidade.html
├── _headers                   # cache + segurança (Netlify/Cloudflare)
├── robots.txt
├── PLANO-IMPLEMENTACAO.md
├── README.md
└── assets/
    ├── fonts/                 # Poppins, Anton, Bebas (WOFF2)
    ├── img/                   # screenshots WebP, OG image, touch icon
    ├── vector/                # logo, onda e retrato (VectorCraft)
    └── video/                 # loop do hero + demo 30s (EffectCraft) + posters
```

---

## 8. QA antes de publicar

- [ ] `config.js` com checkout real e e-mail de suporte.
- [ ] `og:image` e JSON-LD com domínio absoluto.
- [ ] Testar CTAs: navbar, hero, oferta, CTA final.
- [ ] Testar abas de "Por dentro" (Importar, Pipeline, Review, Criar, Estúdio).
- [ ] Testar FAQ (abre uma, fecha as outras).
- [ ] Testar "Copiar prompt" (com e sem permissão de clipboard).
- [ ] Testar menu mobile em 390 px.
- [ ] Testar `termos.html` e `privacidade.html`.
- [ ] Conferir que o vídeo do hero tem poster e respeita `prefers-reduced-motion`.
- [ ] Testar o vídeo demo (`#demo`): play, pausa, poster e legibilidade no mobile.
- [ ] Rodar Lighthouse mobile (meta: performance e acessibilidade ≥ 90).
- [ ] Confirmar que nenhum segredo, `.env` ou chave de API está no pacote publicado.
- [ ] Remover `qa.html` (harness de screenshot) — **não publicar**.

---

## 9. Manutenção

- **Trocar preço:** `config.js` + textos do `index.html` + JSON-LD + checkout.
- **Trocar screenshots:** substitua os WebP em `assets/img/` mantendo os nomes, ou ajuste os `src` e as dimensões `width`/`height`.
- **Trocar o vídeo do hero:** exporte WebM + poster em `assets/video/` e mantenha `hero-aurora.webm` / `hero-poster.webp`.
- **Trocar o vídeo demo:** substitua `assets/video/dcf-demo.mp4` e `dcf-demo-poster.webp` (30s, 1920×1080, sem áudio). O vídeo é gerado no EffectCraft; mantenha o master fora do repositório público.
- **Atualizar o guia:** gere o PDF em `docs/material/build/guia-completo.pdf` e suba na área de membros (não no site).
- **Adicionar pixel:** cole o snippet antes de `config.js` e libere o domínio na CSP de `_headers`.

---

## 10. Créditos e licenças

- **VectorCraft:** logo, onda do hero e retrato abstrato (`assets/vector/`).
- **EffectCraft:** loop de aurora do hero (`assets/video/hero-aurora.webm`).
- **Fontes:** Anton, Bebas Neue e Poppins, distribuídas sob SIL Open Font License. Os arquivos WOFF2 estão em `assets/fonts/`.
- **Screenshots:** telas reais do produto, sanitizadas. A tela de Review foi recriada em HTML/CSS para evitar rostos e títulos de terceiros.

Não inclua chaves de API, tokens ou dados de clientes em nenhum arquivo deste diretório.
