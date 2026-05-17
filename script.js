(function () {
  const gallery = document.querySelector('.gallery');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  const lightboxClose = lightbox.querySelector('.lightbox-close');

  const works = window.WORKS || [];

  works.forEach((work, i) => {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = work.image;
    card.style.animationDelay = (i * 60) + 'ms';
    card.dataset.title = work.title || '';
    card.dataset.image = work.image;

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
    card.appendChild(img);

    if (work.title) {
      const overlay = document.createElement('div');
      overlay.className = 'card-overlay';
      const t = document.createElement('div');
      t.className = 'card-title';
      t.textContent = work.title;
      overlay.appendChild(t);
      card.appendChild(overlay);
    }

    card.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(work);
    });

    gallery.appendChild(card);
  });

  function openLightbox(work) {
    lightboxImg.src = work.image;
    lightboxImg.alt = work.title || '';
    lightboxCaption.textContent = work.title || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
})();
