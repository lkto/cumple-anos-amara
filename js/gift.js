const giftKey = document.getElementById('giftKey');
const copyGiftKey = document.getElementById('copyGiftKey');
const giftCopyStatus = document.getElementById('giftCopyStatus');

copyGiftKey.addEventListener('click', async () => {
  giftCopyStatus.textContent = '';

  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    giftCopyStatus.textContent = 'No se pudo copiar la llave. Selecciónala y cópiala manualmente.';
    return;
  }

  try {
    await navigator.clipboard.writeText(giftKey.textContent.trim());
    giftCopyStatus.textContent = 'Llave copiada.';
  } catch (error) {
    console.error('No se pudo copiar la llave:', error);
    giftCopyStatus.textContent = 'No se pudo copiar la llave. Selecciónala y cópiala manualmente.';
  }
});
