/* ============================================================
   Muhammed Bishr — Interactive 3D Portfolio Logic (script.js)
   ============================================================ */

// ---- Loading screen: hide when the page is ready, then announce 'mb-ready' ----
(function () {
  var loader = document.getElementById('page-loader');
  var start = Date.now(), fired = false;
  function ready() {
    if (fired) return; fired = true;
    document.body.classList.add('loaded');
    document.dispatchEvent(new Event('mb-ready'));
  }
  function hide() {
    var wait = Math.max(0, 900 - (Date.now() - start));      // show at least 0.9s
    setTimeout(function () { if (loader) loader.classList.add('done'); ready(); }, wait);
  }
  if (!loader) { ready(); return; }
  if (document.readyState === 'complete') hide(); else window.addEventListener('load', hide);
  setTimeout(function () { loader.classList.add('done'); ready(); }, 5000);   // safety
})();
// ---- Built-in typewriter: used automatically if the Typed.js CDN file can't load ----
if (typeof Typed === 'undefined') {
  window.Typed = function (selector, o) {
    var el = document.querySelector(selector); if (!el) return;
    var strs = (o.strings || []).map(function (s) { return String(s).replace(/&nbsp;/g, '\u00a0'); });
    var ts = o.typeSpeed || 80, bs = o.backSpeed || ts, bd = o.backDelay || 700;
    var si = 0, ci = 0, del = false;
    if (o.showCursor !== false) el.insertAdjacentHTML('afterend', '<span class="typed-cursor">|</span>');
    (function tick() {
      var s = strs[si];
      if (!del) {
        el.textContent = s.slice(0, ++ci);
        if (ci < s.length) return setTimeout(tick, ts);
        if (o.loop) { del = true; return setTimeout(tick, bd); }
        if (o.onComplete) o.onComplete();
      } else {
        el.textContent = s.slice(0, --ci);
        if (ci > 0) return setTimeout(tick, bs);
        del = false; si = (si + 1) % strs.length; setTimeout(tick, 300);
      }
    })();
  };
}

window.mbWhenReady = function (fn) {
  if (document.body.classList.contains('loaded')) fn();
  else document.addEventListener('mb-ready', fn, { once: true });
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Year update
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 3. Theme switch
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');
  const storedTheme = localStorage.getItem('mb-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.setAttribute('data-theme', storedTheme || (prefersDark ? 'dark' : 'light'));

  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('mb-theme', next);
  });

  // 4. Custom Cursor Physics & Modes
  const trailing = document.getElementById('cursorTrailing');
  const dot = document.getElementById('cursorDot');
  const label = document.getElementById('cursorLabel');
  let cursorX = -100, cursorY = -100;
  let trailX = -100, trailY = -100;
  let currentStyle = localStorage.getItem('mb-cursor-style') || 'orb';

  function applyCursorStyle(st) {
    currentStyle = st;
    localStorage.setItem('mb-cursor-style', st);
    document.body.className = `has-custom-cursor cursor-style-${st}`;
    document.querySelectorAll('.dock-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-style') === st);
    });
  }
  window.setCursorStyle = (st) => {
    applyCursorStyle(st);
  };
  applyCursorStyle(currentStyle);

  if (!window.matchMedia('(pointer: coarse)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      dot.style.left = `${cursorX}px`;
      dot.style.top = `${cursorY}px`;

      const interactive = e.target.closest('a, button, [data-cursor], .card-tilt');
      if (interactive) {
        trailing.classList.add('active');
        const customText = interactive.getAttribute('data-cursor');
        label.textContent = customText || '';
      } else {
        trailing.classList.remove('active');
        label.textContent = '';
      }
    });

    function loopTrail() {
      trailX += (cursorX - trailX) * 0.2;
      trailY += (cursorY - trailY) * 0.2;
      trailing.style.left = `${trailX}px`;
      trailing.style.top = `${trailY}px`;
      requestAnimationFrame(loopTrail);
    }
    requestAnimationFrame(loopTrail);
  }

  // 5. 3D Tilt Cards Effect + Dynamic Spotlight
  document.querySelectorAll('.card-tilt').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${px.toFixed(1)}%`);
      card.style.setProperty('--my', `${py.toFixed(1)}%`);

      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotX = (y / (rect.height / 2)) * -10;
      const rotY = (x / (rect.width / 2)) * 10;
      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });

  // 6. Interactive 3D Canvas (Orbital Nodes)
  const canvas = document.getElementById('threeCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    for (let i = 0; i < 90; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 800,
        z: Math.random() * 800,
      });
    }

    let angle = 0;
    function renderCanvas() {
      angle += 0.002;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height * 0.45;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      particles.forEach((p) => {
        const rotX = p.x * cosA - p.z * sinA;
        const rotZ = p.z * cosA + p.x * sinA + 600;
        if (rotZ > 20) {
          const scale = 400 / rotZ;
          const px = cx + rotX * scale;
          const py = cy + p.y * scale;
          ctx.fillStyle = 'rgba(96, 165, 250, 0.45)';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1, 2 * scale), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      requestAnimationFrame(renderCanvas);
    }
    requestAnimationFrame(renderCanvas);
  }

  // 7. Auto-Reveal Header Bar & Touch/Hover Mobile Menu
  const nav = document.getElementById('mainNav');
  const navRevealZone = document.getElementById('navRevealZone');
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');

  let lastScrollY = window.scrollY;
  let revealHoldUntil = 0;

  function showNav(holdMs = 0) {
    if (!nav) return;
    nav.classList.remove('nav-hidden');
    if (navRevealZone) navRevealZone.classList.remove('active');
    if (holdMs > 0) revealHoldUntil = Date.now() + holdMs;
  }

  function hideNav() {
    if (!nav || (navLinks && navLinks.classList.contains('open'))) return;
    if (Date.now() < revealHoldUntil) return;
    nav.classList.add('nav-hidden');
    if (navRevealZone) navRevealZone.classList.add('active');
  }

  if (nav) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 20);
      if (y <= 100) {
        showNav();
      } else if (y > lastScrollY + 6 && y > 140) {
        hideNav();
      } else if (y < lastScrollY - 4) {
        showNav();
      }
      lastScrollY = y;
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
      if (e.clientY <= 56) showNav(1200);
    }, { passive: true });

    window.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0] && e.touches[0].clientY <= 72) {
        showNav(2500);
      }
    }, { passive: true });

    if (navRevealZone) {
      navRevealZone.addEventListener('mouseenter', () => showNav(1500));
      navRevealZone.addEventListener('touchstart', () => showNav(2500), { passive: true });
    }

    nav.addEventListener('mouseenter', () => showNav(1200));
    nav.addEventListener('focusin', () => showNav(1500));
  }

  let lastTouchReveal = 0;
  function setMenuOpen(open) {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) showNav(2000);
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('mouseenter', () => {
      if (window.matchMedia('(max-width: 680px)').matches) {
        setMenuOpen(true);
      }
    });

    menuBtn.addEventListener('touchstart', () => {
      if (!navLinks.classList.contains('open')) {
        lastTouchReveal = Date.now();
        setMenuOpen(true);
      }
    }, { passive: true });

    menuBtn.addEventListener('click', (e) => {
      if (Date.now() - lastTouchReveal < 450) {
        e.preventDefault();
        return;
      }
      setMenuOpen(!navLinks.classList.contains('open'));
    });

    if (nav) {
      nav.addEventListener('mouseleave', () => {
        if (window.matchMedia('(max-width: 680px)').matches) {
          setMenuOpen(false);
        }
      });
    }

    document.addEventListener('touchstart', (e) => {
      if (navLinks.classList.contains('open') && nav && !nav.contains(e.target)) {
        setMenuOpen(false);
      }
    }, { passive: true });

    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setMenuOpen(false));
    });
  }

  // 8. Gallery Carousel Buttons & Full-Screen Lightbox Preview
  const slider = document.getElementById('galleryViewport');
  document.getElementById('galPrev').addEventListener('click', () => {
    slider.scrollBy({ left: -320, behavior: 'smooth' });
  });
  document.getElementById('galNext').addEventListener('click', () => {
    slider.scrollBy({ left: 320, behavior: 'smooth' });
  });

  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxFallback = document.getElementById('lightboxFallback');
  const lightboxFallbackTitle = document.getElementById('lightboxFallbackTitle');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryItems = Array.from(document.querySelectorAll('#galleryTrack .galleryitem'));

  let activeGalIndex = 0;
  let galleryOpener = null;

  function renderLightboxSlide(index) {
    if (!galleryItems.length || !lightbox) return;
    activeGalIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeGalIndex];
    const img = item.querySelector('img');
    const titleEl = item.querySelector('.gal-info h4');
    const subEl = item.querySelector('.gal-info small');

    const titleText = titleEl ? titleEl.textContent : 'Gallery Photo';
    const subText = subEl ? subEl.textContent : '';
    let src = img ? img.getAttribute('src') : '';
    if (src && src.includes('images.unsplash.com')) {
      src = src.replace(/([?&])w=\d+/, '$1w=1600');
    }

    if (lightboxTitle) lightboxTitle.textContent = titleText;
    if (lightboxSub) lightboxSub.textContent = subText;
    if (lightboxCount) {
      const cur = String(activeGalIndex + 1).padStart(2, '0');
      const tot = String(galleryItems.length).padStart(2, '0');
      lightboxCount.textContent = `${cur} / ${tot}`;
    }

    if (lightboxImg) {
      if (lightboxFallback) lightboxFallback.hidden = true;
      lightboxImg.hidden = false;
      lightboxImg.alt = (img && img.getAttribute('alt')) || titleText;
      lightboxImg.onerror = () => {
        lightboxImg.hidden = true;
        if (lightboxFallbackTitle) lightboxFallbackTitle.textContent = titleText;
        if (lightboxFallback) lightboxFallback.hidden = false;
      };
      lightboxImg.src = src;
    }
  }

  function openLightbox(index, opener) {
    if (!lightbox) return;
    galleryOpener = opener || document.activeElement;
    renderLightboxSlide(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (galleryOpener && galleryOpener.focus) galleryOpener.focus();
    galleryOpener = null;
  }

  if (lightbox && galleryItems.length) {
    galleryItems.forEach((item, idx) => {
      item.addEventListener('click', () => openLightbox(idx, item));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx, item);
        }
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      renderLightboxSlide(activeGalIndex - 1);
    });
    if (lightboxNext) lightboxNext.addEventListener('click', (e) => {
      e.stopPropagation();
      renderLightboxSlide(activeGalIndex + 1);
    });

    lightbox.addEventListener('click', (e) => {
      if (!e.target.closest('.lightbox-figure, .lightbox-nav, .lightbox-topbar')) {
        closeLightbox();
      }
    });

    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        renderLightboxSlide(dx < 0 ? activeGalIndex + 1 : activeGalIndex - 1);
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') renderLightboxSlide(activeGalIndex - 1);
      else if (e.key === 'ArrowRight') renderLightboxSlide(activeGalIndex + 1);
    });
  }

  // 9. Certificate Inspection Modal (shows the certificate image; Esc closes it)
  const certModal = document.getElementById('certModal');
  const certImg = document.getElementById('certModalImg');
  let certOpener = null;

  window.openCert = (title, field, issuer, imgSrc) => {
    if (!certModal) return true;   // popup missing: let the link open the image normally
    document.getElementById('certModalTitle').textContent = title;
    document.getElementById('certModalField').textContent = field;
    document.getElementById('certModalIssuer').textContent = `Accredited by: ${issuer}`;
    if (certImg) {
      if (imgSrc) {
        certImg.src = imgSrc;
        certImg.alt = title;
        certImg.hidden = false;
      } else {
        certImg.hidden = true;
      }
    }
    const certLink = document.getElementById('certModalLink');
    if (certLink) certLink.href = imgSrc || '#';
    certOpener = document.activeElement;
    certModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    const closeBtn = certModal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
    return false;                  // stops the link from navigating to the raw image
  };

  window.closeCert = () => {
    if (!certModal) return;
    certModal.classList.remove('open');
    document.body.style.overflow = '';
    if (certOpener && certOpener.focus) certOpener.focus();
    certOpener = null;
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal && certModal.classList.contains('open')) {
      window.closeCert();
    }
  });

  // 10. Web Speech Audio Pronunciation
  window.speakText = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = lang;
      window.speechSynthesis.speak(utt);
    }
  };

  // 11. Formspree Contact Handling
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formNote.textContent = 'Transmitting message...';
      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          formNote.textContent = 'Thank you! Your message was transmitted successfully.';
          contactForm.reset();
        } else {
          formNote.textContent = 'Error sending message. Please email bishrpottikkallu@gmail.com directly.';
        }
      } catch (err) {
        formNote.textContent = 'Error sending message. Please email bishrpottikkallu@gmail.com directly.';
      }
    });
  }

  // 12. Typed.js intro animation (starts after the loading screen; wrapped so it can never break the rest)
  mbWhenReady(() => { try {
    const typeIt = (selector, text, next) => {
      new Typed(selector, {
        strings: [text],
        typeSpeed: 80,
        showCursor: false,
        onComplete: next
      });
    };

    const startRoles = () => {
      if (!document.querySelector('.text')) return;
      new Typed('.text', {
        strings: ['Full-Stack Developer', 'Web Designer', 'AI Enthusiast', 'Vibe Coder'],
        typeSpeed: 90,
        backSpeed: 70,
        backDelay: 1100,
        loop: true
      });
    };

    typeIt('.hero-hi', "Hi, It's Me", () => {
      typeIt('.hero-im', "I'm&nbsp;", () => {
        typeIt('.hero-name', 'Bishr', startRoles);
      });
    });
  } catch (err) {
    console.error('Typed animation failed:', err);
  } });

  // 13. Scroll reveal
  (function () {
    const els = document.querySelectorAll('.reveal');
    const show = (el) => {
      const d = el.classList.contains('delay') ? 150 : 0;
      setTimeout(() => el.classList.add('in'), d);
    };
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    setTimeout(() => els.forEach((el) => el.classList.add('in')), 6000);   // safety net
  })();

  // 14. Animated counters: <span class="count" data-count="4" data-suffix="×">
  (function () {
    const items = document.querySelectorAll('.count');
    if (!items.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function run(el) {
      const target = parseFloat(el.dataset.count) || 0, suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const dur = 1600; let t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    mbWhenReady(() => {
      if (!('IntersectionObserver' in window)) { items.forEach(run); return; }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.6 });
      items.forEach((el) => io.observe(el));
    });
  })();

  // 15. Active section scroll-spy for header links
  (function () {
    if (!('IntersectionObserver' in window) || !navLinks) return;
    const sections = document.querySelectorAll('main section[id]');
    const linksMap = new Map();
    navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
      linksMap.set(a.getAttribute('href').slice(1), a);
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        linksMap.forEach((link, key) => link.classList.toggle('active', key === id));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((sec) => spy.observe(sec));
  })();
});