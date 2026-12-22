document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation toggle
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      primaryNav.classList.toggle('is-open', !isOpen);
    });

    // Close mobile menu when a link is clicked
    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      }
    });
  }

  // 2. Light / Dark theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('etomi-theme', next);
      } catch (e) {}
    });
  }

  // 3. Copy code button
  document.querySelectorAll('.code-block').forEach((block) => {
    const btn = block.querySelector('.code-copy');
    const label = block.querySelector('.code-copy-label');
    if (!btn || !label) return;

    btn.addEventListener('click', async () => {
      const codeEl = block.querySelector('td.lntd:last-child code') || block.querySelector('pre code');
      if (!codeEl) return;

      const text = codeEl.innerText.replace(/\n$/, '');
      try {
        await navigator.clipboard.writeText(text);
        label.textContent = 'Skopírované';
        btn.classList.add('is-copied');
        setTimeout(() => {
          label.textContent = 'Kopírovať';
          btn.classList.remove('is-copied');
        }, 1800);
      } catch (err) {
        // Fallback for older browsers / non-HTTPS local preview
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          label.textContent = 'Skopírované';
          btn.classList.add('is-copied');
          setTimeout(() => {
            label.textContent = 'Kopírovať';
            btn.classList.remove('is-copied');
          }, 1800);
        } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // 4. Image lightbox for schematics, pinouts, and screenshots
  const lightbox = document.getElementById('etomi-lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbCaption = lightbox.querySelector('.lightbox-caption');
    const lbClose = lightbox.querySelector('.lightbox-close');
    let lastTrigger = null;

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    document.querySelectorAll('.figure-zoom').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.getAttribute('data-lightbox-src');
        const alt = trigger.getAttribute('data-lightbox-alt') || '';
        const caption = trigger.getAttribute('data-lightbox-caption') || alt;
        if (!src) return;

        lastTrigger = trigger;
        lbImg.src = src;
        lbImg.alt = alt;
        lbCaption.textContent = caption;
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        lbClose.focus();
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  // 5. Anti-spam protected email reveal & copy
  const decodeReversedB64 = (b64) => {
    if (!b64) return '';
    try {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const text = new TextDecoder().decode(bytes);
      return Array.from(text).reverse().join('');
    } catch (e) {
      return '';
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    }
  };

  document.querySelectorAll('.email-protect').forEach((wrap) => {
    const revealBtn = wrap.querySelector('.email-reveal-btn');
    if (!revealBtn) return;

    revealBtn.addEventListener('click', () => {
      const user = decodeReversedB64(wrap.getAttribute('data-u'));
      const domain = decodeReversedB64(wrap.getAttribute('data-d'));
      const subject = decodeReversedB64(wrap.getAttribute('data-s'));
      if (!user || !domain) return;

      const address = `${user}@${domain}`;
      const href = `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

      const link = document.createElement('a');
      link.className = 'email-link';
      link.href = href;
      link.textContent = address;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'email-copy-btn';
      copyBtn.textContent = 'Kopírovať';
      copyBtn.setAttribute('aria-label', 'Kopírovať e-mailovú adresu');

      copyBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(address);
        if (!ok) return;
        copyBtn.textContent = 'Skopírované';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = 'Kopírovať';
          copyBtn.classList.remove('is-copied');
        }, 1800);
      });

      wrap.replaceChildren(link, copyBtn);
      wrap.classList.add('is-revealed');
    });
  });
});
