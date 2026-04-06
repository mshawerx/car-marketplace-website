
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


function initNavLinks() {
  const navLinks = $$('header ul li a, nav a, #navLinks a');

  // Mark the active link based on current file name
  const currentPage = window.location.pathname.split('/').pop() || 'home.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (
      href === currentPage ||
      (currentPage === '' && href === 'home.html') ||
      (href.includes(currentPage) && href !== '#')
    ) {
      link.classList.add('nav-active');
    }

    // Animated underline on hover (JS-driven for smooth effect)
    link.addEventListener('mouseenter', () => {
      link.style.setProperty('--underline-scale', '1');
    });
    link.addEventListener('mouseleave', () => {
      if (!link.classList.contains('nav-active')) {
        link.style.setProperty('--underline-scale', '0');
      }
    });

    // Ripple click effect
    link.addEventListener('click', function (e) {
      // Allow navigation — just add a brief flash
      this.classList.add('nav-click-flash');
      setTimeout(() => this.classList.remove('nav-click-flash'), 300);
    });
  });
}


function initStickyHeader() {
  const header = $('header') || $('nav');
  if (!header) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Add shadow & compact class when scrolled
    if (scrollY > 50) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }

    // Hide on scroll down, show on scroll up
    if (scrollY > lastScroll && scrollY > 150) {
      header.classList.add('header-hidden');
    } else {
      header.classList.remove('header-hidden');
    }

    lastScroll = scrollY;
  }, { passive: true });
}

/* ----------------------------------------------------------
   4. MOBILE HAMBURGER MENU TOGGLE
---------------------------------------------------------- */
function initMobileMenu() {
  // The hamburger span / button
  const hamburger = $('header span, nav button:last-child');
  const navList = $('header ul, nav > div > div:nth-child(2)');

  if (!hamburger || !navList) return;

  // Make hamburger clickable
  hamburger.style.cursor = 'pointer';

  hamburger.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('mobile-nav-open');
    hamburger.textContent = isOpen ? '✕' : '☰';
    hamburger.classList.toggle('hamburger-active', isOpen);
  });

  // Close menu if a link is clicked
  $$('a', navList).forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('mobile-nav-open');
      hamburger.textContent = '☰';
    });
  });
}


function initScrollAnimations() {
  // Auto-tag key sections for animation
  const targets = $$(
    'main > section, main > div, .card, aside, ' +
    'section > div > div > div, ' +
    'main > section:nth-of-type(2) > div > div > div, ' +
    'main > section:nth-of-type(3) > div > div > div'
  );

  targets.forEach((el, i) => {
    if (!el.dataset.animated) {
      el.dataset.animated = 'pending';
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = `opacity 0.6s ease ${(i % 6) * 0.08}s, transform 0.6s ease ${(i % 6) * 0.08}s`;
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.target.dataset.animated === 'pending') {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        entry.target.dataset.animated = 'done';
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ----------------------------------------------------------
   6. CAR CARDS — HOVER TILT EFFECT
---------------------------------------------------------- */
function initCardTilt() {
  const cards = $$(
    'main > section:nth-of-type(2) > div > div > div, ' +
    'section > div:nth-of-type(2) > div, ' +
    'main > div:not(:has(aside)) > div:nth-child(3) > div:last-child > div'
  );

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
      card.style.transform = `translateY(-10px) rotateY(${x}deg) rotateX(${y}deg)`;
      card.style.transition = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
    });
  });
}

/* ----------------------------------------------------------
   7. SEARCH BAR — ANIMATED LABEL FLOAT
---------------------------------------------------------- */
function initSearchBar() {
  const selects = $$('.search select');
  selects.forEach(sel => {
    sel.addEventListener('focus', () => sel.parentElement.classList.add('focused'));
    sel.addEventListener('blur', () => sel.parentElement.classList.remove('focused'));
  });

  const searchBtn = $('.search button');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      searchBtn.textContent = '🔍 Searching...';
      searchBtn.disabled = true;
      setTimeout(() => {
        searchBtn.textContent = 'Search';
        searchBtn.disabled = false;
      }, 1200);
    });
  }
}

/* ----------------------------------------------------------
   8. GALLERY FILTER TABS ANIMATION
   Clicking filter buttons animates active state
---------------------------------------------------------- */
function initGalleryFilters() {
  const filterBtns = $$('main > div:nth-of-type(1) button');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('filter-active'));
      btn.classList.add('filter-active');

      // Animate the grid items out and back in
      const gridItems = $$('main > div:nth-of-type(2) > div');
      gridItems.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.95)';
        setTimeout(() => {
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
          item.style.transition = `opacity 0.4s ease ${i * 0.06}s, transform 0.4s ease ${i * 0.06}s`;
        }, 150);
      });
    });
  });
}

/* ----------------------------------------------------------
   9. CONTACT FORM — SUBMIT ANIMATION & VALIDATION
---------------------------------------------------------- */
function initContactForm() {
  const forms = $$('form');
  forms.forEach(form => {
    const submitBtn = $('button[type="submit"], button:last-of-type', form);
    if (!submitBtn) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Simple validation
      const inputs = $$('input[required], textarea[required]', form);
      let valid = true;
      inputs.forEach(input => {
        if (!input.value.trim()) {
          input.classList.add('input-error');
          input.style.outline = '2px solid #c48b16';
          valid = false;
          setTimeout(() => {
            input.classList.remove('input-error');
            input.style.outline = '';
          }, 2000);
        }
      });

      if (!valid) return;

      const originalText = submitBtn.textContent;
      submitBtn.textContent = '⏳ Sending...';
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.textContent = '✅ Message Sent!';
        submitBtn.style.background = '#16a34a';
        form.reset();
        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 3000);
      }, 1500);
    });

    // Input focus glow
    $$('input, select, textarea', form).forEach(el => {
      el.addEventListener('focus', () => {
        el.style.boxShadow = '0 0 0 3px rgba(196, 139, 22, 0.2)';
        el.style.transition = 'box-shadow 0.3s ease';
      });
      el.addEventListener('blur', () => {
        el.style.boxShadow = '';
      });
    });
  });
}


function initHeroAnimation() {
  const h1 = $('main > section:first-of-type h1');
  if (!h1) return;

  h1.style.opacity = '0';
  h1.style.transform = 'translateY(30px)';
  h1.style.transition = 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s';

  const heroP = $('main > section:first-of-type p');
  if (heroP) {
    heroP.style.opacity = '0';
    heroP.style.transform = 'translateY(20px)';
    heroP.style.transition = 'opacity 0.8s ease 0.5s, transform 0.8s ease 0.5s';
  }

  const heroButtons = $$('main > section:first-of-type a');
  heroButtons.forEach((btn, i) => {
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(15px)';
    btn.style.transition = `opacity 0.6s ease ${0.7 + i * 0.15}s, transform 0.6s ease ${0.7 + i * 0.15}s`;
  });

  requestAnimationFrame(() => {
    setTimeout(() => {
      h1.style.opacity = '1';
      h1.style.transform = 'translateY(0)';
      if (heroP) { heroP.style.opacity = '1'; heroP.style.transform = 'translateY(0)'; }
      heroButtons.forEach(btn => { btn.style.opacity = '1'; btn.style.transform = 'translateY(0)'; });
    }, 100);
  });
}

/* ----------------------------------------------------------
   11. SMOOTH PAGE TRANSITIONS
---------------------------------------------------------- */
function initPageTransitions() {
  // Add page-load fade-in overlay
  const overlay = document.createElement('div');
  overlay.id = 'page-transition-overlay';
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 9999;
    background: #221508; pointer-events: none;
    opacity: 1; transition: opacity 0.5s ease;
  `;
  document.body.prepend(overlay);

  requestAnimationFrame(() => {
    setTimeout(() => { overlay.style.opacity = '0'; }, 50);
    setTimeout(() => { overlay.remove(); }, 600);
  });

  // Animate out on link clicks
  $$('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (href.endsWith('.html') || (!href.includes('.') && !href.startsWith('http'))) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const out = document.createElement('div');
        out.style.cssText = `
          position: fixed; inset: 0; z-index: 9999;
          background: #221508; opacity: 0;
          transition: opacity 0.35s ease; pointer-events: none;
        `;
        document.body.appendChild(out);
        requestAnimationFrame(() => { out.style.opacity = '1'; });
        setTimeout(() => { window.location.href = href; }, 380);
      });
    }
  });
}

/* ----------------------------------------------------------
   12. BUTTON RIPPLE EFFECT (All Buttons)
---------------------------------------------------------- */
function initButtonRipple() {
  $$('button, a').forEach(btn => {
    btn.style.position = btn.style.position || 'relative';
    btn.style.overflow = 'hidden';

    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      ripple.style.cssText = `
        position: absolute; border-radius: 50%;
        width: 0; height: 0;
        background: rgba(255,255,255,0.25);
        transform: translate(-50%, -50%);
        left: ${x}px; top: ${y}px;
        animation: rippleAnim 0.55s ease-out forwards;
        pointer-events: none;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject ripple keyframes if not present
  if (!document.getElementById('ripple-styles')) {
    const style = document.createElement('style');
    style.id = 'ripple-styles';
    style.textContent = `
      @keyframes rippleAnim {
        to { width: 200px; height: 200px; opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ----------------------------------------------------------
   13. INIT — Run Everything on DOM Ready
---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initNavLinks();
  initStickyHeader();
  initMobileMenu();
  initHeroAnimation();
  initScrollAnimations();
  initCardTilt();
  initSearchBar();
  initGalleryFilters();
  initContactForm();
  initPageTransitions();
  initButtonRipple();

  console.log('✅ The Precision Atelier — main.js loaded successfully');
});