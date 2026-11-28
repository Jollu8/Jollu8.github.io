(function () {
  const english = document.documentElement.dataset.uiLang === 'en';
  const nav = document.querySelector('.site-nav');
  const menuButton = nav.querySelector('.menu-toggle');
  const search = document.getElementById('site-search');

  if (english) {
    document.querySelectorAll('[data-en]').forEach(element => {
      element.textContent = element.dataset.en;
    });
    document.querySelectorAll('[data-label-en]').forEach(element => {
      element.setAttribute('aria-label', element.dataset.labelEn);
    });
    const input = search.querySelector('input');
    input.placeholder = input.dataset.placeholderEn;
    document.querySelectorAll('a[href^="/"]').forEach(link => {
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set('lang', 'en');
      link.href = url.pathname + url.search + url.hash;
    });
  }

  document.querySelectorAll('[data-locale]').forEach(link => {
    const url = new URL(location.href);
    url.searchParams.set('lang', link.dataset.locale);
    link.href = url.pathname + url.search + url.hash;
    if (link.dataset.locale === (english ? 'en' : 'ru')) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  function closeMenu() {
    nav.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  menuButton.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', String(nav.classList.toggle('menu-open')));
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('menu-open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  const input = search.querySelector('input');
  const results = document.getElementById('search-results');
  let entries;

  function showResults() {
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (!query || !entries) return;
    const matches = entries.filter(entry =>
      [entry.title, entry.subtitle, entry.tags, entry.date, entry.url].some(value =>
        String(value || '').toLowerCase().includes(query)
      )
    ).slice(0, 50);
    if (!matches.length) {
      results.textContent = english ? 'No results' : 'Ничего не найдено';
      return;
    }
    for (const entry of matches) {
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = entry.url + (english ? '?lang=en' : '');
      const title = document.createElement('strong');
      title.textContent = entry.title;
      const subtitle = document.createElement('span');
      subtitle.textContent = entry.subtitle || '';
      link.append(title, subtitle);
      results.append(link);
    }
  }
  input.addEventListener('input', showResults);
  nav.querySelector('.search-trigger').addEventListener('click', async () => {
    closeMenu();
    search.showModal();
    input.focus();
    if (entries) return;
    try {
      const response = await fetch(search.dataset.index);
      if (!response.ok) throw Error(response.statusText);
      entries = await response.json();
      showResults();
    } catch {
      results.textContent = english ? 'Search is unavailable.' : 'Не удалось загрузить записи.';
    }
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      search.close();
    }
  });
  search.addEventListener('click', event => {
    if (event.target !== search) return;
    const box = search.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) search.close();
  });
})();
