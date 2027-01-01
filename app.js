(function () {
  'use strict';

  // 1. Mobile navigation toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const primaryMenu = document.getElementById('primary-menu');

  if (menuBtn && primaryMenu) {
    const closeMenu = () => {
      primaryMenu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const open = primaryMenu.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    primaryMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryMenu.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // 2. Dynamic "How to Use" Stepper
  const steps = [
    {
      badge: 'Setup',
      title: 'Install Tatkal Pro from the Chrome Web Store',
      description:
        'Click "Add to Chrome" to install Tatkal Pro for free. Open it from the Chrome toolbar popup, or click the Sidebar icon in the top-right header to dock it as a Side Panel.',
      pills: ['Popup Mode (400×600)', 'Side Panel Mode', 'Free on Chrome'],
      tip: 'Tip: Pin Tatkal Pro to your toolbar or choose Default Opening Mode in Settings.',
    },
    {
      badge: 'Profile',
      title: 'Create a Journey Profile',
      description:
        'Go to the Profiles tab and enter your From and To stations using fast offline search (by name, code, or alternate spelling), travel date, preferred train number, class, quota, and optional boarding station.',
      pills: ['Offline Station Search', 'Class & Quota', 'Boarding Override'],
      tip: 'Tip: Save multiple backup train numbers so your route stays ready during peak hours.',
    },
    {
      badge: 'Passengers',
      title: 'Add Passengers or Reuse a Saved Group',
      description:
        'Add travellers with name, age or date of birth, gender, berth, and meal preferences. Group frequent co-travellers into reusable lists (like Family or Friends) for instant selection.',
      pills: ['Master Passenger Library', 'Reusable Groups', 'Berth & Meal Prefs'],
      tip: 'Tip: Journey-specific berth or meal overrides never alter your saved master passenger record.',
    },
    {
      badge: 'Timing',
      title: 'Watch the IST Countdown & Open IRCTC',
      description:
        'Check the live Indian Standard Time (IST) timer on the Home tab and enable reminders before AC (10:00 AM) or Non-AC (11:00 AM) Tatkal opens. Open IRCTC (/nget/ or /eticket/) and log in.',
      pills: ['AC: 10:00 AM IST', 'Non-AC: 11:00 AM IST', 'Legacy + Beta Sites'],
      tip: 'Tip: Optional encrypted login autofill is available in Settings; CAPTCHA and OTP stay manual.',
    },
    {
      badge: 'Booking',
      title: 'Start Autofill & Complete Verification',
      description:
        'Select your profile on the Home tab, optionally tick Auto-click Pay & Book if you want the payment button clicked once after provider selection, and click Start Autofill. Pause, Resume, or Stop anytime.',
      pills: ['Pause / Resume / Stop', 'Optional Auto Pay & Book', 'Manual CAPTCHA / OTP'],
      tip: 'Tip: Always double-check final details and complete payment authorization manually.',
    },
  ];

  const tabs = Array.from(document.querySelectorAll('.step-tab'));
  const progressBar = document.getElementById('stepper-progress-bar');
  const counterEl = document.getElementById('step-counter');
  const badgeEl = document.getElementById('step-badge');
  const titleEl = document.getElementById('step-title');
  const descEl = document.getElementById('step-description');
  const visualEl = document.getElementById('step-visual');
  const prevBtn = document.getElementById('step-prev');
  const nextBtn = document.getElementById('step-next');
  const autoPlayBtn = document.getElementById('step-autoplay');

  let currentStep = 0;
  let autoPlayTimer = null;

  function renderStep(index) {
    currentStep = Math.max(0, Math.min(steps.length - 1, index));
    const step = steps[currentStep];

    tabs.forEach((tab, idx) => {
      const active = idx === currentStep;
      tab.classList.toggle('is-active', active);
      tab.classList.toggle('is-complete', idx < currentStep);
      tab.setAttribute('aria-selected', String(active));
    });

    if (progressBar) {
      const percent = ((currentStep + 1) / steps.length) * 100;
      progressBar.style.setProperty('--step-progress', `${percent}%`);
    }
    if (counterEl) counterEl.textContent = `Step ${currentStep + 1} of ${steps.length}`;
    if (badgeEl) badgeEl.textContent = step.badge;
    if (titleEl) titleEl.textContent = step.title;
    if (descEl) descEl.textContent = step.description;

    if (visualEl) {
      const row = document.createElement('div');
      row.className = 'mini-ui-row';
      step.pills.forEach((label, pillIdx) => {
        const pill = document.createElement('span');
        pill.className = pillIdx === 0 ? 'mini-pill mini-pill-primary' : 'mini-pill';
        pill.textContent = label;
        row.appendChild(pill);
      });

      const tip = document.createElement('p');
      tip.id = 'step-tip';
      tip.className = 'step-tip';
      tip.textContent = step.tip;

      visualEl.replaceChildren(row, tip);
    }

    if (prevBtn) prevBtn.disabled = currentStep === 0;
    if (nextBtn) nextBtn.textContent = currentStep === steps.length - 1 ? 'Start Over ↺' : 'Next →';
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    if (autoPlayBtn) {
      autoPlayBtn.setAttribute('aria-pressed', 'false');
      autoPlayBtn.textContent = 'Auto-play';
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stopAutoPlay();
      const idx = Number.parseInt(tab.getAttribute('data-step') || '0', 10);
      renderStep(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      renderStep(currentStep - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      if (currentStep === steps.length - 1) {
        renderStep(0);
      } else {
        renderStep(currentStep + 1);
      }
    });
  }

  if (autoPlayBtn) {
    autoPlayBtn.addEventListener('click', () => {
      if (autoPlayTimer !== null) {
        stopAutoPlay();
        return;
      }
      autoPlayBtn.setAttribute('aria-pressed', 'true');
      autoPlayBtn.textContent = 'Pause tour';
      autoPlayTimer = window.setInterval(() => {
        renderStep(currentStep === steps.length - 1 ? 0 : currentStep + 1);
      }, 4000);
    });
  }

  renderStep(0);

  // 3. FAQ Expand / Collapse All toggle
  const faqSection = document.getElementById('faqs');
  const faqToggleAll = document.getElementById('faq-toggle-all');

  if (faqSection && faqToggleAll) {
    const items = Array.from(faqSection.querySelectorAll('details'));

    const syncToggleLabel = () => {
      const allOpen = items.length > 0 && items.every((item) => item.open);
      faqToggleAll.setAttribute('aria-expanded', String(allOpen));
      faqToggleAll.textContent = allOpen ? 'Collapse all' : 'Expand all';
    };

    faqToggleAll.addEventListener('click', () => {
      const shouldOpen = faqToggleAll.getAttribute('aria-expanded') !== 'true';
      items.forEach((item) => {
        item.open = shouldOpen;
      });
      syncToggleLabel();
    });

    items.forEach((item) => {
      item.addEventListener('toggle', syncToggleLabel);
    });
  }
})();
