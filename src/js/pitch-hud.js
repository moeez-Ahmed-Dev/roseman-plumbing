export function initPitchHUD() {
  const toggleBtn = document.getElementById('toggle-pitch-hud');
  const compareModal = document.getElementById('compare-modal');
  const closeBtn = document.getElementById('close-compare-modal');

  if (toggleBtn && compareModal) {
    toggleBtn.addEventListener('click', () => {
      compareModal.classList.remove('hidden');
    });
  }

  if (closeBtn && compareModal) {
    closeBtn.addEventListener('click', () => {
      compareModal.classList.add('hidden');
    });

    compareModal.addEventListener('click', (e) => {
      if (e.target === compareModal) {
        compareModal.classList.add('hidden');
      }
    });
  }
}
