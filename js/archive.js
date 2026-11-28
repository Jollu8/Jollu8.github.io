(function () {
  const filters = document.querySelector('.archive-tags');
  const buttons = Array.from(filters.querySelectorAll('button'));

  function display(tag) {
    const selected = buttons.find(button => button.dataset.tag === tag) || buttons[0];
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    document.querySelectorAll('.archive-year').forEach(section => {
      let visible = 0;
      section.querySelectorAll('.archive-entry').forEach(entry => {
        entry.hidden = !!selected.dataset.tag && !JSON.parse(entry.dataset.tags).includes(selected.dataset.tag);
        if (!entry.hidden) visible++;
      });
      section.hidden = visible === 0;
    });
  }

  function syncLocation() {
    const url = new URL(location.href);
    display(url.searchParams.get('tag') || '');
    document.querySelectorAll('[data-locale]').forEach(link => {
      url.searchParams.set('lang', link.dataset.locale);
      link.href = url.pathname + url.search + url.hash;
    });
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const url = new URL(location.href);
    if (button.dataset.tag) url.searchParams.set('tag', button.dataset.tag);
    else url.searchParams.delete('tag');
    history.pushState(null, '', url);
    syncLocation();
  });
  window.addEventListener('popstate', syncLocation);
  syncLocation();
})();
