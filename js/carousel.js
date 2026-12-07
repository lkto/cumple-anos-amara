// Carrusel de fotos de la historia.
const galleryCarousel = document.querySelector('.gallery-carousel');

if (galleryCarousel) {
  const track = galleryCarousel.querySelector('.carousel-track');
  const slides = Array.from(track.children);
  const dotsContainer = galleryCarousel.querySelector('.carousel-dots');
  const prevButton = galleryCarousel.querySelector('.carousel-btn.prev');
  const nextButton = galleryCarousel.querySelector('.carousel-btn.next');
  const photoDialog = document.querySelector('.photo-dialog');
  const enlargedPhoto = photoDialog.querySelector('img');
  const closePhotoButton = photoDialog.querySelector('.photo-dialog-close');
  const previousPhotoButton = photoDialog.querySelector('.photo-dialog-prev');
  const nextPhotoButton = photoDialog.querySelector('.photo-dialog-next');
  const downloadPhoto = photoDialog.querySelector('.photo-dialog-download');

  let currentIndex = 0;
  let autoPlayId;

  function renderCarousel() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    dots.forEach((dot, index) => {
      dot.classList.toggle('is-active', index === currentIndex);
    });
    slides.forEach((slide, index) => {
      slide.tabIndex = index === currentIndex ? 0 : -1;
      slide.setAttribute('aria-hidden', index !== currentIndex);
    });
  }

  function startAutoplay() {
    clearInterval(autoPlayId);
    if (photoDialog.open || galleryCarousel.matches(':hover') || galleryCarousel.contains(document.activeElement)) return;
    autoPlayId = setInterval(() => {
      currentIndex = (currentIndex + 1) % slides.length;
      renderCarousel();
    }, 4000);
  }

  function renderPhoto() {
    const photo = slides[currentIndex].querySelector('img');
    enlargedPhoto.src = photo.src;
    enlargedPhoto.alt = photo.alt;
    downloadPhoto.href = photo.src;
  }

  function changePhoto(offset) {
    currentIndex = (currentIndex + offset + slides.length) % slides.length;
    renderCarousel();
    renderPhoto();
  }

  slides.forEach((slide, index) => {
    slide.addEventListener('click', () => {
      currentIndex = index;
      renderCarousel();
      renderPhoto();
      clearInterval(autoPlayId);
      photoDialog.showModal();
    });

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (index === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Ir a la foto ${index + 1}`);
    dot.addEventListener('click', () => {
      currentIndex = index;
      renderCarousel();
      startAutoplay();
    });
    dotsContainer.appendChild(dot);
  });

  prevButton.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    renderCarousel();
    startAutoplay();
  });

  nextButton.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % slides.length;
    renderCarousel();
    startAutoplay();
  });

  galleryCarousel.addEventListener('mouseenter', () => clearInterval(autoPlayId));
  galleryCarousel.addEventListener('mouseleave', startAutoplay);
  galleryCarousel.addEventListener('focusin', () => clearInterval(autoPlayId));
  galleryCarousel.addEventListener('focusout', () => setTimeout(startAutoplay, 0));
  closePhotoButton.addEventListener('click', () => photoDialog.close());
  previousPhotoButton.addEventListener('click', () => changePhoto(-1));
  nextPhotoButton.addEventListener('click', () => changePhoto(1));
  photoDialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      photoDialog.close();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changePhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  photoDialog.addEventListener('click', (event) => {
    if (event.target === photoDialog) photoDialog.close();
  });
  photoDialog.addEventListener('close', () => {
    slides[currentIndex].focus();
    startAutoplay();
  });

  renderCarousel();
  startAutoplay();
}
