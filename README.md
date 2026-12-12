# Vertika Connect · Landing page

Site estático (HTML5 + Tailwind CSS + JavaScript ES6) pronto para **hospedagem Linux compartilhada**.
Não precisa de Node.js, PHP, banco de dados nem Docker em produção.

## Publicar

Envie **o conteúdo da pasta `site/`** para a `public_html` (ou pasta raiz do domínio) via FTP / Gerenciador de Arquivos.
Pronto. O `.htaccess` já ativa compressão e cache.

```
site/                ← isto vai para o servidor
├── index.html
├── favicon.svg
├── robots.txt / sitemap.xml / .htaccess
└── assets/
    ├── css/main.css           CSS final (gerado pelo Tailwind, minificado)
    ├── js/main.js             interações (Lenis, GSAP, Swiper, Tilt, partículas, formulário)
    ├── js/network.js          seção "Rede de conexões" (SVG animado)
    ├── img/                   logo, QR Code, logos de parceiros, imagem de compartilhamento
    └── vendor/                bibliotecas locais (GSAP, ScrollTrigger, Lenis, Swiper, Vanilla Tilt, tsParticles, Lucide)
src/
├── input.css          ← edite os estilos aqui
└── icons.js           ← lista dos ícones Lucide usados
tailwind.config.js     ← cores, fontes e tokens
package.json
```

## Editar o visual (só no seu computador)

O Tailwind lê as classes do `index.html` e gera o `assets/css/main.css`. Depois de mudar classes no HTML ou o `src/input.css`:

```bash
npm install        # só na primeira vez
npm run dev        # recompila o CSS sempre que salvar (Ctrl+C para parar)
npm run build      # gera CSS + ícones minificados para publicar
```

Para ver no navegador: abra `site/index.html` com a extensão Live Server do VS Code (ou `npx serve site`).

### Adicionar um ícone
1. Escolha em https://lucide.dev/icons
2. No HTML: `<i data-lucide="nome-do-icone" class="h-5 w-5"></i>`
3. Em `src/icons.js`, importe o ícone (nome em PascalCase) e adicione ao objeto `icons`
4. `npm run build:icons`

## O que substituir (procure por `SUBSTITUIR` no código)

| Onde | O quê |
|---|---|
| `assets/js/main.js` → `CONFIG.whatsapp` | Número do WhatsApp (ex.: `5541999998888`) |
| `assets/img/logo-mark.svg` e `favicon.svg` | Logo oficial da Vertika Connect (o atual é provisório) |
| Seção **Parceiros** | Logos reais dos membros em `assets/img/logos/` |
| Seção **Empresas em destaque** | Nome, segmento, cidade e logo de cada empresa (`data-segment` define o filtro) |
| Seção **Sobre** → vídeo | ID do YouTube em `data-video="..."` |
| Seção **Impacto social** | Números reais em `data-count`, percentuais de destinação e ação apoiada |
| Seção **Eventos** | Agenda real |
| Seção **Depoimentos** | Relatos e fotos reais (com autorização) |
| Seção **Planos** | Plano único de R$ 30/mês: para mudar, edite o valor no card, no formulário e na mensagem do WhatsApp (`main.js`) |
| `assets/img/qr-cadastro.svg` | QR Code com a URL final de cadastro |
| `<head>` do `index.html` | Domínio final (canonical, og:url, og:image), Instagram, LinkedIn |
| Rodapé | E-mail e CNPJ |

Todos os textos, números, empresas e depoimentos atuais são **exemplos** para dar forma ao layout.

## Como o formulário funciona sem backend
O formulário de cadastro monta o "cartão de membro" ao vivo e, ao enviar, abre o WhatsApp com os dados preenchidos para a equipe concluir a adesão e o pagamento. Se depois quiserem gravar os cadastros, dá para ligar o formulário a um serviço como Formspree, Google Forms ou um `contato.php` simples na própria hospedagem.

## Desempenho e acessibilidade
- Bibliotecas servidas localmente com `defer` (nada bloqueia a renderização).
- tsParticles carrega só depois que a página está pronta; menos partículas no celular.
- Ícones Lucide empacotados só com os usados (≈9 KB em vez de 500 KB).
- Vídeo do YouTube só carrega ao clicar.
- Respeita `prefers-reduced-motion` (sem animações para quem desativa movimento).
- Tilt 3D desativado em telas de toque.
