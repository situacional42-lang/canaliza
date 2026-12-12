/* Flora IA, a assistente do site atual da Canaliza, com o visual do site novo.
 * Usado pela página inicial e pelas páginas do Diário de bordo (carregar depois do widget da Flora).
 *
 * O widget vem do servidor da Flora e desenha tudo dentro de um shadow root, então o tema entra
 * como um <style> a mais lá dentro. É só CSS (logo por background, textos por ::after) porque,
 * quando o servidor responde, ele troca o conteúdo do botão e do avatar, e o tema continua valendo.
 *
 * O botão "Gostaria de conhecer" da Flora rola até #servicos. Nas páginas que não têm essa seção
 * (as do Diário), ele leva para a página inicial em #servicos.
 */
(() => {
const BASE = new URL("./", document.currentScript.src); // a pasta do site, venha de onde vier a página
const LOGO_FLORA = new URL("img/flora.png", BASE).href;
const TEMA_FLORA = `
  .flora-drawer, .flora-drawer button, .flora-drawer input, .flora-drawer a, .flora-launch { font-family: Montserrat, Arial, sans-serif !important; }

  .flora-launch.visible { display: flex; }
  .flora-launch { align-items: center; gap: 10px; width: auto; height: 56px; padding: 0 22px 0 8px; border-radius: 999px; font-size: 0; overflow: visible;
    background: #16151A; border: 1px solid rgba(255, 112, 103, .55); box-shadow: 0 12px 30px rgba(0, 0, 0, .55), 0 0 30px rgba(31, 51, 255, .35);
    transition: transform .3s cubic-bezier(.3, 1.35, .5, 1), border-color .2s, box-shadow .2s; }
  .flora-launch > * { display: none !important; }
  .flora-launch::before { content: ""; flex: none; width: 40px; height: 40px; border-radius: 50%; background: url("${LOGO_FLORA}") center / cover;
    box-shadow: 0 0 0 2px #16151A, 0 0 0 3px rgba(31, 51, 255, .9), 0 0 16px rgba(31, 51, 255, .6); }
  .flora-launch::after { content: "Fale com a Flora"; font: 700 14px/1 Montserrat, Arial, sans-serif; color: #fff; white-space: nowrap; }
  .flora-launch:hover { transform: translateY(-3px); border-color: #FF7067; box-shadow: 0 16px 34px rgba(0, 0, 0, .55), 0 0 36px rgba(31, 51, 255, .5); }
  .flora-launch:focus-visible { outline: 2px solid #FF7067; outline-offset: 3px; }

  .flora-drawer { background: radial-gradient(120% 45% at 100% 0%, rgba(31, 51, 255, .32), transparent 62%), #0C0B0E;
    border-left: 1px solid rgba(255, 112, 103, .35); box-shadow: -24px 0 60px rgba(0, 0, 0, .6); }
  .flora-header { align-items: center; min-height: 0; padding: 18px 18px 16px; border-bottom: 1px solid rgba(255, 255, 255, .08); }
  .flora-avatar { font-size: 0; background: url("${LOGO_FLORA}") center / cover;
    box-shadow: 0 0 0 2px #0C0B0E, 0 0 0 3px rgba(31, 51, 255, .9), 0 0 18px rgba(31, 51, 255, .55); }
  .flora-avatar > * { display: none; }
  .flora-title { font-size: 16px; font-weight: 800; color: #fff; }
  .flora-sub { display: flex; align-items: center; gap: 6px; margin-top: 4px; color: #B9B8C4; }
  .flora-sub::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #3BD16F; box-shadow: 0 0 8px #3BD16F; }
  .flora-close { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; border: 1px solid rgba(255, 255, 255, .16); color: #fff; font-size: 22px; transition: border-color .2s, color .2s; }
  .flora-close:hover { border-color: #FF7067; color: #FF7067; }
  .flora-close:focus-visible { outline: 2px solid #FF7067; outline-offset: 2px; }

  .flora-messages { scrollbar-color: #2A2930 transparent; }
  .flora-msg { width: fit-content; font-size: 13.5px; line-height: 1.5; padding: 12px 14px; border-radius: 18px; }
  .flora-bot { background: #16151A; border: 1px solid rgba(255, 255, 255, .08); border-bottom-left-radius: 6px; }
  .flora-user { background: linear-gradient(135deg, #1F33FF, #011791); border-bottom-right-radius: 6px; box-shadow: 0 8px 20px rgba(31, 51, 255, .25); }
  .flora-dot { background: #FF7067; }
  .flora-sources { border-top-color: rgba(255, 255, 255, .1); }
  .flora-sources a { color: #FF9A93; }

  .flora-quick { gap: 8px; }
  .flora-quick button { border: 1px solid rgba(255, 112, 103, .55); background: transparent; color: #fff; border-radius: 999px; padding: 12px 16px; font-size: 13px; font-weight: 600; }
  .flora-quick button:hover { background: #FF7067; border-color: #FF7067; color: #0C0B0E; }
  .flora-action { border-radius: 999px; padding: 11px 18px; font-size: 13px; }
  .flora-action-primary { background: transparent; border: 1px solid rgba(255, 255, 255, .3); color: #fff; }
  .flora-action-whatsapp { background: #FF7067; color: #0C0B0E; }
  .flora-action:focus-visible, .flora-quick button:focus-visible, .flora-send:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

  .flora-form { gap: 8px; padding: 14px 14px 18px; background: transparent; border-top: 1px solid rgba(255, 255, 255, .08); }
  .flora-input { border-radius: 999px; background: #16151A; border: 1px solid rgba(255, 255, 255, .14); padding: 13px 18px; font-size: 13.5px; }
  .flora-input:focus { border-color: #FF7067; }
  .flora-input::placeholder { color: #8C8B96; }
  .flora-send { border-radius: 999px; background: #FF7067; color: #0C0B0E; padding: 0 20px; font-size: 13.5px; font-weight: 700; transition: filter .2s; }
  .flora-send:hover { filter: brightness(1.08); }

  /* no celular o botão é só a bolinha do logo, pra não tampar o conteúdo */
  @media (max-width: 760px) {
    .flora-launch { right: 16px; bottom: 16px; width: 56px; height: 56px; padding: 0; justify-content: center; }
    .flora-launch::after { content: none; }
  }
  @media (prefers-reduced-motion: reduce) { .flora-launch { transition: none; } .flora-launch:hover { transform: none; } }
`;
const normalizar = (t) => String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function vestirFlora() {
  const raiz = document.getElementById("flora-ai-widget-root")?.shadowRoot;
  if (!raiz) return false;
  if (raiz.querySelector("style[data-canaliza]")) return true;
  const tema = document.createElement("style");
  tema.dataset.canaliza = "";
  tema.textContent = TEMA_FLORA;
  raiz.append(tema);
  // na fase de captura, antes do próprio widget tratar o clique
  raiz.addEventListener("click", (e) => {
    if (document.getElementById("servicos")) return;
    const botao = e.target instanceof Element ? e.target.closest("button, a") : null;
    if (!botao || normalizar(botao.textContent) !== "gostaria de conhecer") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.href = new URL("#servicos", BASE).href;
  }, true);
  return true;
}
if (!vestirFlora()) {
  const espera = new MutationObserver(() => { if (vestirFlora()) espera.disconnect(); });
  espera.observe(document.body, { childList: true });
}
})();
