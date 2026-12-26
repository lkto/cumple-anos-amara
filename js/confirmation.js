const firebaseApp = firebase.initializeApp(firebaseConfig);
const firestoreDb = firebaseApp.firestore();
const confirmacionesRef = firestoreDb.collection('confirmaciones');

const confirmationModal = document.getElementById('confirmationModal');
const openConfirmationModalButton = document.getElementById('openConfirmationModal');
const closeConfirmationModalButton = document.getElementById('closeConfirmationModal');
const confirmationForm = document.getElementById('confirmationForm');
const confirmationStatus = document.getElementById('confirmationStatus');
const tieneHijosSelect = confirmationForm.querySelector('select[name="tieneHijos"]');
const cuantosHijosField = document.getElementById('cuantosHijosField');
const cuantosHijosInput = confirmationForm.querySelector('input[name="cuantosHijos"]');
const rsvpDeadlineText = document.getElementById('rsvpDeadline');

// Fecha límite de confirmación: hasta el 28 de diciembre a las 11:59 p. m. (hora de Colombia).
const RSVP_DEADLINE = new Date('2026-12-29T00:00:00-05:00').getTime();

function isRsvpClosed() {
  return Date.now() >= RSVP_DEADLINE;
}

function updateRsvpAvailability() {
  if (!isRsvpClosed()) return false;
  openConfirmationModalButton.disabled = true;
  rsvpDeadlineText.classList.add('is-closed');
  rsvpDeadlineText.textContent = 'La fecha de confirmación terminó el 28 de diciembre.';
  return true;
}

const MAX_HIJOS = Number(cuantosHijosInput.max) || 10;

function getCuantosHijos() {
  const value = Math.floor(Number(cuantosHijosInput.value) || 0);
  return Math.min(Math.max(value, 0), MAX_HIJOS);
}

function setCuantosVisibility() {
  const shouldShow = tieneHijosSelect.value === 'si';
  cuantosHijosField.classList.toggle('is-hidden', !shouldShow);
  cuantosHijosInput.required = shouldShow;
  // Deshabilitado mientras está oculto para que no bloquee la validación del navegador.
  cuantosHijosInput.disabled = !shouldShow;
  if (!shouldShow) {
    cuantosHijosInput.value = '0';
  } else if (getCuantosHijos() === 0) {
    cuantosHijosInput.value = '1';
  }
}

function setStatus(message, type = '') {
  confirmationStatus.textContent = message;
  confirmationStatus.classList.remove('is-success', 'is-error');
  if (type) {
    confirmationStatus.classList.add(type);
  }
}

function setModalState(isOpen) {
  confirmationModal.classList.toggle('is-open', isOpen);
  confirmationModal.setAttribute('aria-hidden', String(!isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

tieneHijosSelect.addEventListener('change', setCuantosVisibility);
setCuantosVisibility();

// Revisa el plazo al cargar y cada minuto, por si la página queda abierta al pasar la fecha.
if (!updateRsvpAvailability()) {
  const rsvpCheckId = setInterval(() => {
    if (updateRsvpAvailability()) clearInterval(rsvpCheckId);
  }, 60000);
}

openConfirmationModalButton.addEventListener('click', () => {
  if (updateRsvpAvailability()) return;
  setModalState(true);
});
closeConfirmationModalButton.addEventListener('click', () => setModalState(false));
confirmationModal.addEventListener('click', (event) => {
  if (event.target === confirmationModal) setModalState(false);
});

confirmationForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (isRsvpClosed()) {
    setStatus('La fecha de confirmación terminó.', 'is-error');
    updateRsvpAvailability();
    return;
  }

  const formData = new FormData(confirmationForm);
  const tieneHijos = String(formData.get('tieneHijos') || '').trim();
  const cuantosHijos = tieneHijos === 'si' ? getCuantosHijos() : 0;

  const payload = {
    nombreCompleto: String(formData.get('nombreCompleto') || '').trim(),
    tieneHijos,
    cuantosHijos,
    vieneEnPareja: String(formData.get('vieneEnPareja') || '').trim(),
    createdAt: new Date().toISOString()
  };

  if (!payload.nombreCompleto || !payload.tieneHijos || !payload.vieneEnPareja) {
    setStatus('Completa todos los campos obligatorios.', 'is-error');
    return;
  }

  if (tieneHijos === 'si' && cuantosHijos < 1) {
    setStatus('Indica cuántos niños vienen.', 'is-error');
    return;
  }

  setStatus('Enviando...', '');
  try {
    await confirmacionesRef.add(payload);
    setStatus('¡Gracias! Tu confirmación fue enviada con éxito.', 'is-success');
    confirmationForm.reset();
    setCuantosVisibility();
    setTimeout(() => {
      setModalState(false);
      setStatus('', '');
    }, 1600);
  } catch (error) {
    console.error('Error al guardar en Firebase:', error);
    setStatus('No se pudo enviar. Intenta de nuevo.', 'is-error');
  }
});
