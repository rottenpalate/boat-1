(() => {
  const EXT_KEY = 'floatie_char_bubble';

  const QUIP_PACKS = {
    auto: { label: 'Auto (Character-Aware)' },
    playful: {
      label: 'Playful / Cocky',
      keywords: /\b(cocky|smug|playful|teas|grin|smirk|arrogant|bold|reckless|cheeky|confident|jok|sarcas|witty|rogue|trickster|hound|lancer)\b/i,
      gen: [
        'hold on, cooking up something good~',
        'patience, yeah? greatness takes a sec.',
        'already got a comeback, hang tight~',
        'don’t miss me too much while I type.',
        'give me a second, this’ll be worth it.',
      ],
      done: [
        'done! come see what I wrote~',
        'ready whenever you are, slowpoke.',
        'alright, I’m back. your turn~',
        'boom. reply’s waiting for you!',
      ],
    },
    grumpy: {
      label: 'Grumpy / Tsundere',
      keywords: /\b(grump|tsundere|irritable|blunt|short-tempered|annoyed|scowl|gruff|stubborn|cynic|hostile|harsh|brash|reluctant|hot-headed)\b/i,
      gen: [
        'tch, hold on. I’m thinking.',
        'don’t rush me, I’m almost done.',
        'yeah, yeah, give me a second...',
        'not like I’m trying hard on this or anything.',
        'wait a sec, alright?',
      ],
      done: [
        'there. happy now? come read it.',
        'I’m done. don’t keep me waiting.',
        'reply’s ready. hurry back.',
        'finished. you better actually read it.',
      ],
    },
    stoic: {
      label: 'Cold / Stoic',
      keywords: /\b(stoic|cold|aloof|calm|quiet|reserved|composed|serious|calculated|analytical|detached|emotionless|stern|disciplined|guarded)\b/i,
      gen: [
        'composing a response...',
        'one moment.',
        'considering my words...',
        'almost finished.',
        'stand by.',
      ],
      done: [
        'my reply is ready.',
        'finished. return when ready.',
        'I have responded.',
        'waiting for you back in chat.',
      ],
    },
    sweet: {
      label: 'Sweet / Gentle',
      keywords: /\b(sweet|gentle|kind|warm|caring|soft|affectionate|devoted|loyal|protective|tender|cheerful|wholesome|supportive|golden retriever)\b/i,
      gen: [
        'writing something nice for you~',
        'just a tiny moment, almost done!',
        'thinking carefully about what to say~',
        'can’t wait to reply to you!',
        'putting my thoughts together~',
      ],
      done: [
        'all done! come back when you can~',
        'I replied! missed you already~',
        'ready for you! hope you like it~',
        'finished! waiting right here~',
      ],
    },
    flirty: {
      label: 'Flirty / Charming',
      keywords: /\b(flirt|seduc|charming|sultry|alluring|possessive|obsessive|devilish|teasing|romantic|sensual|charismatic|smooth|suave)\b/i,
      gen: [
        'cheating on me with another chat? hm~',
        'hold on, darling. almost done~',
        'thinking of how to keep your attention...',
        'don’t wander too far, I’m almost ready~',
        'just a second, sweetheart...',
      ],
      done: [
        'come back to me, my reply’s ready~',
        'finished, darling. your move~',
        'all yours. come read it~',
        'kept you waiting? come see~',
      ],
    },
    chaotic: {
      label: 'Chaotic / Gremlin',
      keywords: /\b(chaotic|gremlin|unhinged|crazy|wild|energetic|hyper|mischief|mischievous|eccentric|goofy|absurd|manic|loud)\b/i,
      gen: [
        'typing at 400 WPM rn...',
        'braincells colliding, please hold...',
        'brewing absolute nonsense...',
        'wait wait wait I have an idea!!',
        'cooking (the kitchen is on fire)...',
      ],
      done: [
        'DONE!! get back here!!',
        'it is finished. behold.',
        'psst!! reply dropped!!',
        'boom! come read before I forget!!',
      ],
    },
    regal: {
      label: 'Dramatic / Regal',
      keywords: /\b(royal|regal|noble|king|queen|prince|princess|lord|lady|emperor|ancient|god|deity|demon|vampire|proud|eloquent|dramatic)\b/i,
      gen: [
        'crafting a worthy reply...',
        'patience. words of weight take time.',
        'composing my decree...',
        'a moment longer...',
        'deliberating...',
      ],
      done: [
        'my words await your return.',
        'it is written. come read.',
        'the reply is prepared.',
        'you may return now.',
      ],
    },
    shy: {
      label: 'Shy / Nervous',
      keywords: /\b(shy|timid|nervous|anxious|bashful|awkward|hesitant|meek|flustered|introvert|soft-spoken|embarrassed)\b/i,
      gen: [
        'u-um, just a second...',
        'rewriting this three times, hold on...',
        'trying to say this right...',
        'almost done, sorry for the wait...',
        'thinking... please wait...',
      ],
      done: [
        'i-it’s ready, whenever you want...',
        'done! sorry if it took a bit...',
        'um, I replied...',
        'all finished... no rush though!',
      ],
    },
    minimal: {
      label: 'Minimal / Clean',
      gen: ['typing...', 'generating...', 'thinking...', 'almost ready...'],
      done: ['reply ready', 'finished', 'done'],
    },
    custom: { label: 'Custom (My Own Quips)' },
  };

  const FRAME_SHAPES = {
    heart: {
      label: 'Heart',
      path: 'M 50 90 C 46 86 10 61 10 34 C 10 18 22 9 35 9 C 43 9 48 14 50 19 C 52 14 57 9 65 9 C 78 9 90 18 90 34 C 90 61 54 86 50 90 Z',
    },
    circle: {
      label: 'Circle',
      path: 'M 50 4 A 46 46 0 1 1 49.99 4 Z',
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
  let generatingChar = null; // { chid, name, avatar, imgUrl, vibe }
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
      chime: 'bell', // bell | chime | pop | retro | harp | off
      showQuips: true,
      quipPack: 'auto',
      posX: null,
      posY: null,
      customGenQuips: 'cooking up a reply...\nthinking real hard...\nalmost done~',
      customDoneQuips: 'done! come read~\nreply is ready!\nback with a reply~',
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
    if (!QUIP_PACKS[cfg.quipPack]) cfg.quipPack = 'auto';
    return cfg;
  }

  function saveConfig(cfg) {
    const ctx = getCtx();
    ctx.extensionSettings[EXT_KEY] = cfg;
    ctx.saveSettingsDebounced?.();
  }

  // === Lightweight Local Personality Detector (Zero API Cost) ===
  function detectCharVibe(ch) {
    if (!ch) return 'playful';
    const blob = [
      ch.personality,
      ch.description,
      ch.data?.personality,
      ch.data?.description,
      Array.isArray(ch.tags) ? ch.tags.join(' ') : '',
      Array.isArray(ch.data?.tags) ? ch.data.tags.join(' ') : '',
    ]
      .filter(Boolean)
      .join(' ')
      .slice(0, 2500);

    if (!blob.trim()) return 'playful';

    const order = ['flirty', 'grumpy', 'chaotic', 'shy', 'regal', 'stoic', 'sweet', 'playful'];
    let bestKey = 'playful';
    let bestScore = 0;

    for (const key of order) {
      const rx = QUIP_PACKS[key]?.keywords;
      if (!rx) continue;
      const globalRx = new RegExp(rx.source, 'gi');
      const matches = blob.match(globalRx);
      const score = matches ? matches.length : 0;
      if (score > bestScore) {
        bestScore = score;
        bestKey = key;
      }
    }
    return bestKey;
  }

  function getCharSnapshot(chid) {
    if (chid === undefined || chid === null || chid === '') return null;
    const ctx = getCtx();
    const idx = Number(chid);
    const ch = ctx.characters?.[idx];
    if (!ch) return null;
    return {
      chid: idx,
      name: ch.name || 'Character',
      avatar: ch.avatar || '',
      imgUrl: ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '',
      vibe: detectCharVibe(ch),
    };
  }

  function pickQuipForChar(charSnap, kind) {
    const cfg = getConfig();
    let pool = [];

    if (cfg.quipPack === 'custom') {
      const raw = kind === 'done' ? cfg.customDoneQuips : cfg.customGenQuips;
      pool = String(raw || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
    } else {
      const packKey = cfg.quipPack === 'auto' ? (charSnap?.vibe || 'playful') : cfg.quipPack;
      const pack = QUIP_PACKS[packKey] || QUIP_PACKS.playful;
      pool = kind === 'done' ? pack.done : pack.gen;
    }

    if (!pool.length) {
      pool = kind === 'done' ? QUIP_PACKS.minimal.done : QUIP_PACKS.minimal.gen;
    }

    const line = pool[Math.floor(Math.random() * pool.length)];
    return line.replace(/\{name\}/gi, charSnap?.name || 'Character');
  }

  // === Distinct, Mobile-Audible Web Audio Chimes ===
  function ensureAudioReady() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function unlockAudioGesture() {
    const ac = ensureAudioReady();
    if (!ac) return;
    try {
      // Play a 1-sample silent buffer to unlock audio on Android/iOS browsers
      const buf = ac.createBuffer(1, 1, 22050);
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(ac.destination);
      src.start(0);
    } catch {
      // Ignore
    }
  }

  async function playChime(styleOverride = null) {
    const style = styleOverride || getConfig().chime;
    if (!style || style === 'off') return;

    const ac = ensureAudioReady();
    if (!ac) return;

    try {
      if (ac.state === 'suspended') {
        await ac.resume();
      }
      const now = ac.currentTime + 0.02;

      const note = (freq, start, dur, type = 'sine', vol = 0.28, slideTo = null) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(slideTo, now + start + dur);
        }
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.linearRampToValueAtTime(vol, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.03);
      };

      if (style === 'bell') {
        // Classic bright two-tone ding-dong
        note(1046.5, 0, 0.45, 'sine', 0.3);
        note(2093.0, 0, 0.25, 'sine', 0.12);
        note(783.99, 0.22, 0.65, 'sine', 0.32);
      } else if (style === 'chime') {
        // Shimmering ascending wind chime
        note(587.33, 0, 0.35, 'triangle', 0.26);
        note(739.99, 0.09, 0.35, 'triangle', 0.26);
        note(880.0, 0.18, 0.4, 'triangle', 0.28);
        note(1174.66, 0.27, 0.6, 'sine', 0.3);
      } else if (style === 'pop') {
        // Cute bubble pop + happy blip
        note(340, 0, 0.11, 'sine', 0.32, 760);
        note(680, 0.13, 0.14, 'sine', 0.3, 1180);
      } else if (style === 'retro') {
        // Crisp 8-bit coin double chirp
        note(987.77, 0, 0.09, 'square', 0.16);
        note(1318.51, 0.09, 0.32, 'square', 0.18);
      } else if (style === 'harp') {
        // Warm cascading harp pluck
        note(523.25, 0, 0.55, 'triangle', 0.28);
        note(659.25, 0.07, 0.55, 'triangle', 0.26);
        note(783.99, 0.14, 0.55, 'triangle', 0.26);
        note(1046.5, 0.21, 0.7, 'sine', 0.3);
      }
    } catch {
      // Ignore audio errors
    }
  }

  // === Strict Visibility Rule: Only When You Switched Away From a Generating/Finished Char ===
  function getTargetFloatingChar() {
    const cfg = getConfig();
    if (!cfg.enabled) return null;
    if (!generatingChar) return null;

    // Never show if we are currently inside that same character's chat
    if (activeCharId !== null && String(generatingChar.chid) === String(activeCharId)) {
      return null;
    }

    if (isGenerating) {
      return { char: generatingChar, mode: 'generating' };
    }

    if (doneUnread) {
      return { char: generatingChar, mode: 'done' };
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
    const defaultY = Math.round(window.innerHeight * 0.45);

    const rawX = typeof cfg.posX === 'number' ? cfg.posX : defaultX;
    const rawY = typeof cfg.posY === 'number' ? cfg.posY : defaultY;
    const { x, y } = clampPosition(rawX, rawY, size);

    rootEl.style.left = `${x}px`;
    rootEl.style.top = `${y}px`;

    if (x < window.innerWidth * 0.45) {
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
    const size = Math.max(46, Math.min(92, Number(cfg.size) || 62));

    rootEl.style.setProperty('--fl-size', `${size}px`);
    rootEl.dataset.chid = String(char.chid);
    rootEl.dataset.name = char.name;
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

    if (nameEl) nameEl.textContent = char.name;

    if (quipEl) {
      if (cfg.showQuips && currentQuip) {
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

    currentQuip = pickQuipForChar(generatingChar, 'gen');
    renderFloatie();

    quipTimer = setInterval(() => {
      if (!isGenerating) {
        clearInterval(quipTimer);
        return;
      }
      currentQuip = pickQuipForChar(generatingChar, 'gen');
      renderFloatie();
    }, 6500);
  }

  function showDoneQuipAndChime() {
    clearInterval(quipTimer);
    clearTimeout(quipHideTimer);

    currentQuip = pickQuipForChar(generatingChar, 'done');

    // Only play chime if we actually switched away from the generating character
    const switchedAway =
      generatingChar &&
      (activeCharId === null || String(generatingChar.chid) !== String(activeCharId));

    if (switchedAway) {
      playChime();
    }

    renderFloatie();

    quipHideTimer = setTimeout(() => {
      currentQuip = '';
      renderFloatie();
    }, 10000);
  }

  async function jumpToFloatingChar() {
    const rawChid = rootEl?.dataset?.chid;
    const charName = rootEl?.dataset?.name || '';
    if (rawChid === undefined || rawChid === '') return;

    const chidNum = Number(rawChid);
    if (activeCharId !== null && String(chidNum) === String(activeCharId)) return;

    doneUnread = false;
    currentQuip = '';

    const ctx = getCtx();
    try {
      if (typeof ctx.selectCharacterById === 'function') {
        await ctx.selectCharacterById(chidNum);
        return;
      }
    } catch (err) {
      console.warn('[Floatie] selectCharacterById failed, trying fallback:', err);
    }

    const tile = document.querySelector(`.character_select[chid="${chidNum}"]`);
    if (tile) {
      tile.click();
      return;
    }

    if (charName && typeof ctx.executeSlashCommandsWithOptions === 'function') {
      await ctx.executeSlashCommandsWithOptions(`/go ${charName}`, { handleParserErrors: false });
    }
  }

  // === Draggable Pointer Handling (Touch + Mouse, 12px Tap Tolerance) ===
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
      unlockAudioGesture();
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = rootEl.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      rootEl.classList.add('dragging');
    });

    btn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 12) {
        moved = true;
      }
      if (!moved) return;

      const size = Number(getConfig().size) || 62;
      const { x, y } = clampPosition(originLeft + dx, originTop + dy, size);
      rootEl.style.left = `${x}px`;
      rootEl.style.top = `${y}px`;
      if (x < window.innerWidth * 0.45) rootEl.classList.add('fl-quip-right');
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

    const quipOptions = Object.entries(QUIP_PACKS)
      .map(([k, v]) => `<option value="${k}" ${cfg.quipPack === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>`)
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
          <span>Enable Floating Bubble (when switching chats mid-gen)</span>
        </label>

        <label class="checkbox_label fl-check">
          <input type="checkbox" id="fl-set-quips" ${cfg.showQuips ? 'checked' : ''}>
          <span>Show Quips while Generating / Finished</span>
        </label>

        <div class="fl-set-grid">
          <div class="fl-set-field">
            <label for="fl-set-frame">Frame Shape</label>
            <select id="fl-set-frame" class="text_pole">${shapeOptions}</select>
          </div>
          <div class="fl-set-field">
            <label for="fl-set-chime">Finished Chime</label>
            <select id="fl-set-chime" class="text_pole">
              <option value="bell" ${cfg.chime === 'bell' ? 'selected' : ''}>Classic Bell</option>
              <option value="chime" ${cfg.chime === 'chime' ? 'selected' : ''}>Wind Chime</option>
              <option value="pop" ${cfg.chime === 'pop' ? 'selected' : ''}>Bubble Pop</option>
              <option value="retro" ${cfg.chime === 'retro' ? 'selected' : ''}>Retro Coin</option>
              <option value="harp" ${cfg.chime === 'harp' ? 'selected' : ''}>Soft Harp</option>
              <option value="off" ${cfg.chime === 'off' ? 'selected' : ''}>Off</option>
            </select>
          </div>
        </div>

        <div class="fl-set-field">
          <label for="fl-set-quip-pack">Quip Style</label>
          <select id="fl-set-quip-pack" class="text_pole">${quipOptions}</select>
        </div>

        <div id="fl-custom-quips-wrap" style="display:${cfg.quipPack === 'custom' ? 'flex' : 'none'};flex-direction:column;gap:8px;">
          <div class="fl-set-field">
            <label for="fl-set-gen-quips">Custom Generating Quips (one per line)</label>
            <textarea id="fl-set-gen-quips" class="text_pole" rows="3">${escapeHtml(cfg.customGenQuips)}</textarea>
          </div>
          <div class="fl-set-field">
            <label for="fl-set-done-quips">Custom Finished Quips (one per line)</label>
            <textarea id="fl-set-done-quips" class="text_pole" rows="3">${escapeHtml(cfg.customDoneQuips)}</textarea>
          </div>
        </div>

        <div class="fl-set-field">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label for="fl-set-size">Bubble Size</label>
            <span id="fl-set-size-val">${cfg.size}px</span>
          </div>
          <input type="range" id="fl-set-size" min="48" max="88" step="2" value="${cfg.size}">
        </div>

        <div style="display:flex;gap:6px;">
          <button type="button" class="menu_button" id="fl-test-chime" style="flex:1;justify-content:center;">
            <i class="fa-solid fa-bell"></i>&nbsp; Test Chime
          </button>
          <button type="button" class="menu_button" id="fl-reset-pos" style="flex:1;justify-content:center;">
            <i class="fa-solid fa-arrows-to-dot"></i>&nbsp; Reset Pos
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
    document.getElementById('fl-set-frame')?.addEventListener('change', e => patchCfg({ frame: e.target.value }));
    document.getElementById('fl-set-chime')?.addEventListener('change', (e) => {
      patchCfg({ chime: e.target.value });
      unlockAudioGesture();
      playChime(e.target.value);
    });
    document.getElementById('fl-set-quip-pack')?.addEventListener('change', (e) => {
      const val = e.target.value;
      const customWrap = document.getElementById('fl-custom-quips-wrap');
      if (customWrap) customWrap.style.display = val === 'custom' ? 'flex' : 'none';
      patchCfg({ quipPack: val });
    });
    document.getElementById('fl-set-size')?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) || 62;
      document.getElementById('fl-set-size-val').textContent = `${val}px`;
      patchCfg({ size: val });
    });
    document.getElementById('fl-set-gen-quips')?.addEventListener('change', e => patchCfg({ customGenQuips: e.target.value }));
    document.getElementById('fl-set-done-quips')?.addEventListener('change', e => patchCfg({ customDoneQuips: e.target.value }));

    document.getElementById('fl-test-chime')?.addEventListener('click', () => {
      unlockAudioGesture();
      playChime();
    });

    document.getElementById('fl-reset-pos')?.addEventListener('click', () => {
      patchCfg({ posX: null, posY: null });
    });
  }

  // === Lifecycle Events ===
  function handleChatChanged() {
    const ctx = getCtx();
    activeCharId = ctx.characterId !== undefined && ctx.characterId !== null ? String(ctx.characterId) : null;

    // Returned to the generating/finished character: clear unread state and hide bubble
    if (generatingChar && activeCharId !== null && String(generatingChar.chid) === activeCharId) {
      doneUnread = false;
      if (!isGenerating) {
        currentQuip = '';
        generatingChar = null;
      }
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

    const switchedAway =
      generatingChar &&
      (activeCharId === null || String(generatingChar.chid) !== String(activeCharId));

    if (switchedAway) {
      doneUnread = true;
      showDoneQuipAndChime();
    } else {
      // Finished while still in the same chat: no bubble needed
      clearInterval(quipTimer);
      doneUnread = false;
      currentQuip = '';
      generatingChar = null;
      renderFloatie();
    }
  }

  function handleGenerationStopped() {
    if (!isGenerating) return;
    isGenerating = false;
    doneUnread = false;
    clearInterval(quipTimer);
    currentQuip = '';
    generatingChar = null;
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

    // Keep unlocking audio on user taps until running (crucial for mobile Chrome)
    const onUserGesture = () => {
      unlockAudioGesture();
      if (audioCtx && audioCtx.state === 'running') {
        document.removeEventListener('pointerdown', onUserGesture);
        document.removeEventListener('keydown', onUserGesture);
      }
    };
    document.addEventListener('pointerdown', onUserGesture, { passive: true });
    document.addEventListener('keydown', onUserGesture, { passive: true });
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
