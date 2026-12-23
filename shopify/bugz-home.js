(() => {
  const selector = '[data-bugz-home]';
  const key = 'bugzNailzHomeV1';
  if (window[key]) {
    window[key](document);
    return;
  }

  const instances = new WeakMap();
  const rootsIn = (container) =>
    container.matches?.(selector) ? [container] : container.querySelectorAll(selector);

  function mount(root) {
    if (instances.has(root)) return;
    const controller = new AbortController();
    const on = (element, event, handler, options) =>
      element.addEventListener(event, handler, { ...options, signal: controller.signal });
    const menu = root.querySelector('.menu-toggle');
    const nav = root.querySelector('.site-header nav');
    const filters = [...root.querySelectorAll('[data-bugz-filter]')];
    const cards = [...root.querySelectorAll('[data-bugz-category]')];
    const rail = root.querySelector('[data-bugz-rail]');
    const arrows = [...root.querySelectorAll('[data-bugz-step]')];
    const status = root.querySelector('[data-bugz-results]');

    function setMenu(open, returnFocus = false) {
      // Move focus before hiding a mobile menu that contains it.
      if (returnFocus) menu.focus();
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'close' : 'menu';
    }

    on(menu, 'click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    on(root, 'keydown', (event) => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        setMenu(false, true);
      }
    });
    on(root, 'click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = document.getElementById(link.hash.slice(1));
      if (!destination || !root.contains(destination)) return;
      destination.focus({ preventScroll: true });
      setMenu(false);
    });

    for (const button of filters) {
      on(button, 'click', () => {
        const selected = button.dataset.bugzFilter;
        for (const filter of filters) {
          const active = button === filter;
          filter.classList.toggle('active', active);
          filter.setAttribute('aria-pressed', String(active));
        }
        for (const card of cards) {
          card.hidden = selected !== 'All' && card.dataset.bugzCategory !== selected;
        }
        const count = cards.filter((card) => !card.hidden).length;
        status.textContent = `${count} ${count === 1 ? 'set' : 'sets'} shown`;
      });
    }

    function updateRail() {
      for (const arrow of arrows) {
        const atEdge = Number(arrow.dataset.bugzStep) < 0
          ? rail.scrollLeft <= 1
          : rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1;
        arrow.setAttribute('aria-disabled', String(atEdge));
      }
    }

    for (const arrow of arrows) {
      on(arrow, 'click', () => {
        if (arrow.getAttribute('aria-disabled') === 'true') return;
        const [first, second] = rail.children;
        if (!second) return;
        const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
        rail.scrollBy({ left: Number(arrow.dataset.bugzStep) * step });
      });
    }
    on(rail, 'scroll', updateRail, { passive: true });
    const observer = new ResizeObserver(updateRail);
    observer.observe(rail);

    for (const image of root.querySelectorAll('[data-bugz-photo]')) {
      function showFallback() {
        if (image.dataset.bugzFallback && image.getAttribute('src') !== image.dataset.bugzFallback) {
          image.src = image.dataset.bugzFallback;
          image.alt = 'Apparition nail concept with smoky lilac and pearls on satin';
        } else {
          image.hidden = true;
          image.nextElementSibling.hidden = false;
        }
      }
      on(image, 'error', showFallback);
      if (image.complete && !image.naturalWidth) showFallback();
    }

    root.dataset.bugzReady = '';
    updateRail();
    instances.set(root, () => {
      controller.abort();
      observer.disconnect();
      instances.delete(root);
    });
  }

  function scan(container) {
    for (const root of rootsIn(container)) mount(root);
  }

  window[key] = scan;
  scan(document);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => scan(document), { once: true });
  }
  document.addEventListener('shopify:section:load', (event) => scan(event.target));
  document.addEventListener('shopify:section:unload', (event) => {
    for (const root of rootsIn(event.target)) instances.get(root)?.();
  });
})();
