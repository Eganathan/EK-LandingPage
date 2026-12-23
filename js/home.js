(() => {
  const contactDialog = document.querySelector('.contact-dialog');
  const contactFrame = contactDialog?.querySelector('iframe');
  const dialogTitle = document.querySelector('#contact-dialog-title');
  let contactOpener;
  if (contactDialog && typeof contactDialog.showModal === 'function') {
    document.querySelectorAll('[data-contact]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        contactOpener = link;
        dialogTitle.textContent = link.dataset.contact;
        if (!contactFrame.hasAttribute('src')) contactFrame.src = contactFrame.dataset.src;
        contactDialog.showModal();
        document.documentElement.classList.add('contact-open');
      });
    });
    contactDialog.querySelector('.dialog-close').addEventListener('click', () => contactDialog.close());
    contactDialog.addEventListener('click', event => {
      const bounds = contactDialog.getBoundingClientRect();
      if (event.target === contactDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) contactDialog.close();
    });
    contactDialog.addEventListener('close', () => {
      document.documentElement.classList.remove('contact-open');
      contactOpener?.focus({ preventScroll: true });
    });
  }

  const toggle = document.querySelector('.theme-toggle');
  const updateThemeControl = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  };
  if (toggle) {
    toggle.hidden = false;
    updateThemeControl();
    window.addEventListener('ek-theme-change', updateThemeControl);
    toggle.addEventListener('click', () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      window.EKTheme.save(theme);
      updateThemeControl();
    });
  }
  // Copy buttons: the contact email on the landing page, and the bios and email on the press kit.
  const copyStatus = document.querySelector('.copy-status');
  if (navigator.clipboard?.writeText) {
    document.querySelectorAll('.copy-email').forEach(button => {
      button.hidden = false;
      const label = button.textContent;
      button.addEventListener('click', async () => {
        const text = button.dataset.copyText || 'mail@eknath.dev';
        await window.ekCopy(text, { button, done: button.dataset.copyDone || 'Email address copied' });
      });
    });
  }
  const feeds = [['blog', 'https://md.eknath.dev', 3], ['projects', 'https://projects.eknath.dev', 3], ['quickref', 'https://qref.eknath.dev', 3]];
  const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const renderItem = item => {
    const row = document.createElement('li');
    const link = document.createElement('a'); link.href = item.url;
    const title = document.createElement('strong'); title.textContent = item.title.split(' - ')[0]; title.title = item.title;
    const about = document.createElement('small');
    const date = new Date(item.date + 'T00:00:00Z');
    if (!Number.isNaN(date.getTime())) {
      const time = document.createElement('time'); time.dateTime = item.date;
      time.textContent = dateFormat.format(date); about.append(time);
    }
    about.append(item.description || ''); link.append(title, about);
    row.append(link); return row;
  };
  feeds.forEach(async ([id, origin, count]) => {
    const list = document.querySelector(`[data-recent="${id}"]`);
    if (!list) return;
    try {
      const response = await fetch(`${origin}/recent.json`, { signal: AbortSignal.timeout(8000), credentials: 'omit' });
      if (!response.ok) return;
      const items = await response.json();
      if (!Array.isArray(items)) return;
      const valid = items.filter(item => {
        try { return typeof item.title === 'string' && typeof item.date === 'string' && new URL(item.url).origin === origin; } catch { return false; }
      }).slice(0, count);
      if (valid.length) list.replaceChildren(...valid.map(renderItem));
    } catch { /* Keep the generated HTML snapshot and working collection links. */ }
  });
})();

// HopCode: a code typed on the landing page hops straight to hop.eknath.dev/<code>.
// Pasting a whole short link works too; the code is its last path part.
(() => {
  const form = document.getElementById('hopcode');
  if (!form) return;
  const input = document.getElementById('hopcode-input');
  const hint = document.getElementById('hopcode-hint');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const code = input.value.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase();
    if (/^[a-z0-9][a-z0-9-]{0,39}$/.test(code)) { location.href = `https://hop.eknath.dev/${code}`; return; }
    hint.textContent = code ? 'That is not a code. Use letters, numbers and dashes.' : 'Type a code first.';
    hint.classList.add('is-wrong');
    input.focus();
  });
  input.addEventListener('input', () => { hint.classList.remove('is-wrong'); hint.textContent = 'Got a code from me? Type it here instead of the whole address.'; });
})();
