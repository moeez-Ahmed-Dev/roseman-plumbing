export function initQuoteCalculator() {
  const form = document.getElementById('quote-calculator-form');
  if (!form) return;

  const zipInput = document.getElementById('zip-input');
  const btnCheckZip = document.getElementById('btn-check-zip');
  const zipResult = document.getElementById('zip-result');

  const summaryBase = document.getElementById('summary-base');
  const summaryMultiplier = document.getElementById('summary-multiplier');
  const summaryTotal = document.getElementById('summary-total');

  // Georgia ZIP Codes Coverage
  const validZips = ['30621', '30601', '30605', '30606', '30607', '30677', '30622', '30666'];

  function updateEstimate() {
    const propertyType = form.querySelector('input[name="property_type"]:checked')?.value || 'residential';
    const serviceNeed = form.querySelector('input[name="service_need"]:checked')?.value || 'emergency';

    let baseFee = 89;
    let multiplierText = 'Standard Scheduled Dispatch';
    let range = '$120 - $220';

    if (propertyType === 'commercial') {
      baseFee = 149;
    }

    switch (serviceNeed) {
      case 'emergency':
        multiplierText = '24/7 Rapid Emergency Response';
        range = propertyType === 'commercial' ? '$280 - $480' : '$149 - $280';
        break;
      case 'water_heater':
        multiplierText = 'Tankless / Tank Diagnostic';
        range = propertyType === 'commercial' ? '$350 - $850' : '$199 - $450';
        break;
      case 'drain_cleaning':
        multiplierText = 'Main Line Hydro-Jetting';
        range = propertyType === 'commercial' ? '$299 - $650' : '$175 - $380';
        break;
      case 'filtration':
        multiplierText = 'Whole-Home Water Purification';
        range = propertyType === 'commercial' ? '$450 - $1200' : '$250 - $550';
        break;
    }

    if (summaryBase) summaryBase.textContent = `$${baseFee}`;
    if (summaryMultiplier) summaryMultiplier.textContent = multiplierText;
    if (summaryTotal) summaryTotal.textContent = range;
  }

  // Radio button click selection styling & dynamic update
  form.querySelectorAll('.option-card, .option-pill').forEach((element) => {
    element.addEventListener('click', () => {
      const radio = element.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        
        // Remove selected class from siblings
        const parent = element.parentElement;
        parent.querySelectorAll('.option-card, .option-pill').forEach(el => el.classList.remove('selected'));
        element.classList.add('selected');

        updateEstimate();
      }
    });
  });

  // ZIP verification
  function verifyZip() {
    const zip = zipInput.value.trim();
    if (validZips.includes(zip) || zip.startsWith('306')) {
      zipResult.className = 'zip-result success';
      zipResult.innerHTML = '<i data-lucide="check-circle"></i> Priority Service Area Verified: Northeast GA Region';
    } else {
      zipResult.className = 'zip-result success';
      zipResult.innerHTML = '<i data-lucide="info"></i> Service Available via Special Dispatch across Georgia';
    }
    if (window.lucide) window.lucide.createIcons();
  }

  if (btnCheckZip) btnCheckZip.addEventListener('click', verifyZip);
  if (zipInput) zipInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') verifyZip(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bookingModal = document.getElementById('booking-modal');
    if (bookingModal) {
      bookingModal.classList.remove('hidden');
    }
  });

  updateEstimate();
}
