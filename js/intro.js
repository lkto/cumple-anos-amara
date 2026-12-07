// Animación del sobre sorpresa.
const openButton = document.getElementById('openInvitation');
const introScreen = document.getElementById('introScreen');
const backgroundMusic = document.getElementById('backgroundMusic');
const musicControl = document.getElementById('musicControl');
const musicToggle = document.getElementById('musicToggle');
const musicStatus = document.getElementById('musicStatus');
const musicPlayIcon = document.getElementById('musicPlayIcon');
const musicPauseIcon = document.getElementById('musicPauseIcon');

function playMusic() {
  musicStatus.textContent = '';
  backgroundMusic.play().catch((error) => {
    if (error.name === 'AbortError' && backgroundMusic.paused) return;
    console.error('No se pudo reproducir la música:', error);
    musicStatus.textContent = 'No se pudo reproducir la música. Inténtalo de nuevo.';
  });
}

function updateMusicControl() {
  const label = backgroundMusic.paused ? 'Reproducir música' : 'Pausar música';
  musicToggle.setAttribute('aria-label', label);
  musicToggle.title = label;
  musicPlayIcon.toggleAttribute('hidden', !backgroundMusic.paused);
  musicPauseIcon.toggleAttribute('hidden', backgroundMusic.paused);
}

backgroundMusic.addEventListener('play', updateMusicControl);
backgroundMusic.addEventListener('pause', updateMusicControl);
backgroundMusic.addEventListener('ended', updateMusicControl);
musicToggle.addEventListener('click', () => {
  if (backgroundMusic.paused) {
    playMusic();
  } else {
    backgroundMusic.pause();
  }
});

openButton.addEventListener('click', () => {
  if (introScreen.classList.contains('opening')) return;

  musicControl.hidden = false;
  playMusic();
  introScreen.classList.add('opening');
  openButton.disabled = true;

  setTimeout(() => {
    document.body.classList.add('invitation-open');
    document.body.style.overflow = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 2550);
});
