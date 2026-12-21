/* ==========================================================================
   DECK.JS — Dynamic 13-Slide Navigation, Interactive 3D Controls & Notes
   ========================================================================== */

(function () {
  const slides = window.SLIDES_DATA || [];
  let currentIndex = 0;

  // Support optional ?slide=N query parameter
  const params = new URLSearchParams(window.location.search);
  const requestedSlide = parseInt(params.get('slide') || '1', 10);
  if (!isNaN(requestedSlide) && requestedSlide >= 1 && requestedSlide <= slides.length) {
    currentIndex = requestedSlide - 1;
  }

  // DOM Elements
  const canvas = document.getElementById('canvas-3d');
  const headerTopic = document.getElementById('header-topic');
  const stageContent = document.getElementById('slide-content');

  const modelIdEl = document.getElementById('model-id');
  const modelTitleEl = document.getElementById('model-title');
  const modelHintEl = document.getElementById('model-hint');
  const modelChipsEl = document.getElementById('model-chips');
  const modelCalloutEl = document.getElementById('model-callout');
  const calloutLabelEl = document.getElementById('callout-label');
  const calloutDescEl = document.getElementById('callout-desc');

  const dotsEl = document.getElementById('slide-dots');
  const counterCurrentEl = document.getElementById('counter-current');
  const counterTotalEl = document.getElementById('counter-total');
  const progressFillEl = document.getElementById('progress-fill');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');

  // Header & Modal Controls
  const btnNotes = document.getElementById('btn-notes');
  const btnGrid = document.getElementById('btn-grid');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesCueEl = document.getElementById('notes-cue');
  const notesTextEl = document.getElementById('notes-text');
  const notesClose = document.getElementById('notes-close');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  const overviewClose = document.getElementById('overview-close');

  // 3D Toolbar Controls
  const btnExplode = document.getElementById('btn-explode');
  const btnXray = document.getElementById('btn-xray');
  const btnOrbit = document.getElementById('btn-orbit');
  const btnPause = document.getElementById('btn-pause');
  const btnReset = document.getElementById('btn-reset');
  const btnFocus3D = document.getElementById('btn-focus3d');

  // Timer Controls
  const timerDisplay = document.getElementById('timer-display');
  const timerToggle = document.getElementById('timer-toggle');
  const timerReset = document.getElementById('timer-reset');

  // Interactive State
  let exploded = false;
  let xray = false;
  let paused = false;
  let focus3D = false;
  let selectedComponentId = null;

  // Boot 3D Engine
  const engine = new window.SiliconNoirEngine(canvas, {
    onSelectComponent(compId) {
      handleComponentSelection(compId, true);
    }
  });
  let autoRotate = engine.autoRotate;
  btnOrbit.classList.toggle('active', autoRotate);

  // Build Dynamic Navigation Dots & Overview Grid (never hardcoding slide count)
  function initChrome() {
    counterTotalEl.textContent = String(slides.length).padStart(2, '0');
    dotsEl.innerHTML = '';
    overviewGrid.innerHTML = '';

    slides.forEach((s, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slide-dot';
      dot.title = `${String(s.id).padStart(2, '0')}. ${s.topic}`;
      dot.setAttribute('aria-label', `Go to slide ${s.id}: ${s.topic}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsEl.appendChild(dot);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'overview-card';
      card.innerHTML = `
        <div class="ov-num">${String(s.id).padStart(2, '0')} // ${s.eyebrow}</div>
        <div class="ov-title">${s.title}</div>
        <div class="ov-model">3D: ${s.modelTitle}</div>
      `;
      card.addEventListener('click', () => {
        goToSlide(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  function renderComponentChips(slide) {
    modelChipsEl.innerHTML = '';
    modelCalloutEl.hidden = true;
    selectedComponentId = null;

    if (!slide.components || !slide.components.length) return;

    const modStates = engine.getModuleStates();
    slide.components.forEach((comp, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'model-chip' + (idx % 2 === 1 ? ' violet' : '');
      chip.dataset.id = comp.id;
      chip.textContent = comp.label;

      if (modStates && modStates[comp.id]) {
        chip.classList.add('active');
      }

      chip.addEventListener('click', () => handleComponentSelection(comp.id, false));
      modelChipsEl.appendChild(chip);
    });
  }

  function handleComponentSelection(compId, fromCanvas) {
    const slide = slides[currentIndex];
    if (!slide || !slide.components) return;
    const comp = slide.components.find((c) => c.id === compId);
    if (!comp) return;

    // For Slide 10 (RISC-V toggleable modules)
    const modStatesBefore = engine.getModuleStates();
    if (modStatesBefore) {
      if (!fromCanvas) {
        engine.selectComponent(compId);
      }
      const modStatesAfter = engine.getModuleStates();
      Array.from(modelChipsEl.children).forEach((el) => {
        el.classList.toggle('active', !!modStatesAfter[el.dataset.id]);
      });
      const statusText = modStatesAfter[compId] ? 'Enabled' : 'Removed';
      calloutLabelEl.textContent = `${comp.label} — ${statusText}`;
      calloutDescEl.textContent = comp.desc;
      modelCalloutEl.hidden = false;
      return;
    }

    // Standard highlight / mode selection
    if (selectedComponentId === compId && compId !== 'pulse') {
      selectedComponentId = null;
      engine.selectComponent(null);
      modelCalloutEl.hidden = true;
    } else {
      selectedComponentId = compId;
      if (!fromCanvas) {
        engine.selectComponent(compId);
      }
      calloutLabelEl.textContent = comp.label;
      calloutDescEl.textContent = comp.desc;
      modelCalloutEl.hidden = false;
    }

    Array.from(modelChipsEl.children).forEach((el) => {
      el.classList.toggle('active', el.dataset.id === selectedComponentId);
    });
  }

  function renderSlide(index) {
    const s = slides[index];
    if (!s) return;

    const isCover = s.layout === 'cover';
    const isWide = s.layout === 'wide';
    document.body.classList.toggle('layout-cover', isCover);
    document.body.classList.toggle('wide-3d', isWide);

    headerTopic.textContent = `${String(s.id).padStart(2, '0')} — ${s.topic}`;

    let html = `
      <div class="slide-eyebrow">
        <span class="eyebrow-num">${String(s.id).padStart(2, '0')}</span>
        <span class="eyebrow-rule"></span>
        <span>${s.eyebrow}</span>
      </div>
      <h1 class="slide-title">${s.title}</h1>
      <p class="slide-intro">${s.intro}</p>
    `;

    if (isCover) {
      html += `
        <div class="divider-line"></div>
        <div class="cover-meta">
          <span>${s.meta}</span>
        </div>
        <div class="cover-actions">
          <button class="primary-cta" id="btn-start-deck" type="button">
            Start Presentation &rarr;
          </button>
          <span class="cover-shortcut-hint">${slides.length} Interactive 3D Slides • Arrow Keys to Navigate</span>
        </div>
      `;
    } else {
      html += `<div class="divider-line"></div>`;

      if (s.bullets && s.bullets.length) {
        html += `<ul class="bullet-list">`;
        s.bullets.forEach((b, i) => {
          html += `
            <li class="bullet-item ${i % 2 === 1 ? 'violet' : ''}">
              <span class="bullet-marker" aria-hidden="true"></span>
              <span><strong class="bullet-lead">${b.lead}</strong> ${b.text}</span>
            </li>
          `;
        });
        html += `</ul>`;
      }

      if (s.example) {
        html += `
          <div class="example-block">
            <span class="example-tag">Example</span>
            <span class="example-text">${s.example}</span>
          </div>
        `;
      }

      if (s.takeaway) {
        html += `
          <div class="takeaway-line">
            <span class="takeaway-tag">Key Takeaway //</span>
            <span>${s.takeaway}</span>
          </div>
        `;
      }

      if (s.closing) {
        html += `
          <div class="thank-you-banner">
            <span class="thank-you-text">${s.closing}</span>
            <span class="thank-you-sub">${s.closingSub || ''}</span>
          </div>
        `;
      }
    }

    // Re-trigger smooth reveal animation
    stageContent.style.animation = 'none';
    stageContent.innerHTML = html;
    void stageContent.offsetWidth;
    stageContent.style.animation = '';

    const startBtn = document.getElementById('btn-start-deck');
    if (startBtn) {
      startBtn.addEventListener('click', () => goToSlide(1));
    }

    // Load 3D Scene & Reset Per-Slide Explode State
    exploded = false;
    btnExplode.classList.remove('active-violet');
    btnExplode.innerHTML = 'Explode <kbd>E</kbd>';

    engine.loadScene(s.scene, isWide);

    // Update 3D Panel Metadata & Interactive Component Chips
    modelIdEl.textContent = s.modelId;
    modelTitleEl.textContent = s.modelTitle;
    modelHintEl.textContent = s.modelHint;
    renderComponentChips(s);

    // Update Speaker Notes (Structured Roman Urdu: Concept + Speaking Script)
    notesCueEl.textContent = s.demoCue || '';
    if (s.notesConcept || s.notesSpeak) {
      notesTextEl.innerHTML = `
        <div class="notes-block">
          <div class="notes-sublabel">Kaise Work Karta Hai (Samajhne Ke Liye)</div>
          <p class="notes-para">${s.notesConcept || ''}</p>
        </div>
        <div class="notes-block">
          <div class="notes-sublabel speak">Presentation Mein Kya Bolna Hai</div>
          <p class="notes-para">${s.notesSpeak || ''}</p>
        </div>
      `;
    } else {
      notesTextEl.textContent = s.notes || '';
    }

    // Update Counter, Progress Bar, Dots & Overview Highlight
    counterCurrentEl.textContent = String(s.id).padStart(2, '0');
    progressFillEl.style.width = `${((index + 1) / slides.length) * 100}%`;
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === slides.length - 1;

    Array.from(dotsEl.children).forEach((d, i) => d.classList.toggle('active', i === index));
    Array.from(overviewGrid.children).forEach((c, i) => c.classList.toggle('current', i === index));
  }

  function goToSlide(index) {
    if (index < 0 || index >= slides.length) return;
    currentIndex = index;
    renderSlide(currentIndex);
  }

  // Interactive 3D Controls
  function toggleExplode() {
    exploded = !exploded;
    engine.setExplode(exploded);
    btnExplode.classList.toggle('active-violet', exploded);
    btnExplode.innerHTML = exploded ? 'Assemble <kbd>E</kbd>' : 'Explode <kbd>E</kbd>';
  }

  function toggleXRay() {
    xray = !xray;
    engine.setXRay(xray);
    btnXray.classList.toggle('active', xray);
  }

  function toggleAutoRotate() {
    autoRotate = !autoRotate;
    engine.setAutoRotate(autoRotate);
    btnOrbit.classList.toggle('active', autoRotate);
  }

  function togglePause() {
    paused = !paused;
    engine.setPaused(paused);
    btnPause.classList.toggle('active-violet', paused);
    btnPause.innerHTML = paused ? 'Resume <kbd>Space</kbd>' : 'Pause <kbd>Space</kbd>';
  }

  function toggleFocus3D(forceState) {
    focus3D = forceState !== undefined ? forceState : !focus3D;
    document.body.classList.toggle('focus-3d', focus3D);
    engine.setFocusMode(focus3D);
    btnFocus3D.classList.toggle('active', focus3D);
    btnFocus3D.innerHTML = focus3D ? 'Show Slide <kbd>H</kbd>' : '3D Focus <kbd>H</kbd>';
  }

  function toggleNotes(forceState) {
    const open = forceState !== undefined ? forceState : !notesDrawer.classList.contains('open');
    notesDrawer.classList.toggle('open', open);
    notesDrawer.setAttribute('aria-hidden', String(!open));
    btnNotes.classList.toggle('active', open);
  }

  function toggleOverview(forceState) {
    const open = forceState !== undefined ? forceState : !overviewModal.classList.contains('open');
    overviewModal.classList.toggle('open', open);
    overviewModal.setAttribute('aria-hidden', String(!open));
    btnGrid.classList.toggle('active', open);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    btnFullscreen.classList.toggle('active', !!document.fullscreenElement);
  });

  // Presentation Timer
  let timerSec = 0;
  let timerId = null;
  function updateTimer() {
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
  }
  timerToggle.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      timerToggle.textContent = 'Start';
    } else {
      timerId = setInterval(() => {
        timerSec++;
        updateTimer();
      }, 1000);
      timerToggle.textContent = 'Pause';
    }
  });
  timerReset.addEventListener('click', () => {
    timerSec = 0;
    updateTimer();
  });

  // Wire UI Buttons
  btnPrev.addEventListener('click', () => goToSlide(currentIndex - 1));
  btnNext.addEventListener('click', () => goToSlide(currentIndex + 1));
  btnExplode.addEventListener('click', toggleExplode);
  btnXray.addEventListener('click', toggleXRay);
  btnOrbit.addEventListener('click', toggleAutoRotate);
  btnPause.addEventListener('click', togglePause);
  btnReset.addEventListener('click', () => engine.resetCamera());
  btnFocus3D.addEventListener('click', () => toggleFocus3D());
  btnNotes.addEventListener('click', () => toggleNotes());
  notesClose.addEventListener('click', () => toggleNotes(false));
  btnGrid.addEventListener('click', () => toggleOverview());
  overviewClose.addEventListener('click', () => toggleOverview(false));
  btnFullscreen.addEventListener('click', toggleFullscreen);

  // Required Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault();
        goToSlide(currentIndex + 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        goToSlide(currentIndex - 1);
        break;
      case ' ':
        e.preventDefault();
        togglePause();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      case 'g':
      case 'G':
        e.preventDefault();
        toggleOverview();
        break;
      case 'n':
      case 'N':
        e.preventDefault();
        toggleNotes();
        break;
      case 'e':
      case 'E':
        e.preventDefault();
        toggleExplode();
        break;
      case 'x':
      case 'X':
        e.preventDefault();
        toggleXRay();
        break;
      case 'r':
      case 'R':
        e.preventDefault();
        engine.resetCamera();
        break;
      case 'h':
      case 'H':
        e.preventDefault();
        toggleFocus3D();
        break;
      case 'Escape':
        toggleOverview(false);
        toggleNotes(false);
        if (focus3D) toggleFocus3D(false);
        break;
      default:
        break;
    }
  });

  // Touch Swipe Left / Right on Slide Content (Mobile-Friendly Navigation)
  const slideStageEl = document.getElementById('slide-stage');
  let touchStartX = 0;
  let touchStartY = 0;
  if (slideStageEl) {
    slideStageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );
    slideStageEl.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToSlide(currentIndex + 1);
          else goToSlide(currentIndex - 1);
        }
      },
      { passive: true }
    );
  }

  // Initialize Presentation
  initChrome();
  renderSlide(currentIndex);
})();
