(() => {
  'use strict';

  const doc = document;
  const body = doc.body;
  const header = doc.getElementById('header');
  const burger = doc.querySelector('.burger');
  const mobileMenu = doc.getElementById('mobile-menu');

  /* ---------------------------------------------------------
     Header
     --------------------------------------------------------- */
  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------------------------------------------------------
     Mobile menu
     --------------------------------------------------------- */
  const setMenu = (open) => {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
  };

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  /* ---------------------------------------------------------
     Tabs
     --------------------------------------------------------- */
  const tabs = Array.from(doc.querySelectorAll('[role="tab"]'));

  const activateTab = (tab, moveFocus = false) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.setAttribute('tabindex', selected ? '0' : '-1');
      item.classList.toggle('is-active', selected);

      const panel = doc.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });

    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(tab);
      let nextIndex = null;

      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });

  /* ---------------------------------------------------------
     Lightbox
     --------------------------------------------------------- */
  const lightbox = doc.getElementById('lightbox');
  const lightboxImage = lightbox ? lightbox.querySelector('img') : null;
  const lightboxCaption = lightbox ? lightbox.querySelector('figcaption') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  let lastLightboxTrigger = null;

  const openLightbox = (trigger) => {
    if (!lightbox || !lightboxImage) return;
    lastLightboxTrigger = trigger;
    const source = trigger.querySelector('img');

    lightboxImage.src = trigger.dataset.full || (source ? source.src : '');
    lightboxImage.alt = source ? source.alt : (trigger.dataset.caption || '');
    lightboxCaption.textContent = trigger.dataset.caption || '';

    lightbox.hidden = false;
    body.classList.add('lightbox-open');
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute('src');
    body.classList.remove('lightbox-open');

    if (lastLightboxTrigger) {
      lastLightboxTrigger.focus();
      lastLightboxTrigger = null;
    }
  };

  doc.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  const revealItems = Array.from(doc.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------
     Active navigation link
     --------------------------------------------------------- */
  const navLinks = Array.from(doc.querySelectorAll('.nav a'));
  const navSections = navLinks
    .map((link) => doc.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------------------------------------------------------
     Year
     --------------------------------------------------------- */
  const year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
