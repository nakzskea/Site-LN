// Popup "book" : tout élément [data-book] ouvre le livre. La lib n'est chargée qu'au premier clic.
(() => {
  const TOTAL = 22;
  const PDF = 'files/Book.pdf';
  let modal, pf, lastFocus;

  const CSS = `
    #book-modal { display:none; position:fixed; inset:0; z-index:1000; padding:1rem; gap:1rem;
      background:rgba(58,58,65,.88); backdrop-filter:blur(6px);
      flex-direction:column; align-items:center; justify-content:center; }
    #book-modal.open { display:flex; }
    /* la lib impose width:100% à #book-stage : on borne donc son parent */
    #book-frame { width:min(94vw, calc((100svh - 150px) * 1.41)); }
    @media (max-width:700px) {
      #book-frame { width:min(94vw, calc((100svh - 230px) * .704)); }
      #book-modal { padding:.5rem; gap:.6rem; }
      .book-bar { gap:.5rem; }
      .book-bar .btn { padding:.5rem 1rem; font-size:.9rem; }
      #book-close { display:none; }
    }
    .book-bar { display:flex; align-items:center; justify-content:center; gap:1rem; flex-wrap:wrap; }
    .book-bar span { color:#fff; font-weight:800; min-width:5.5rem; text-align:center; }
    #book-close { position:absolute; z-index:5; top:1.2rem; right:1.5rem; width:44px; height:44px; border-radius:50%;
      background:var(--cream); border:3px solid var(--dark); box-shadow:var(--shadow);
      font-size:1.2rem; font-weight:800; cursor:pointer; color:var(--dark); }
  `;

  const HTML = `
    <div id="book-modal" role="dialog" aria-modal="true" aria-label="Mon book">
      <button id="book-close" aria-label="Fermer">✕</button>
      <div id="book-frame"><div id="book-stage"></div></div>
      <div class="book-bar">
        <button class="btn btn-white" id="book-prev" aria-label="Page précédente">←</button>
        <span id="book-count" aria-live="polite"></span>
        <button class="btn btn-white" id="book-next" aria-label="Page suivante">→</button>
        <a class="btn btn-green" href="${PDF}" download>Télécharger (PDF)</a>
        <button class="btn btn-white" id="book-close2">Fermer</button>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);

  function build() {
    document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
    document.body.insertAdjacentHTML('beforeend', HTML);
    modal = $('book-modal');
    $('book-close').onclick = $('book-close2').onclick = close;
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    $('book-prev').onclick = () => pf && pf.flipPrev();
    $('book-next').onclick = () => pf && pf.flipNext();
  }

  function loadLib() {
    return window.St ? Promise.resolve() : new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = 'js/page-flip.browser.js'; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    });
  }

  function init() {
    pf = new St.PageFlip($('book-stage'), {
      width: 440, height: 625,           // ratio d'une page A5
      size: 'stretch',
      minWidth: 200, maxWidth: 1000,
      minHeight: 280, maxHeight: 1420,
      showCover: true,
      maxShadowOpacity: 0.35,
      flippingTime: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700,
    });
    // mode HTML : le navigateur redimensionne les <img> à la densité de l'écran (le canvas de la lib est flou sur retina)
    const pages = Array.from({ length: TOTAL }, (_, i) => {
      const d = document.createElement('div');
      d.innerHTML = `<img src="book/page-${String(i + 1).padStart(2, '0')}.webp" alt="Page ${i + 1}" draggable="false" style="width:100%;height:100%;display:block">`;
      return d;
    });
    pages.forEach((d) => $('book-stage').appendChild(d));
    pf.loadFromHTML(pages);
    const show = () => { $('book-count').textContent = `Page ${pf.getCurrentPageIndex() + 1} / ${TOTAL}`; };
    pf.on('init', show);
    pf.on('flip', show);
  }

  async function open() {
    if (!modal) build();
    lastFocus = document.activeElement;
    modal.classList.add('open');           // visible avant init : la lib mesure son conteneur
    document.body.style.overflow = 'hidden';
    $('book-close').focus();
    if (!pf) {
      try { await loadLib(); init(); }
      catch { close(); location.href = PDF; }   // lib introuvable : on ouvre le PDF
    }
  }

  function close() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener('click', (e) => { if (e.target.closest('[data-book]')) open(); });
  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && pf) pf.flipPrev();
    if (e.key === 'ArrowRight' && pf) pf.flipNext();
  });
})();
