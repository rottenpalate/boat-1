(() => {
  const EXT_KEY = 'floatie_char_bubble';

  const DEFAULT_GEN_QUIPS = [
    'cooking up a reply...',
    'thinking real hard...',
    'typing furiously...',
    'hold on, almost there~',
    'brewing drama...',
    'gathering thoughts...',
  ];

  const DEFAULT_DONE_QUIPS = [
    'done! come read~',
    'reply is ready!',
    'psst, I answered~',
    'all finished!',
    'back with a reply~',
  ];

  const FRAME_SHAPES = {
    circle: {
      label: 'Circle',
      path: 'M 50 4 A 46 46 0 1 1 49.99 4 Z',
    },
    heart: {
      label: 'Heart',
      path: 'M 50 90 C 46 86 10 61 10 34 C 10 18 22 9 35 9 C 43 9 48 14 50 19 C 52 14 57 9 65 9 C 78 9 90 18 90 34 C 90 61 54 86 50 90 Z',
    },
    squircle: {
      label: 'Soft Square',
      path: 'M 50 5 C 82 5 95 18 95 50 C 95 82 82 95 50 95 C 18 95 5 82 5 50 C 5 18 18 5 50 5 Z',
    },
    star: {
      label: 'Star',
      path: 'M 50 5 L 62 35 L 95 38 L 70 59 L 78 92 L 50 74 L 22 92 L 30 59 L 5 38 L 38 35 Z',
    },
    flower: {
      label: 'Blossom',
      path: 'M 50 6 C 61 6 66 15 73 18 C 82 22 92 24 94 35 C 96 45 89 52 89 60 C 89 69 95 77 88 85 C 80 93 70 88 61 91 C 54 94 46 94 39 91 C 30 88 20 93 12 85 C 5 77 11 69 11 60 C 11 52 4 45 6 35 C 8 24 18 22 27 18 C 34 15 39 6 50 6 Z',
    },
    diamond: {
      label: 'Diamond',
      path: 'M 50 4 L 94 50 L 50 96 L 6 50 Z',
    },
  };

  let activeCharId = null;
  let lastLeftChar = null; // { chid, name, avatar, imgUrl }
  let generatingChar = null; // { chid, name, avatar, imgUrl }
  let isGenerating = false;
  let doneUnread = false;

  let quipTimer = null;
  let quipHideTimer = null;
  let currentQuip = '';
  let audioCtx = null;
  let rootEl = null;

  function getCtx() {
    return SillyTavern.getContext();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDefaultConfig() {
    return {
      enabled: true,
      frame: 'heart',
      size: 62,
      chime: 'bell', // bell | musicbox | sparkle | off
      showQuips: true,
      showWhileGenInSameChat: true,
      posX: null,
      posY: null,
      genQuips: DEFAULT_GEN_QUIPS.join('\n'),
      doneQuips: DEFAULT_DONE_QUIPS.join('\n'),
    };
  }

  function getConfig() {
    const ctx = getCtx();
    if (!ctx.extensionSettings[EXT_KEY]) {
      ctx.extensionSettings[EXT_KEY] = getDefaultConfig();
    }
    const cfg = ctx.extensionSettings[EXT_KEY];
    const def = getDefaultConfig();
    for (const k of Object.keys(def)) {
      if (cfg[k] === undefined) cfg[k] = def[k];
    }
    if (!FRAME_SHAPES[cfg.frame]) cfg.frame = 'heart';
    return cfg;
  }

  function saveConfig(cfg) {
    const ctx = getCtx();
    ctx.extensionSettings[EXT_KEY] = cfg;
    ctx.saveSettingsDebounced?.();
  }

  function pickQuip(listStr, fallbackArr) {
    const lines = String(listStr || '')
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const pool = lines.length ? lines : fallbackArr;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getCharSnapshot(chid) {
    if (chid === undefined || chid === null || chid === '') return null;
    const ctx = getCtx();
    const ch = ctx.characters?.[Number(chid)];
    if (!ch) return null;
    return {
      chid: String(chid),
      name: ch.name || 'Character',
      avatar: ch.avatar || '',
      imgUrl: ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '',
    };
  }

  // === Soft Web Audio Chime (Mobile-Safe) ===
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch {
      // Ignore audio errors
    }
  }

  function playChime(styleOverride = null) {
    const style = styleOverride || getConfig().chime;
    if (!style || style === 'off') return;

    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;

      const playTone = (freq, startOffset, duration, type = 'sine', peak = 0.12) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(peak, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      if (style === 'bell') {
        playTone(880, 0, 0.55, 'sine', 0.11);
        playTone(1318.5, 0.11, 0.65, 'sine', 0.1);
      } else if (style === 'musicbox') {
        playTone(659.25, 0, 0.35, 'triangle', 0.09);
        playTone(783.99, 0.1, 0.35, 'triangle', 0.09);
        playTone(1046.5, 0.2, 0.55, 'triangle', 0.1);
      } else if (style === 'sparkle') {
        playTone(1046.5, 0, 0.22, 'sine', 0.08);
        playTone(1318.5, 0.08, 0.22, 'sine', 0.08);
        playTone(1567.98, 0.16, 0.3, 'sine', 0.09);
        playTone(2093.0, 0.24, 0.48, 'sine', 0.08);
      }
    } catch {
      // Ignore audio errors
    }
  }

  // === Determine Which Character Should Float ===
  function getTargetFloatingChar() {
    const cfg = getConfig();
    if (!cfg.enabled) return null;

    // 1. If currently generating:
    if (isGenerating && generatingChar) {
      // If we switched away from the generating char, always show them
      if (String(generatingChar.chid) !== String(activeCharId)) {
        return { char: generatingChar, mode: 'generating' };
      }
      // If we are still in their chat, only show if user enabled waiting-quip mode
      if (cfg.showWhileGenInSameChat) {
        return { char: generatingChar, mode: 'generating' };
      }
      return null;
    }

    // 2. If a background/left char just finished generating:
    if (doneUnread && generatingChar && String(generatingChar.chid) !== String(activeCharId)) {
      return { char: generatingChar, mode: 'done' };
    }

    // 3. Otherwise show the character we left when switching to another chat
    if (lastLeftChar && String(lastLeftChar.chid) !== String(activeCharId)) {
      return { char: lastLeftChar, mode: 'idle' };
    }

    return null;
  }

  function clampPosition(x, y, size) {
    const pad = 10;
    const maxX = Math.max(pad, window.innerWidth - size - pad);
    const maxY = Math.max(pad, window.innerHeight - size - pad);
    return {
      x: Math.min(Math.max(pad, x), maxX),
      y: Math.min(Math.max(pad, y), maxY),
    };
  }

  function applyPosition() {
    if (!rootEl) return;
    const cfg = getConfig();
    const size = Number(cfg.size) || 62;

    const defaultX = window.innerWidth - size - 16;
    const defaultY = Math.round(window.innerHeight * 0.56);

    const rawX = typeof cfg.posX === 'number' ? cfg.posX : defaultX;
    const rawY = typeof cfg.posY === 'number' ? cfg.posY : defaultY;
    const { x, y } = clampPosition(rawX, rawY, size);

    rootEl.style.left = `${x}px`;
    rootEl.style.top = `${y}px`;

    // Flip quip bubble to right side if floatie is near the left edge
    if (x < window.innerWidth * 0.42) {
      rootEl.classList.add('fl-quip-right');
    } else {
      rootEl.classList.remove('fl-quip-right');
    }
  }

  function renderFloatie() {
    if (!rootEl) return;

    const cfg = getConfig();
    const target = getTargetFloatingChar();

    if (!target) {
      rootEl.classList.remove('visible', 'is-gen', 'is-done');
      return;
    }

    const { char, mode } = target;
    const shape = FRAME_SHAPES[cfg.frame] || FRAME_SHAPES.heart;
    const size = Math.max(44, Math.min(96, Number(cfg.size) || 62));

    rootEl.style.setProperty('--fl-size', `${size}px`);
    rootEl.dataset.chid = char.chid;
    rootEl.classList.add('visible');
    rootEl.classList.toggle('is-gen', mode === 'generating');
    rootEl.classList.toggle('is-done', mode === 'done');

    const imgEl = rootEl.querySelector('#fl-svg-img');
    const clipPathEl = rootEl.querySelector('#fl-clip-path');
    const borderPathEl = rootEl.querySelector('#fl-border-path');
    const glowPathEl = rootEl.querySelector('#fl-glow-path');
    const nameEl = rootEl.querySelector('.fl-name-pill');
    const quipEl = rootEl.querySelector('.fl-quip');

    if (imgEl && imgEl.getAttribute('href') !== char.imgUrl) {
      imgEl.setAttribute('href', char.imgUrl);
    }
    if (clipPathEl) clipPathEl.setAttribute('d', shape.path);
    if (borderPathEl) borderPathEl.setAttribute('d', shape.path);
    if (glowPathEl) glowPathEl.setAttribute('d', shape.path);

    if (nameEl) {
      nameEl.textContent = char.name;
    }

    if (quipEl) {
      if (cfg.showQuips && currentQuip && (mode === 'generating' || mode === 'done')) {
        quipEl.textContent = currentQuip;
        quipEl.classList.add('show');
      } else {
        quipEl.classList.remove('show');
      }
    }

    applyPosition();
  }

  function startQuipCycle() {
    clearInterval(quipTimer);
    clearTimeout(quipHideTimer);

    const cfg = getConfig();
    currentQuip = pickQuip(cfg.genQuips, DEFAULT_GEN_QUIPS);
    renderFloatie();

    quipTimer = setInterval(() => {
      if (!isGenerating) {
        clearInterval(quipTimer);
        return;
      }
      currentQuip = pickQuip(getConfig().genQuips, DEFAULT_GEN_QUIPS);
      renderFloatie();
    }, 6500);
  }

  function showDoneQuipAndChime() {
    clearInterval(quipTimer);
    clearTimeout(quipHideTimer);

    const cfg = getConfig();
    currentQuip = pickQuip(cfg.doneQuips, DEFAULT_DONE_QUIPS);
    playChime();
    renderFloatie();

    // Auto-fade the finished quip after 8s (avatar stays if in another chat)
    quipHideTimer = setTimeout(() => {
      currentQuip = '';
      renderFloatie();
    }, 8000);
  }

  async function jumpToFloatingChar() {
    const chid = rootEl?.dataset?.chid;
    if (!chid) return;

    // If tapping the currently active char (while generating in same chat), just dismiss quip
    if (String(chid) === String(activeCharId)) {
      currentQuip = '';
      renderFloatie();
      return;
    }

    doneUnread = false;
    currentQuip = '';

    const ctx = getCtx();
    if (typeof ctx.selectCharacterById === 'function') {
      await ctx.selectCharacterById(String(chid));
    } else {
      const tile = document.querySelector(`.character_select[chid="${chid}"]`);
      if (tile) tile.click();
    }
  }

  // === Draggable Pointer Handling (Touch + Mouse) ===
  function bindDragging() {
    const btn = rootEl.querySelector('#fl-avatar-btn');
    if (!btn) return;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = rootEl.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      btn.setPointerCapture(e.pointerId);
      rootEl.classList.add('dragging');
    });

    btn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
      }
      if (!moved) return;

      const size = Number(getConfig().size) || 62;
      const { x, y } = clampPosition(originLeft + dx, originTop + dy, size);
      rootEl.style.left = `${x}px`;
      rootEl.style.top = `${y}px`;
      if (x < window.innerWidth * 0.42) rootEl.classList.add('fl-quip-right');
      else rootEl.classList.remove('fl-quip-right');
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      rootEl.classList.remove('dragging');
      try {
        btn.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (moved) {
        const rect = rootEl.getBoundingClientRect();
        const cfg = getConfig();
        cfg.posX = Math.round(rect.left);
        cfg.posY = Math.round(rect.top);
        saveConfig(cfg);
      } else {
        jumpToFloatingChar();
      }
    };

    btn.addEventListener('pointerup', finishDrag);
    btn.addEventListener('pointercancel', finishDrag);
  }

  // === Settings Drawer Inside SillyTavern Extensions Panel ===
  function mountExtensionSettings() {
    if (document.getElementById('fl-ext-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;

    const cfg = getConfig();
    const shapeOptions = Object.entries(FRAME_SHAPES)
      .map(([k, v]) => `<option value="${k}" ${cfg.frame === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>`)
      .join('');

    const panel = document.createElement('div');
    panel.id = 'fl-ext-settings';
    panel.className = 'inline-drawer';
    panel.innerHTML = `
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>Floatie (Floating Char Bubble)</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content fl-settings-body">
        <label class="checkbox_label fl-check">
          <input type="checkbox" id="fl-set-enabled" ${cfg.enabled ? 'checked' : ''}>
          <span>Enable Floating Character Bubble</span>
        </label>

        <label class="checkbox_label fl-check">
          <input type="checkbox" id="fl-set-quips" ${cfg.showQuips ? 'checked' : ''}>
          <span>Show Quips while Generating / Finished</span>
        </label>

        <label class="checkbox_label fl-check">
          <input type="checkbox" id="fl-set-samechat" ${cfg.showWhileGenInSameChat ? 'checked' : ''}>
          <span>Show Quip Bubble while Waiting in Current Chat</span>
        </label>

        <div class="fl-set-grid">
          <div class="fl-set-field">
            <label for="fl-set-frame">Frame Shape</label>
            <select id="fl-set-frame" class="text_pole">${shapeOptions}</select>
          </div>
          <div class="fl-set-field">
            <label for="fl-set-chime">Finished Chime</label>
            <select id="fl-set-chime" class="text_pole">
              <option value="bell" ${cfg.chime === 'bell' ? 'selected' : ''}>Soft Bell</option>
              <option value="musicbox" ${cfg.chime === 'musicbox' ? 'selected' : ''}>Music Box</option>
              <option value="sparkle" ${cfg.chime === 'sparkle' ? 'selected' : ''}>Sparkle</option>
              <option value="off" ${cfg.chime === 'off' ? 'selected' : ''}>Off</option>
            </select>
          </div>
        </div>

        <div class="fl-set-field">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label for="fl-set-size">Bubble Size</label>
            <span id="fl-set-size-val">${cfg.size}px</span>
          </div>
          <input type="range" id="fl-set-size" min="48" max="88" step="2" value="${cfg.size}">
        </div>

        <div class="fl-set-field">
          <label for="fl-set-gen-quips">Generating Quips (one per line)</label>
          <textarea id="fl-set-gen-quips" class="text_pole" rows="3">${escapeHtml(cfg.genQuips)}</textarea>
        </div>

        <div class="fl-set-field">
          <label for="fl-set-done-quips">Finished Quips (one per line)</label>
          <textarea id="fl-set-done-quips" class="text_pole" rows="3">${escapeHtml(cfg.doneQuips)}</textarea>
        </div>

        <div style="display:flex;gap:6px;">
          <button type="button" class="menu_button" id="fl-test-chime" style="flex:1;justify-content:center;">
            <i class="fa-solid fa-bell"></i>&nbsp; Test Chime
          </button>
          <button type="button" class="menu_button" id="fl-reset-pos" style="flex:1;justify-content:center;">
            <i class="fa-solid fa-arrows-to-dot"></i>&nbsp; Reset Position
          </button>
        </div>
      </div>
    `;
    host.appendChild(panel);

    const patchCfg = (patch) => {
      const curr = getConfig();
      Object.assign(curr, patch);
      saveConfig(curr);
      renderFloatie();
    };

    document.getElementById('fl-set-enabled')?.addEventListener('change', e => patchCfg({ enabled: e.target.checked }));
    document.getElementById('fl-set-quips')?.addEventListener('change', e => patchCfg({ showQuips: e.target.checked }));
    document.getElementById('fl-set-samechat')?.addEventListener('change', e => patchCfg({ showWhileGenInSameChat: e.target.checked }));
    document.getElementById('fl-set-frame')?.addEventListener('change', e => patchCfg({ frame: e.target.value }));
    document.getElementById('fl-set-chime')?.addEventListener('change', e => patchCfg({ chime: e.target.value }));
    document.getElementById('fl-set-size')?.addEventListener('input', e => {
      const val = parseInt(e.target.value, 10) || 62;
      document.getElementById('fl-set-size-val').textContent = `${val}px`;
      patchCfg({ size: val });
    });
    document.getElementById('fl-set-gen-quips')?.addEventListener('change', e => patchCfg({ genQuips: e.target.value }));
    document.getElementById('fl-set-done-quips')?.addEventListener('change', e => patchCfg({ doneQuips: e.target.value }));

    document.getElementById('fl-test-chime')?.addEventListener('click', () => {
      unlockAudio();
      playChime();
    });

    document.getElementById('fl-reset-pos')?.addEventListener('click', () => {
      patchCfg({ posX: null, posY: null });
    });
  }

  // === Lifecycle Events ===
  function handleChatChanged() {
    const ctx = getCtx();
    const newId = ctx.characterId !== undefined && ctx.characterId !== null ? String(ctx.characterId) : null;

    if (activeCharId !== null && newId !== activeCharId) {
      const prevSnap = getCharSnapshot(activeCharId);
      if (prevSnap) lastLeftChar = prevSnap;
    }

    activeCharId = newId;

    // If we returned to the char that finished generating, clear unread badge
    if (generatingChar && String(generatingChar.chid) === String(activeCharId)) {
      doneUnread = false;
      if (!isGenerating) currentQuip = '';
    }

    renderFloatie();
  }

  function handleGenerationStarted() {
    const ctx = getCtx();
    const chid = ctx.characterId !== undefined && ctx.characterId !== null ? String(ctx.characterId) : null;
    if (chid === null) return;

    generatingChar = getCharSnapshot(chid);
    isGenerating = true;
    doneUnread = false;
    startQuipCycle();
  }

  function handleGenerationEnded() {
    if (!isGenerating) return;
    isGenerating = false;
    doneUnread = true;
    showDoneQuipAndChime();
  }

  function handleGenerationStopped() {
    if (!isGenerating) return;
    isGenerating = false;
    doneUnread = false;
    clearInterval(quipTimer);
    currentQuip = '';
    renderFloatie();
  }

  function mountUI() {
    if (document.getElementById('fl-root')) return;

    rootEl = document.createElement('div');
    rootEl.id = 'fl-root';
    rootEl.innerHTML = `
      <div class="fl-quip" role="status" aria-live="polite"></div>
      <button type="button" id="fl-avatar-btn" title="Tap to jump back · Drag to move">
        <svg class="fl-svg" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <clipPath id="fl-clip">
              <path id="fl-clip-path" d="${FRAME_SHAPES.heart.path}"></path>
            </clipPath>
          </defs>
          <path id="fl-glow-path" class="fl-glow" d="${FRAME_SHAPES.heart.path}"></path>
          <image id="fl-svg-img" href="" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#fl-clip)"></image>
          <path id="fl-border-path" class="fl-border" d="${FRAME_SHAPES.heart.path}"></path>
        </svg>
        <span class="fl-status-dot"></span>
        <span class="fl-name-pill"></span>
      </button>
    `;
    document.body.appendChild(rootEl);

    bindDragging();
    mountExtensionSettings();

    // Unlock Web Audio on first user interaction for mobile browsers
    document.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('resize', applyPosition);

    const ctx = getCtx();
    activeCharId = ctx.characterId !== undefined && ctx.characterId !== null ? String(ctx.characterId) : null;

    const events = ctx.eventTypes || ctx.event_types;
    if (ctx.eventSource && events) {
      if (events.CHAT_CHANGED) ctx.eventSource.on(events.CHAT_CHANGED, handleChatChanged);
      if (events.GENERATION_STARTED) ctx.eventSource.on(events.GENERATION_STARTED, handleGenerationStarted);
      if (events.GENERATION_ENDED) ctx.eventSource.on(events.GENERATION_ENDED, handleGenerationEnded);
      if (events.GENERATION_STOPPED) ctx.eventSource.on(events.GENERATION_STOPPED, handleGenerationStopped);
      if (events.MESSAGE_RECEIVED) {
        ctx.eventSource.on(events.MESSAGE_RECEIVED, () => {
          if (isGenerating) handleGenerationEnded();
        });
      }
    }

    renderFloatie();
  }

  jQuery(() => {
    setTimeout(mountUI, 700);
  });
})();
