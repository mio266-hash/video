(function () {
  'use strict';

  /* ============ Preloader ============ */
  const preloader = document.getElementById('preloader');
  const preNum = document.getElementById('preloaderNum');
  const preBar = document.getElementById('preloaderBar');
  let progress = 0;
  const tick = setInterval(() => {
    progress = Math.min(100, progress + Math.random() * 12 + 3);
    preNum.textContent = String(Math.floor(progress)).padStart(3, '0');
    preBar.style.width = progress + '%';
    if (progress >= 100) {
      clearInterval(tick);
      setTimeout(() => {
        preloader.classList.add('done');
        document.body.classList.remove('is-loading');
        runReveals();
      }, 350);
    }
  }, 90);

  /* ============ Custom cursor ============ */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  }, { passive: true });

  (function raf() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(raf);
  })();

  /* ============ Magnetic links ============ */
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      el.style.transform = '';
    });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
  });

  /* ============ Split text ============ */
  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach((c, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = c === ' ' ? ' ' : c;
      span.style.transitionDelay = (i * 18) + 'ms';
      el.appendChild(span);
    });
  });

  document.querySelectorAll('[data-split-words]').forEach((el) => {
    const html = el.innerHTML;
    el.innerHTML = '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const walk = (node, out, delayRef) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { out.appendChild(document.createTextNode(w)); return; }
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.textContent = w;
            inner.style.transitionDelay = (delayRef.d) + 'ms';
            delayRef.d += 80;
            word.appendChild(inner);
            out.appendChild(word);
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false);
          out.appendChild(clone);
          walk(n, clone, delayRef);
        }
      });
    };
    walk(tmp, el, { d: 0 });
  });

  function runReveals() {
    document.querySelectorAll('.hero-title .line, .hero-eyebrow, .hero-sub, .hero-scroll')
      .forEach((el) => el.classList.add('in-view'));
  }

  /* ============ IntersectionObserver for sections ============ */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.gallery-head, .about-section').forEach((el) => io.observe(el));

  /* ============ Header hide on scroll down ============ */
  const header = document.getElementById('siteHeader');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 200 && y > lastY) header.classList.add('hide');
    else header.classList.remove('hide');
    lastY = y;
  }, { passive: true });

  /* ============ Nav clock ============ */
  const navTime = document.getElementById('navTime');
  function updateTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    navTime.textContent = `LOCAL ${hh}:${mm}`;
  }
  updateTime();
  setInterval(updateTime, 30000);

  document.getElementById('footYear').textContent = new Date().getFullYear();

  /* ============ Gallery render ============ */
  const gallery = document.getElementById('gallery');
  const works = window.WORKS || [];
  document.getElementById('workCount').textContent = String(works.length).padStart(3, '0');

  /* category index */
  const categories = [];
  const catMap = new Map();
  works.forEach((w) => {
    if (!catMap.has(w.category)) {
      catMap.set(w.category, 0);
      categories.push(w.category);
    }
    catMap.set(w.category, catMap.get(w.category) + 1);
  });
  document.getElementById('catCount').textContent = String(categories.length).padStart(2, '0');

  /* filter chips */
  const filterBar = document.getElementById('filterBar');
  const allChip = makeChip('All', works.length, true);
  allChip.dataset.cat = '__all__';
  filterBar.appendChild(allChip);
  categories.forEach((c) => {
    const chip = makeChip(c, catMap.get(c), false);
    chip.dataset.cat = c;
    filterBar.appendChild(chip);
  });

  function makeChip(label, count, active) {
    const a = document.createElement('button');
    a.className = 'filter-chip' + (active ? ' active' : '');
    a.dataset.magnetic = '';
    a.innerHTML = `<span>${label}</span><span class="count">${String(count).padStart(3, '0')}</span>`;
    a.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    a.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      a.style.transform = '';
    });
    a.addEventListener('mousemove', (e) => {
      const r = a.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      a.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
    });
    return a;
  }

  filterBar.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    const cat = chip.dataset.cat;
    let visible = 0;
    document.querySelectorAll('.card').forEach((card) => {
      const show = cat === '__all__' || card.dataset.category === cat;
      card.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    document.getElementById('workCount').textContent = String(visible).padStart(3, '0');
  });

  /* card render */
  const cardIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        cardIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -60px 0px' });

  works.forEach((work, i) => {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = work.image;
    card.dataset.category = work.category || '';
    card.style.transitionDelay = ((i % 8) * 70) + 'ms';

    const inner = document.createElement('div');
    inner.className = 'card-inner';

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = work.title || '';
    img.src = work.image;
    img.onerror = function () {
      const ph = document.createElement('div');
      ph.className = 'card-placeholder';
      ph.style.setProperty('--ratio', work.ratio || '3 / 4');
      ph.textContent = work.title || '—';
      img.replaceWith(ph);
    };
    inner.appendChild(img);

    if (work.category) {
      const cat = document.createElement('div');
      cat.className = 'card-cat';
      cat.textContent = work.category;
      inner.appendChild(cat);
    }

    const overlay = document.createElement('div');
    overlay.className = 'card-overlay';
    if (work.title) {
      const t = document.createElement('div');
      t.className = 'card-title';
      t.textContent = work.title;
      overlay.appendChild(t);
    }
    const idx = document.createElement('div');
    idx.className = 'card-index';
    idx.textContent = String(i + 1).padStart(3, '0');
    overlay.appendChild(idx);
    inner.appendChild(overlay);

    card.appendChild(inner);

    /* 3D tilt */
    card.addEventListener('mouseenter', () => document.body.classList.add('cursor-zoom'));
    card.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-zoom');
      inner.style.transform = '';
    });
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `rotateY(${px * 5}deg) rotateX(${-py * 5}deg)`;
    });

    card.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(work);
    });

    gallery.appendChild(card);
    cardIO.observe(card);
  });

  /* ============ Lightbox ============ */
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox.querySelector('.lightbox-img');
  const lbTitle = document.getElementById('lbTitle');
  const lbAuthor = document.getElementById('lbAuthor');
  const lbCat = document.getElementById('lbCat');
  const lbClose = lightbox.querySelector('.lightbox-close');

  function openLightbox(work) {
    lbImg.src = work.image;
    lbImg.alt = work.title || '';
    lbTitle.textContent = work.title || '—';
    lbAuthor.textContent = work.author || '—';
    lbCat.textContent = work.category || '—';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
  }
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });
})();
