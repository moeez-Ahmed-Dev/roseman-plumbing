import * as lucide from 'lucide';
import { initHero3DScene } from './three-scene.js';
import { init3DDiagnosticInspector } from './diagnostic-3d.js';
import { initQuoteCalculator } from './calculator.js';
import { initPitchHUD } from './pitch-hud.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (lucide && lucide.createIcons) {
    lucide.createIcons();
    window.lucide = lucide;
  }

  // Initialize 3D Hero Scene
  initHero3DScene('hero-3d-canvas');

  // Initialize 3D Diagnostic Inspector
  init3DDiagnosticInspector('diagnostic-canvas');

  // Initialize Quote Calculator
  initQuoteCalculator();

  // Initialize Pitch HUD
  initPitchHUD();

  // Interactive Diagnostic Node Selector Triggers
  const diagnosticNodes = document.querySelectorAll('.node-item');
  const detailTitle = document.getElementById('node-title');
  const detailDesc = document.getElementById('node-desc');
  const detailTime = document.getElementById('node-time');
  const detailWarranty = document.getElementById('node-warranty');

  const nodeDetails = {
    'water-heater': {
      title: 'Smart Tankless Water Heater Diagnostic',
      desc: 'Endless hot water retrofits with energy savings up to 40%. Complete inspection of heating elements, gas lines, recirculation pumps, and scale prevention.',
      time: '3 - 5 Hours',
      warranty: '10 Year Parts / 1 Year Labor'
    },
    'hydro-jetting': {
      title: 'Main Line Hydro-Jetting & Video Inspection',
      desc: 'High-pressure 4,000 PSI water jetting clears grease, tree roots, and heavy line blockages. Includes full HD fiber-optic camera line recording.',
      time: '1 - 2 Hours',
      warranty: '100% Flow Guarantee'
    },
    'leak-detection': {
      title: 'Acoustic Slab & Underground Leak Detection',
      desc: 'Non-destructive ultrasonic acoustic sensors and thermal camera mapping pinpoint underground pipe fractures behind concrete slabs and walls.',
      time: '2 - 3 Hours',
      warranty: 'Precision Guarantee'
    },
    'water-filtration': {
      title: 'Whole-Home Water Filtration & Softening',
      desc: 'Multi-stage sediment filters, activated carbon, and UV light sterilization protect your home plumbing fixtures from mineral build-up and impurities.',
      time: '4 - 6 Hours',
      warranty: '5 Year Equipment'
    }
  };

  diagnosticNodes.forEach((node) => {
    node.addEventListener('click', () => {
      diagnosticNodes.forEach((n) => n.classList.remove('active'));
      node.classList.add('active');

      const nodeKey = node.getAttribute('data-node');
      const details = nodeDetails[nodeKey];

      if (details) {
        if (detailTitle) detailTitle.textContent = details.title;
        if (detailDesc) detailDesc.textContent = details.desc;
        if (detailTime) detailTime.textContent = details.time;
        if (detailWarranty) detailWarranty.textContent = details.warranty;
      }

      if (window.highlightDiagnosticNode) {
        window.highlightDiagnosticNode(nodeKey);
      }
    });
  });

  // Booking Modal Logic
  const btnBookNow = document.getElementById('btn-book-now');
  const btnBookNode = document.getElementById('btn-book-node');
  const bookingModal = document.getElementById('booking-modal');
  const closeBookingModal = document.getElementById('close-booking-modal');
  const bookingForm = document.getElementById('booking-form');

  function openBookingModal() {
    if (bookingModal) bookingModal.classList.remove('hidden');
  }

  function closeBookingModalFunc() {
    if (bookingModal) bookingModal.classList.add('hidden');
  }

  if (btnBookNow) btnBookNow.addEventListener('click', openBookingModal);
  if (btnBookNode) btnBookNode.addEventListener('click', openBookingModal);
  if (closeBookingModal) closeBookingModal.addEventListener('click', closeBookingModalFunc);

  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) closeBookingModalFunc();
    });
  }

  // Set default booking date to tomorrow
  const bookingDateInput = document.getElementById('booking-date');
  if (bookingDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    bookingDateInput.value = tomorrow.toISOString().split('T')[0];
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you! Dispatch request confirmed. Roseman Plumbing technician will contact you within 15 minutes.');
      closeBookingModalFunc();
      bookingForm.reset();
    });
  }
});
