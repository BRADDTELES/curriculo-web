/* Utilidades e interações do currículo
   - Efeito de digitação no título
   - Animações de entrada (IntersectionObserver)
   - Tooltips informativos
   - Progress bars animadas por nível
   - Smooth scroll (via CSS) + impressão otimizada
   - Lazy loading (via atributo loading + decoding)
   - Interatividade em cards/tech items
*/

const EMOJI_REGEX = /\p{Extended_Pictographic}/gu;

function stripEmojisIn(el) {
  if (!el) return;
  if (!el.dataset) el.dataset = {};
  if (!el.dataset.originalText) el.dataset.originalText = el.textContent;
  el.textContent = (el.textContent || "").replace(EMOJI_REGEX, "").replace(/\s{2,}/g, " ").trim();
}

function restoreEmojisIn(el) {
  if (el?.dataset?.originalText) {
    el.textContent = el.dataset.originalText;
    delete el.dataset.originalText;
  }
}

const LEVEL_MAP = {
  avancado: 90,
  intermediario: 72,
  aprendendo: 52,
  basico: 32,
};

function typeWriter(el, text, speed = 22) {
  if (!el) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) { el.textContent = text; return; }
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, i++);
    if (i <= text.length) {
      const delay = text[i - 1] === ' ' ? speed / 2 : speed;
      setTimeout(tick, delay);
    }
  };
  tick();
}

function animateInView() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        // Progress bars dentro do card
        const bars = entry.target.querySelectorAll('.tech .progress .bar:not([data-ready])');
        bars.forEach((bar) => {
          const li = bar.closest('.tech');
          const lvl = li?.getAttribute('data-level');
          const pct = LEVEL_MAP[lvl] ?? 50;
          bar.style.transition = 'width .9s ease';
          bar.style.width = pct + '%';
          bar.setAttribute('data-ready', 'true');
        });
      }
    }
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initGlobalProgress() {
  // Progresso grande (formação em andamento)
  document.querySelectorAll('.progress.large .bar').forEach(bar => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = parseInt(getComputedStyle(bar).getPropertyValue('--target')) || 0;
    if (prefersReduced) {
      bar.style.width = target + '%';
    } else {
      requestAnimationFrame(() => {
        bar.style.transition = 'width 1s ease';
        bar.style.width = target + '%';
      });
    }
  });
}

function initTooltips() {
  let tooltip;
  function showTooltip(e, text) {
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      document.body.appendChild(tooltip);
    }
    tooltip.textContent = text;
    const padding = 10;
    const { clientX: x, clientY: y } = e;
    tooltip.style.left = Math.min(x + padding, window.innerWidth - 260) + 'px';
    tooltip.style.top = (y + padding) + 'px';
    tooltip.style.opacity = '1';
  }
  function hideTooltip() {
    if (tooltip) tooltip.style.opacity = '0';
  }

  document.addEventListener('mousemove', (e) => {
    const el = e.target.closest('[data-tooltip]');
    if (el) showTooltip(e, el.getAttribute('data-tooltip'));
    else hideTooltip();
  }, { passive: true });
}

function initTechInteractivity() {
  document.querySelectorAll('.tech').forEach((item) => {
    item.addEventListener('click', () => {
      item.classList.toggle('active');
    });
  });
}

function initPrint() {
  const printBtn = document.querySelector('.print-btn');

  function ensureBars() {
    document.querySelectorAll('.tech .progress .bar').forEach((bar) => {
      if (!bar.style.width || bar.style.width === '0%') {
        const li = bar.closest('.tech');
        const lvl = li?.getAttribute('data-level');
        const pct = LEVEL_MAP[lvl] ?? 50;
        bar.style.width = pct + '%';
      }
    });
    document.querySelectorAll('.progress.large .bar').forEach((bar) => {
      if (!bar.style.width || bar.style.width === '0%') {
        const target = parseInt(getComputedStyle(bar).getPropertyValue('--target')) || 0;
        bar.style.width = target + '%';
      }
    });
  }

  function cleanForPrint() {
    document.body.classList.add('printing');
    ensureBars();

    // Remover emojis/ícones para um visual profissional
    const toClean = document.querySelectorAll('.btn, .badge, .chip, .status-badge, .quick-info li');
    toClean.forEach(stripEmojisIn);
  }

  function restoreAfterPrint() {
    document.body.classList.remove('printing');

    // Restaurar textos com emojis
    const cleaned = document.querySelectorAll('.btn, .badge, .chip, .status-badge, .quick-info li');
    cleaned.forEach(restoreEmojisIn);
  }

  if (printBtn) printBtn.addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', cleanForPrint);
  window.addEventListener('afterprint', restoreAfterPrint);

  // Compatibilidade: alguns navegadores disparam via matchMedia
  const mm = window.matchMedia('print');
  if (mm && mm.addEventListener) {
    mm.addEventListener('change', (e) => e.matches ? cleanForPrint() : restoreAfterPrint());
  }
}

function initFooterYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

function initHeaderTyping() {
  const el = document.getElementById('typed-title');
  if (el) {
    const text = el.getAttribute('data-type-text') || el.textContent.trim();
    typeWriter(el, text);
  }
}

// Performance: adiar inicializações não críticas
document.addEventListener('DOMContentLoaded', () => {
  initHeaderTyping();
  animateInView();
  initGlobalProgress();
  initTooltips();
  initTechInteractivity();
  initPrint();
  initFooterYear();
});
