(function () {
  'use strict';

  // 0. Clean URL: hide trailing index.html in the address bar (http/https only)
  if (
    (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
    window.location.pathname.endsWith('/index.html')
  ) {
    const cleanPath =
      window.location.pathname.slice(0, -'index.html'.length) +
      window.location.search +
      window.location.hash;
    window.history.replaceState(null, '', cleanPath);
  }

  // 1. Mobile navigation menu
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

  // 2. Sticky header elevation on scroll
  const header = document.getElementById('site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', syncHeader, { passive: true });
    syncHeader();
  }

  // 3. Interactive "How It Works" 5-Step Walkthrough
  const steps = [
    {
      tag: 'Step 01 of 05',
      title: 'Install & Open',
      description:
        'Install Tatkal Pro free from the Chrome Web Store. Open it anytime from your toolbar popup or switch to the docked Chrome Side Panel.',
      note: 'Tip: Pin the extension icon to your toolbar for instant one-click access.',
      image: 'assets/step-1-popup.png',
      alt: 'Tatkal Pro extension popup showing IST timer and profile summary',
    },
    {
      tag: 'Step 02 of 05',
      title: 'Create Profile',
      description:
        'Save your route with offline station search, travel date, preferred train number, travel class, quota, and optional boarding station override.',
      note: 'Tip: Duplicate existing profiles or add backup train numbers for peak hours.',
      image: 'assets/step-2-profile.png',
      alt: 'Tatkal Pro saved journey profile showing Mumbai to Pune Express with encrypted local badge',
    },
    {
      tag: 'Step 03 of 05',
      title: 'Add Passengers',
      description:
        'Build a reusable Passenger Library and group frequent travellers together so you never retype names, ages, genders, or berth preferences.',
      note: 'Tip: Journey-specific overrides never modify your master passenger record.',
      image: 'assets/step-3-passengers.png',
      alt: 'Tatkal Pro Passenger Library and Groups panel inside the Profiles tab',
    },
    {
      tag: 'Step 04 of 05',
      title: 'Timer & Login',
      description:
        'Track live Indian Standard Time (IST) countdowns for AC (10:00 AM) and Non-AC (11:00 AM) Tatkal windows, open IRCTC, and sign in.',
      note: 'Tip: Optional encrypted login autofill is in Settings; CAPTCHA and OTP remain manual.',
      image: 'assets/step-4-timer.png',
      alt: 'Tatkal Pro IST Window Timer displaying live AC and Non-AC countdowns',
    },
    {
      tag: 'Step 05 of 05',
      title: 'Start Autofill',
      description:
        'Select your active profile, optionally tick Auto-click Pay & Book, and click Start Autofill. Pause, Resume, or Stop anytime while keeping verification manual.',
      note: 'Tip: Always double-check final details and authorize payment directly.',
      image: 'assets/step-5-autofill.png',
      alt: 'Tatkal Pro Home screen ready to start autofill with active profile selected',
    },
  ];

  const tabs = Array.from(document.querySelectorAll('.tp-step-tab'));
  const progressBar = document.getElementById('stepper-progress');
  const tagEl = document.getElementById('step-tag');
  const titleEl = document.getElementById('step-title');
  const descEl = document.getElementById('step-desc');
  const noteEl = document.getElementById('step-note');
  const imgEl = document.getElementById('step-img');
  const shotBtn = document.getElementById('step-shot-btn');
  const prevBtn = document.getElementById('step-prev');
  const nextBtn = document.getElementById('step-next');
  const autoPlaySwitch = document.getElementById('step-autoplay');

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
      progressBar.style.setProperty('--step-progress', `${((currentStep + 1) / steps.length) * 100}%`);
    }
    if (tagEl) tagEl.textContent = step.tag;
    if (titleEl) titleEl.textContent = step.title;
    if (descEl) descEl.textContent = step.description;
    if (noteEl) noteEl.textContent = step.note;

    if (imgEl && shotBtn) {
      imgEl.classList.add('is-swapping');
      window.setTimeout(() => {
        imgEl.setAttribute('src', step.image);
        imgEl.setAttribute('alt', step.alt);
        shotBtn.setAttribute('data-lightbox-src', step.image);
        shotBtn.setAttribute('data-lightbox-alt', step.alt);
        imgEl.classList.remove('is-swapping');
      }, 120);
    }

    if (prevBtn) prevBtn.disabled = currentStep === 0;
    if (nextBtn) {
      const label = nextBtn.querySelector('span');
      if (label) {
        label.textContent = currentStep === steps.length - 1 ? 'Restart' : 'Next';
      }
    }
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    if (autoPlaySwitch) {
      autoPlaySwitch.setAttribute('aria-checked', 'false');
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
      renderStep(currentStep === steps.length - 1 ? 0 : currentStep + 1);
    });
  }

  if (autoPlaySwitch) {
    autoPlaySwitch.addEventListener('click', () => {
      if (autoPlayTimer !== null) {
        stopAutoPlay();
        return;
      }
      autoPlaySwitch.setAttribute('aria-checked', 'true');
      autoPlayTimer = window.setInterval(() => {
        renderStep(currentStep === steps.length - 1 ? 0 : currentStep + 1);
      }, 4000);
    });
  }

  // 4. Screenshot Lightbox Dialog
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg && typeof lightbox.showModal === 'function') {
    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        stopAutoPlay();
        const src = trigger.getAttribute('data-lightbox-src') || '';
        const alt = trigger.getAttribute('data-lightbox-alt') || 'Extension screenshot';
        lightboxImg.setAttribute('src', src);
        lightboxImg.setAttribute('alt', alt);
        if (lightboxCaption) lightboxCaption.textContent = alt;
        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // 5. FAQ Expand All / Collapse All
  const faqList = document.getElementById('faq-list');
  const faqToggleAll = document.getElementById('faq-toggle-all');

  if (faqList && faqToggleAll) {
    const items = Array.from(faqList.querySelectorAll('details'));

    const syncLabel = () => {
      const allOpen = items.length > 0 && items.every((el) => el.open);
      faqToggleAll.setAttribute('aria-expanded', String(allOpen));
      faqToggleAll.textContent = allOpen ? 'Collapse All' : 'Expand All';
    };

    faqToggleAll.addEventListener('click', () => {
      const open = faqToggleAll.getAttribute('aria-expanded') !== 'true';
      items.forEach((el) => {
        el.open = open;
      });
      syncLabel();
    });

    items.forEach((el) => el.addEventListener('toggle', syncLabel));
  }

  // 6. Scroll Reveal Animations (respects prefers-reduced-motion)
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  }
  // 7. Copy Support Email button
  const copyEmailBtn = document.getElementById('copy-support-email');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'tatkalpro.help@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied! ' + email;
        window.setTimeout(() => {
          copyEmailBtn.textContent = email + ' • Copy';
        }, 2000);
      } catch {
        window.location.href = 'mailto:' + email;
      }
    });
  }
  // 8. Launch Announcement Popup (shows on page open)
  const launchPopup = document.getElementById('launch-popup');
  const launchClose = document.getElementById('launch-popup-close');

  if (launchPopup && typeof launchPopup.showModal === 'function') {
    const openLaunchPopup = () => {
      if (!launchPopup.open) {
        window.requestAnimationFrame(() => {
          launchPopup.showModal();
        });
      }
    };

    if (document.readyState === 'complete') {
      window.setTimeout(openLaunchPopup, 120);
    } else {
      window.addEventListener('load', () => window.setTimeout(openLaunchPopup, 120), { once: true });
    }

    if (launchClose) {
      launchClose.addEventListener('click', () => launchPopup.close());
    }

    launchPopup.addEventListener('click', (event) => {
      if (event.target === launchPopup) {
        launchPopup.close();
      }
    });
  }
})();
