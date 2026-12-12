/* Canaliza · site novo. Base: modelo da skill site-de-produto (© 2026 Enzo Barbatto — Sparo, uso conforme LICENCA.md).
 *
 * Partes:
 *   1. abertura, menu e recado
 *   2. revelações e títulos que se montam letra por letra
 *   3. trocador de frente: a palavra do topo e a cor do brilho mudam juntas
 *   4. o barco que viaja do topo até o "Por que a Canaliza" (só no computador)
 *   5. pico: o rastro do barco sobe como um gráfico pelos 4 cartões (cena presa)
 *   6. monte sua rota: cada serviço é um tripulante que embarca, e a lista vai pro WhatsApp
 *
 * Sem JavaScript ou com "reduzir movimento", a página já está completa:
 * tudo aqui só ANIMA o que já está visível.
 */
(() => {
  "use strict";

  const raiz = document.documentElement;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const telaGrande = matchMedia("(min-width: 761px)");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const faixa = (v, a, b) => limitar((v - a) / (b - a), 0, 1);
  const suave = (t) => t * t * (3 - 2 * t);
  const WHATSAPP = "https://wa.me/5527992222532?text=";

  /* ---------- 1. abertura, menu e recado ---------- */
  let abriu = false;
  const abrir = () => { if (!abriu) { abriu = true; raiz.classList.add("pronto"); } };
  if (reduzido) abrir();
  else {
    const barco = $(".viajante .barco");
    if (barco && !barco.complete) barco.addEventListener("load", () => setTimeout(abrir, 250), { once: true });
    else setTimeout(abrir, 250);
    setTimeout(abrir, 2200); // nunca prende a pessoa esperando
  }

  const recado = $("#recado");
  let recadoTempo;
  function avisar(texto) {
    if (!recado) return;
    recado.textContent = texto;
    recado.classList.add("visivel");
    clearTimeout(recadoTempo);
    recadoTempo = setTimeout(() => recado.classList.remove("visivel"), 2600);
  }

  const menu = $(".menu");
  if (menu) {
    const topoEl = $("#topo");
    const aoRolarMenu = () => {
      menu.classList.toggle("rolou", scrollY > 40);
      // a onda da frente some assim que a rolagem começa, pra não cobrir o barco que vai viajar
      topoEl?.style.setProperty("--saindo", limitar(scrollY / 160, 0, 1).toFixed(3));
    };
    addEventListener("scroll", aoRolarMenu, { passive: true });
    aoRolarMenu();
  }

  /* ---------- 2. revelações e títulos letra por letra ---------- */
  $$("[data-revela][data-atraso]").forEach((el) => { el.style.transitionDelay = el.dataset.atraso + "ms"; });
  if (!reduzido) {
    $$("[data-letras]").forEach((el) => {
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      let i = 0;
      const quebrar = (no) => {
        [...no.childNodes].forEach((filho) => {
          if (filho.nodeType === 3) {
            const frag = document.createDocumentFragment();
            filho.textContent.split(/(\s+)/).forEach((pedaco) => {
              if (!pedaco) return;
              if (/^\s+$/.test(pedaco)) { frag.append(" "); return; }
              const palavra = document.createElement("span");
              palavra.className = "p";
              palavra.setAttribute("aria-hidden", "true");
              [...pedaco].forEach((ch) => {
                const l = document.createElement("span");
                l.className = "l";
                l.style.setProperty("--i", i++);
                l.textContent = ch;
                palavra.append(l);
              });
              frag.append(palavra);
            });
            filho.replaceWith(frag);
          } else if (filho.nodeType === 1) quebrar(filho);
        });
      };
      quebrar(el);
    });
  }
  const alvosRevela = $$("[data-revela], [data-letras]");
  if (reduzido || !("IntersectionObserver" in window)) alvosRevela.forEach((el) => el.classList.add("visto"));
  else {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); obs.unobserve(e.target); } });
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
    alvosRevela.forEach((el) => obs.observe(el));
  }

  /* ---------- 3. trocador de frente ---------- */
  const topo = $("#topo");
  const botoesFrente = $$(".trocador button");
  let automatico = null;

  function trocarFrente(v) {
    if (!topo || topo.dataset.variante === v) return;
    topo.dataset.variante = v;
    $$(".variante").forEach((el) => el.classList.toggle("ativo", el.dataset.v === v));
    botoesFrente.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    const botao = botoesFrente.find((b) => b.dataset.v === v);
    if (botao?.dataset.brilho) raiz.style.setProperty("--brilho", botao.dataset.brilho);
  }
  const pararAutomatico = () => { clearInterval(automatico); automatico = null; };
  botoesFrente.forEach((b) => b.addEventListener("click", () => { pararAutomatico(); trocarFrente(b.dataset.v); }));
  if (!reduzido && botoesFrente.length > 1) {
    setTimeout(() => {
      automatico = setInterval(() => {
        if (scrollY > 60 || document.hidden) return; // só troca sozinho enquanto a pessoa está no topo
        const ordem = botoesFrente.map((b) => b.dataset.v);
        trocarFrente(ordem[(ordem.indexOf(topo.dataset.variante) + 1) % ordem.length]);
      }, 3800);
    }, 2400);
  }

  // as boias acompanham o ponteiro: a de perto anda mais (paralaxe)
  if (topo && !reduzido && matchMedia("(pointer: fine)").matches) {
    topo.addEventListener("pointermove", (e) => {
      const r = topo.getBoundingClientRect();
      topo.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      topo.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    }, { passive: true });
  }

  /* ---------- 4. o barco que viaja com a rolagem ----------
   * Paradas: a .vaga do topo e cada [data-parada], na ordem da página, medidas em
   * coordenadas do DOCUMENTO (offsetTop/offsetLeft), que não mudam com o transform.
   * Ao chegar na última, o barco passa o bastão: some, e a imagem da parada aparece
   * no mesmo lugar. No celular o barco não viaja: cada seção mostra o seu. */
  const viajante = $("#viajante");
  const vaga = $("#vaga");
  const paradas = $$("[data-parada]");
  let medirViagem = () => {};

  if (viajante && vaga && paradas.length && !reduzido) {
    const INCLINA = -12;
    const posicao = (el) => {
      let x = 0, y = 0, n = el;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { cx: x + el.offsetWidth / 2, by: y + el.offsetHeight, w: el.offsetWidth, h: el.offsetHeight };
    };
    let pontos = null;

    const mover = () => {
      if (!pontos) return;
      const y = scrollY;
      const ultimo = pontos.length - 1;
      let k = 0;
      while (k < ultimo && y > pontos[k + 1].rolagem) k++;
      const chegou = k === ultimo;
      paradas.forEach((p, i) => p.classList.toggle("chegou", chegou && i === ultimo - 1));
      viajante.style.opacity = chegou ? "0" : "1";
      if (chegou) return;
      const a = pontos[k], b = pontos[k + 1];
      const t = faixa(y, a.rolagem, b.rolagem), s = suave(t);
      const cx = mix(a.cx, b.cx, s), by = mix(a.by, b.by, t), w = mix(a.w, b.w, s);
      const giro = Math.sin(t * Math.PI) * INCLINA * (k % 2 ? -1 : 1);
      const o = pontos[0];
      viajante.style.transform = `translate(${(cx - o.cx).toFixed(1)}px, ${(by - o.by).toFixed(1)}px) rotate(${giro.toFixed(2)}deg) scale(${(w / o.w).toFixed(4)})`;
    };

    medirViagem = () => {
      if (!telaGrande.matches) {
        raiz.classList.remove("viagem");
        viajante.style.transform = ""; viajante.style.opacity = "";
        paradas.forEach((p) => p.classList.remove("chegou"));
        pontos = null;
        return;
      }
      raiz.classList.add("viagem");
      const lista = [vaga, ...paradas].map(posicao);
      lista.forEach((p, i) => {
        p.rolagem = i === 0 ? 0 : Math.max(lista[i - 1].rolagem + 120, p.by - p.h / 2 - innerHeight / 2);
      });
      pontos = lista;
      mover();
    };

    let pedido = false;
    addEventListener("scroll", () => {
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(() => { pedido = false; mover(); });
    }, { passive: true });
  }

  /* ---------- 5. pico: o rastro vira gráfico ----------
   * A seção fica presa (palco sticky) por ~2,4 telas. O progresso da rolagem desenha
   * o rastro (um caminho suave que passa por cima de cada cartão, subindo) e leva o
   * barquinho na ponta dele. Cada cartão acende quando o rastro passa por ele.
   * No celular e com "reduzir movimento": sem cena presa, cartões já acesos. */
  const solucoes = $("#solucoes");
  const grafico = $(".grafico", solucoes || document);
  const svg = $("#rastro");
  const linhaBase = $(".rastro-base", svg || document);
  const linha = $(".rastro-linha", svg || document);
  const barquinho = $("#barquinho");
  const cartoes = $$(".cartao", solucoes || document);
  let pico = null;

  // curva suave (Catmull-Rom) passando por todos os pontos
  function caminho(p) {
    let d = `M ${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }
  // em que comprimento do caminho ele chega na coordenada x (busca binária)
  function comprimentoEmX(x, total) {
    let a = 0, b = total;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (linha.getPointAtLength(m).x < x) a = m; else b = m; }
    return b;
  }

  function moverPico() {
    if (!pico) return;
    const r = solucoes.getBoundingClientRect();
    const percurso = solucoes.offsetHeight - innerHeight;
    const prog = percurso > 0 ? limitar(-r.top / percurso, 0, 1) : 1;
    const u = faixa(prog, 0.06, 0.88);
    const len = pico.total * u;
    linha.style.strokeDashoffset = String(pico.total - len);
    const pt = linha.getPointAtLength(len);
    const adiante = linha.getPointAtLength(Math.min(pico.total, len + 6));
    const atras = linha.getPointAtLength(Math.max(0, len - 6));
    const angulo = Math.atan2(adiante.y - atras.y, adiante.x - atras.x) * 180 / Math.PI;
    barquinho.style.transform = `translate(${(pt.x - pico.bw / 2).toFixed(1)}px, ${(pt.y - pico.bh * 0.92).toFixed(1)}px) rotate(${(angulo * 0.45).toFixed(2)}deg)`;
    cartoes.forEach((c, i) => c.classList.toggle("aceso", len >= pico.marcas[i] - 4));
  }

  function medirPico() {
    if (!solucoes || !grafico || !svg || !linha || !barquinho) return;
    if (reduzido || !telaGrande.matches) {
      solucoes.removeAttribute("data-progresso");
      cartoes.forEach((c) => c.classList.add("aceso"));
      pico = null;
      return;
    }
    solucoes.setAttribute("data-progresso", "");
    solucoes.style.setProperty("--telas", solucoes.dataset.telas || "2.4");
    const g = grafico.getBoundingClientRect();
    const alturaOnda = 38; // o rastro passa um pouco acima de cada cartão
    const topos = cartoes.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left - g.left + r.width / 2, y: r.top - g.top - alturaOnda };
    });
    const primeiro = cartoes[0].getBoundingClientRect();
    const pontos = [
      { x: primeiro.left - g.left - 10, y: primeiro.top - g.top + primeiro.height * 0.55 },
      ...topos,
      { x: g.width - 30, y: topos[topos.length - 1].y - 50 },
    ];
    svg.setAttribute("viewBox", `0 0 ${g.width.toFixed(0)} ${g.height.toFixed(0)}`);
    $("#rastro-cor")?.setAttribute("x2", g.width.toFixed(0));
    const d = caminho(pontos);
    linhaBase.setAttribute("d", d);
    linha.setAttribute("d", d);
    const total = linha.getTotalLength();
    linha.style.strokeDasharray = `${total} ${total}`;
    const bw = barquinho.offsetWidth || 90;
    pico = { total, bw, bh: bw / 0.7821, marcas: topos.map((p) => comprimentoEmX(p.x, total)) };
    moverPico();
  }

  if (solucoes) {
    addEventListener("scroll", () => requestAnimationFrame(moverPico), { passive: true });
  }

  /* ---------- 6. monte sua rota ----------
   * Cada serviço tem uma vaga no convés (em % da imagem do barco: centro x, base y).
   * Tocar embarca o tripulante daquele serviço (cai com mola); tocar de novo desembarca. O botão
   * leva a lista pro WhatsApp. */
  const conves = $("#conves");
  const rotaBarco = $(".rota-barco");
  const rotaTexto = $("#rota-texto");
  const rotaEnviar = $("#rota-enviar");
  // em pé no convés, com os pés logo abaixo da borda do casco (que desce da esquerda pra direita);
  // intercalados um pouco à frente e um pouco atrás pra ninguém tampar ninguém
  const VAGAS = [[14, 79.3], [21, 78.9], [28, 80.0], [35, 79.6], [42, 80.7], [49, 80.3], [56, 81.3]];
  const escolhidos = new Map(); // nome -> imagem do tripulante

  function atualizarRota() {
    const nomes = [...escolhidos.keys()];
    if (rotaTexto) rotaTexto.textContent = nomes.length ? nomes.join(" + ") : "escolha pelo menos um serviço";
    if (rotaEnviar) {
      const texto = nomes.length
        ? `Olá! Quero montar minha rota com a Canaliza: ${nomes.join(", ")}.`
        : "Olá, quero acelerar meu negócio com a Canaliza!";
      rotaEnviar.href = WHATSAPP + encodeURIComponent(texto);
    }
  }

  if (conves) {
    const botoes = $$(".servicos button");
    botoes.forEach((b, i) => b.addEventListener("click", () => {
      const nome = b.textContent.trim();
      const entrou = !escolhidos.has(nome);
      b.setAttribute("aria-pressed", String(entrou));
      if (entrou) {
        const img = document.createElement("img");
        img.className = "tripulante";
        img.src = `img/tripulante-${i + 1}.webp`;
        img.alt = "";
        const [x, y] = VAGAS[i % VAGAS.length];
        img.style.left = x + "%";
        img.style.top = y + "%";
        img.style.setProperty("--r0", (Math.random() * 40 - 20).toFixed(0) + "deg");
        img.style.zIndex = String(Math.round(y));
        conves.append(img);
        escolhidos.set(nome, img);
        if (reduzido) img.classList.add("pousou");
        else {
          requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("pousou")));
          setTimeout(() => {
            rotaBarco.classList.remove("tremeu");
            void rotaBarco.offsetWidth;
            rotaBarco.classList.add("tremeu");
          }, 430);
        }
        avisar(nome + " subiu a bordo");
      } else {
        const img = escolhidos.get(nome);
        escolhidos.delete(nome);
        img.classList.add("saiu");
        setTimeout(() => img.remove(), 420);
      }
      atualizarRota();
    }));
    $("#rota-limpar")?.addEventListener("click", () => {
      escolhidos.forEach((img) => { img.classList.add("saiu"); setTimeout(() => img.remove(), 420); });
      escolhidos.clear();
      botoes.forEach((b) => b.setAttribute("aria-pressed", "false"));
      atualizarRota();
    });
    rotaEnviar?.addEventListener("click", () => {
      if (!escolhidos.size) avisar("Sem serviço escolhido: a conversa começa do zero");
    });
  }

  /* ---------- medir tudo (as medidas dependem do tamanho da tela e da página) ---------- */
  const medirTudo = () => { medirPico(); medirViagem(); };
  addEventListener("resize", medirTudo);
  addEventListener("load", medirTudo);
  if (document.fonts?.ready) document.fonts.ready.then(medirTudo);
  $$("img").forEach((img) => { if (!img.complete) img.addEventListener("load", medirTudo, { once: true }); });
  medirTudo();
})();
