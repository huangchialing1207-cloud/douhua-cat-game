// 豆花貓彩色電子雞 • Complete Game Engine (100% 免費純陪伴時間與經驗值兌換制)
(function () {
  'use strict';

  const SAVE_KEY = 'douhua_tamagotchi_xp_v2';
  const CANVAS_SIZE = 160;
  const SPRITE_SCALE = 2; // 40x40 * 2 = 80x80 on 160x160 LCD

  // ======== GAME DATA CATALOGS (ALL UNLOCKED BY PLAYTIME & XP, ZERO PAID MECHANICS!) ========
  const GROOMING_TOOLS = [
    {
      id: 'comb_basic',
      name: '基本塑膠梳',
      reqXp: 0,
      clean: 15,
      mood: 8,
      affection: 2,
      desc: '日常順毛基礎款，乾淨清爽。',
      msg: '梳順毛毛囉～'
    },
    {
      id: 'comb_shell',
      name: '貝殼除毛梳',
      reqXp: 30,
      clean: 38,
      mood: 16,
      affection: 4,
      desc: '深層帶走廢毛，清潔效果超強！',
      msg: '梳下一大團浮毛，超乾淨！'
    },
    {
      id: 'comb_wood',
      name: '五爪按摩木棒',
      hot: '影片同款',
      reqXp: 50,
      clean: 26,
      mood: 42,
      affection: 8,
      desc: '還原影片裡的木頭五爪梳！按摩背背滿足值爆表！',
      msg: '呼嚕嚕～五爪木棒按背背太舒服啦！'
    },
    {
      id: 'comb_steam',
      name: '蓬蓬蒸氣美毛梳',
      reqXp: 120,
      clean: 50,
      mood: 32,
      affection: 6,
      desc: '溫柔微霧 SPA，梳完毛毛蓬鬆發亮！',
      msg: '蒸氣 SPA！豆花變身蓬鬆小仙女！'
    }
  ];

  const FOODS = [
    { id: 'food_kibble', name: '香香貓乾乾', reqXp: 0, hunger: 22, mood: 6, affection: 1, desc: '隨時都能吃的日常乾乾' },
    { id: 'food_fish', name: '脆脆小魚乾', reqXp: 20, hunger: 24, mood: 18, affection: 3, desc: '咬起來卡滋卡滋超香！' },
    { id: 'food_churu', name: '豆花最愛肉泥', reqXp: 60, hunger: 20, mood: 34, affection: 6, desc: '一開袋豆花就飛奔過來！' },
    { id: 'food_can', name: '豪華鮪魚罐罐', reqXp: 100, hunger: 55, mood: 28, affection: 5, desc: '一次吃超飽的大餐罐罐！' },
  ];

  const FURNITURE = [
    { id: 'litter_box', name: '白色翻蓋貓砂盆', reqXp: 0, desc: '影片同款！豆花的專屬廁所' },
    { id: 'pink_wall', name: '原畫粉嫩壁紙', reqXp: 40, desc: '卡通圖同款溫柔粉嫩牆面' },
    { id: 'white_blanket', name: '毛茸茸白毯子', reqXp: 70, desc: '豆花最愛窩在上面折手手' },
    { id: 'sofa_green', name: '綠色格紋豆腐沙發', reqXp: 90, desc: '影片同款！軟綿綿豆腐沙發' },
    { id: 'cat_tree', name: '原木透明貓跳台', reqXp: 150, desc: '影片同款！高高瞭望窗外小鳥' },
  ];

  const CRITTERS = [
    { id: 'critter_bird', name: '窗外小鳥', emoji: '🐦', cry: '啾啾！豆花盯著小鳥看！' },
    { id: 'critter_gecko', name: '窗玻璃小壁虎', emoji: '🦎', cry: '哇！小壁虎爬在窗戶上！' },
    { id: 'critter_butterfly', name: '彩色小蝴蝶', emoji: '🦋', cry: '蝴蝶飛過去了！豆花搖尾巴！' },
    { id: 'critter_dragonfly', name: '藍綠小蜻蜓', emoji: '🐝', cry: '蜻蜓停在窗外！豆花超專注！' },
  ];

  const DEX_ENTRIES = [
    { id: 'kitten_idle', name: '幼貓探頭' },
    { id: 'teen_idle', name: '少年搖尾' },
    { id: 'adult_bowl_happy', name: '碗裡端坐(圖1/2)' },
    { id: 'adult_bowl_grumpy', name: '趴碗傲嬌(圖3)' },
    { id: 'adult_bowl_chill', name: '躺平招手(圖4)' },
    { id: 'adult_lie_open', name: '躺著睜眼' },
    { id: 'adult_lie_closed', name: '躺著閉眼' },
    { id: 'adult_belly_up', name: '翻肚撒嬌' },
    { id: 'adult_watch_up', name: '盯窗看生物' },
    { id: 'adult_beg_kibble', name: '喵喵討乾乾' },
    { id: 'adult_walk', name: '碗外散步' },
    { id: 'adult_eat', name: '開心吃飯' },
    { id: 'adult_sleep', name: '碗裡打呼' },
    { id: 'adult_sick', name: '感冒冰袋' },
  ];

  const STAGE_NAMES = ['幼貓豆花', '少年豆花', '成年豆花貓'];
  const STAGE_XP = [0, 60, 180];

  // ======== DEFAULT STATE ========
  function createDefaultState() {
    return {
      hunger: 82,
      mood: 84,
      clean: 90,
      energy: 92,
      affection: 15,
      xp: 0,              // Pure experience points earned from playtime + care + mini-games!
      playSeconds: 0,     // Total active playtime with Douhua Cat
      stage: 0,           // 0: kitten, 1: teen, 2: adult
      poops: 0,
      isSleeping: false,
      isSick: false,
      isAway: false,
      ownedTools: ['comb_basic'],
      ownedFoods: ['food_kibble'],
      ownedFurniture: ['litter_box'],
      equippedFurniture: ['litter_box'],
      unlockedDex: ['kitten_idle'],
      seenCritters: [],
      stats: { pets: 0, woodMassages: 0, gamesPlayed: 0, bestCatch: 0, bestFetch: 0, bestWand: 0 },
      settings: {
        theme: 'douhua',
        grid: true,
        sound: true,
        paused: false,
        speedMult: 1,
      },
      lastTick: Date.now(),
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        stats: { ...def.stats, ...(parsed.stats || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      state.lastTick = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }

  function clamp(v, lo = 0, hi = 100) {
    return Math.max(lo, Math.min(hi, v));
  }

  function unlockDex(spriteId) {
    if (spriteId && !state.unlockedDex.includes(spriteId)) {
      state.unlockedDex.push(spriteId);
    }
  }

  function formatPlayTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    if (m >= 60) {
      const h = Math.floor(m / 60);
      return `${h}小時${m % 60}分`;
    }
    return m > 0 ? `${m}分${s}秒` : `${s}秒`;
  }

  // ======== RUNTIME VISUAL & ANIMATION STATE ========
  let selectedMenuIdx = 0;
  let activeOverlay = null;
  let frameTick = 0;
  let animFrame = 0;
  let catX = 40;
  let catFacing = 1;
  let playXpAccum = 0;

  let idlePose = 'adult_bowl_happy';
  let idleTimer = 0;
  let nextIdleSwitch = 9;

  let actionAnim = null;
  let particles = [];
  let speechBubble = null;

  let activeCritter = null;
  let critterCooldown = 14;

  let miniGame = null;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const overlayEl = document.getElementById('lcdOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayBody = document.getElementById('overlayBody');
  const menuButtons = Array.from(document.querySelectorAll('.menu-icon'));

  // ======== PIXEL RENDER HELPERS ========
  function drawMatrix(targetCtx, matrix, palette, dx, dy, scale = 1, flipX = false) {
    if (!matrix) return;
    const h = matrix.length;
    const w = matrix[0].length;
    for (let y = 0; y < h; y++) {
      const row = matrix[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = palette[ch];
        if (!col) continue;
        targetCtx.fillStyle = col;
        const px = flipX ? (w - 1 - x) : x;
        targetCtx.fillRect(Math.round(dx + px * scale), Math.round(dy + y * scale), scale, scale);
      }
    }
  }

  function renderIconToCanvas(cvs, itemId, scale = 2) {
    const c = cvs.getContext('2d');
    c.clearRect(0, 0, cvs.width, cvs.height);
    const sprite = window.ITEM_SPRITES[itemId];
    if (sprite) drawMatrix(c, sprite, window.ITEM_PALETTE, 1, 1, scale);
  }

  function renderDouhuaToCanvas(cvs, spriteId) {
    const c = cvs.getContext('2d');
    c.clearRect(0, 0, cvs.width, cvs.height);
    const frames = window.DOUHUA_SPRITES[spriteId];
    if (frames) drawMatrix(c, frames[0], window.DOUHUA_PALETTE, 0, 0, cvs.width / 40);
  }

  function spawnParticle(x, y, text, color = '#E04848') {
    particles.push({ x, y, vy: -14, text, color, life: 1.5 });
  }

  function showSpeech(text, duration = 3.2) {
    speechBubble = { text, timer: duration };
  }

  // ======== REAL-TIME SIMULATION + PLAYTIME XP ========
  function applyElapsedSeconds(sec, isOffline = false) {
    if (state.settings.paused) return;
    const cappedSec = isOffline ? Math.min(sec, 8 * 3600) : sec;
    const effective = cappedSec * (isOffline ? 1 : state.settings.speedMult);
    const hours = effective / 3600;

    // Active playtime automatically earns XP! (+1 XP every 10 seconds spent with Douhua)
    if (!isOffline) {
      state.playSeconds += sec;
      playXpAccum += sec * state.settings.speedMult;
      if (playXpAccum >= 10) {
        const earned = Math.floor(playXpAccum / 10);
        playXpAccum -= earned * 10;
        addXP(earned, true);
      }
    }

    if (state.isAway) return;

    if (state.isSleeping) {
      state.energy = clamp(state.energy + hours * 28);
      state.hunger = clamp(state.hunger - hours * 8);
      const hr = new Date().getHours();
      if (state.energy >= 99 && hr >= 7 && hr < 22 && !isOffline) {
        state.isSleeping = false;
        showSpeech('早安！睡飽飽囉～');
      }
    } else {
      state.hunger = clamp(state.hunger - hours * 26);
      state.mood = clamp(state.mood - hours * 22);
      state.clean = clamp(state.clean - hours * (14 + state.poops * 10));
      state.energy = clamp(state.energy - hours * 12);

      if (isOffline) {
        const newPoops = Math.floor(hours / 1.8);
        state.poops = Math.min(3, state.poops + newPoops);
      } else if (Math.random() < hours * 0.55 && state.poops < 3) {
        state.poops++;
        showSpeech('噗噗～豆花去上廁所了！');
      }
    }

    if ((state.clean < 20 || state.hunger < 15 || state.poops >= 3) && Math.random() < hours * 0.8) {
      if (!state.isSick) {
        state.isSick = true;
        showSpeech('阿啾！豆花好像感冒了…');
      }
    }

    if (state.hunger <= 2 && state.mood <= 5 && state.clean <= 10) {
      state.isAway = true;
      showSpeech('豆花去鄰居家蹭飯了！點我叫回家', 5);
    }

    checkGrowth();
  }

  function addXP(amount, silent = false) {
    if (amount <= 0) return;
    state.xp += amount;
    if (!silent) {
      spawnParticle(80, 32, '★ +' + amount + ' XP', '#D49A2A');
    }
    checkGrowth();
  }

  function checkGrowth() {
    let target = 0;
    if (state.xp >= STAGE_XP[2]) target = 2;
    else if (state.xp >= STAGE_XP[1]) target = 1;
    if (target > state.stage) {
      state.stage = target;
      window.SFX.levelUp();
      if (state.stage === 1) {
        unlockDex('teen_idle');
        showSpeech('🎉 豆花長大成「少年豆花」了！', 4.5);
      } else if (state.stage === 2) {
        unlockDex('adult_bowl_happy');
        showSpeech('🎉 豆花長成「成年豆花貓」啦！', 4.5);
      }
      spawnParticle(80, 44, '★ LEVEL UP! ★', '#D63031');
      saveState();
    }
  }

  // ======== NATURAL BEHAVIOR & WINDOW CRITTERS ========
  function pickNextIdlePose() {
    if (state.stage === 0) {
      idlePose = Math.random() < 0.72 ? 'kitten_idle' : (state.hunger < 65 ? 'adult_beg_kibble' : 'kitten_idle');
      return;
    }
    if (state.stage === 1) {
      const pool = ['teen_idle', 'teen_idle', 'adult_lie_open', 'adult_belly_up'];
      if (state.hunger < 60) pool.push('adult_beg_kibble', 'adult_beg_kibble');
      idlePose = pool[Math.floor(Math.random() * pool.length)];
      return;
    }
    if (state.hunger < 52) {
      idlePose = 'adult_beg_kibble';
      window.SFX.meow();
      showSpeech('喵～喵～我要吃乾乾！', 3.2);
      return;
    }
    if (state.mood < 35) {
      idlePose = 'adult_bowl_grumpy';
      showSpeech('哼…都不陪豆花玩（甩尾）', 3);
      return;
    }
    if (idlePose === 'adult_lie_open' && Math.random() < 0.65) {
      idlePose = 'adult_lie_closed';
      showSpeech('躺著不動…閉眼放空中', 2.4);
      return;
    }

    const pool = [
      'adult_bowl_happy',
      'adult_bowl_chill',
      'adult_lie_open',
      'adult_lie_closed',
      'adult_belly_up',
      'adult_walk',
      'adult_bowl_grumpy',
    ];
    if (state.hunger < 72) pool.push('adult_beg_kibble');
    idlePose = pool[Math.floor(Math.random() * pool.length)];

    if (idlePose === 'adult_belly_up') showSpeech('豆花翻肚肚啦！快摸摸～', 2.8);
    else if (idlePose === 'adult_lie_open') showSpeech('躺著不動睜大眼盯著你', 2.6);
    else if (idlePose === 'adult_beg_kibble') {
      window.SFX.meow();
      showSpeech('喵喵！想吃香香乾乾！', 2.8);
    }
  }

  function spawnWindowCritter(force = false) {
    if (state.isSleeping || state.isAway || state.isSick || miniGame) return;
    const c = CRITTERS[Math.floor(Math.random() * CRITTERS.length)];
    const isGecko = c.id === 'critter_gecko';
    activeCritter = {
      ...c,
      x: isGecko ? 104 + Math.random() * 24 : 94,
      y: isGecko ? 46 : 24 + Math.random() * 14,
      vx: isGecko ? 0 : 12,
      vy: isGecko ? -5 : 4,
      timer: 9.5,
    };
    if (!state.seenCritters.includes(c.id)) {
      state.seenCritters.push(c.id);
    }
    unlockDex('adult_watch_up');
    if (force) window.SFX.click();
    showSpeech(c.emoji + ' ' + c.cry, 3.8);
  }

  function getCurrentSpriteId() {
    if (state.isAway) return null;
    if (actionAnim && actionAnim.pose) return actionAnim.pose;
    if (state.isSick) return 'adult_sick';
    if (state.isSleeping) return 'adult_sleep';
    if (activeCritter) return 'adult_watch_up';
    if (state.stage === 0) return idlePose === 'adult_beg_kibble' ? 'adult_beg_kibble' : 'kitten_idle';
    return idlePose;
  }

  // ======== CARE ACTIONS ========
  function petDouhua() {
    if (state.isAway) { callDouhuaHome(); return; }
    if (state.isSleeping) {
      window.SFX.purr();
      spawnParticle(80, 56, '💤 呼嚕…', '#7D6BC2');
      showSpeech('豆花在夢裡幸福呼嚕～', 2);
      return;
    }
    if (state.isSick) {
      window.SFX.cancel();
      showSpeech('豆花不舒服，點「照護」看醫生！', 2.6);
      return;
    }

    const isBelly = getCurrentSpriteId() === 'adult_belly_up';
    const moodGain = isBelly ? 14 : 8;
    const affGain = isBelly ? 4 : 2;
    state.mood = clamp(state.mood + moodGain);
    state.affection = clamp(state.affection + affGain, 0, 999);
    state.stats.pets++;
    addXP(5);
    window.SFX.purr();

    const happyPose = isBelly ? 'adult_belly_up' : (Math.random() < 0.5 ? 'adult_bowl_happy' : 'adult_bowl_chill');
    unlockDex(happyPose);
    actionAnim = { type: 'pet', timer: 0, duration: 1.6, pose: happyPose };
    spawnParticle(80, 52, isBelly ? '♥ 摸肚肚 +' + moodGain : '♥ +' + moodGain, '#E04848');
    showSpeech(isBelly ? '呼嚕嚕～翻肚肚被摸最開心！' : '呼嚕嚕～好喜歡被摸摸！', 2.4);
    saveState();
    updateHUD();
  }

  function feedDouhua(foodId) {
    if (state.isAway) { callDouhuaHome(); closeOverlay(); return; }
    const food = FOODS.find(f => f.id === foodId);
    if (!food) return;

    const unlocked = state.ownedFoods.includes(food.id) || state.xp >= food.reqXp;
    if (!unlocked) {
      window.SFX.miss();
      showSpeech(`陪伴累積滿 ${food.reqXp} XP 就能換！`, 2.4);
      return;
    }
    if (!state.ownedFoods.includes(food.id)) {
      state.ownedFoods.push(food.id);
      window.SFX.coin();
      showSpeech('★ 用經驗值解鎖：' + food.name + '！', 2.5);
      saveState();
      openOverlay('feed');
      return;
    }

    state.isSleeping = false;
    state.hunger = clamp(state.hunger + food.hunger);
    state.mood = clamp(state.mood + food.mood);
    state.affection = clamp(state.affection + food.affection, 0, 999);
    addXP(8);
    unlockDex('adult_eat');
    window.SFX.eat();

    actionAnim = { type: 'eat', timer: 0, duration: 2.2, toolId: food.id, pose: 'adult_eat' };
    closeOverlay();
    spawnParticle(80, 48, '飽足 +' + food.hunger, '#E67E22');
    spawnParticle(80, 62, '滿足 +' + food.mood, '#E04848');
    showSpeech('嚼嚼嚼～' + food.name + '太好吃了！', 2.8);
    saveState();
    updateHUD();
  }

  function useGroomTool(toolId) {
    if (state.isAway) { callDouhuaHome(); closeOverlay(); return; }
    const tool = GROOMING_TOOLS.find(t => t.id === toolId);
    if (!tool) return;

    if (!state.ownedTools.includes(tool.id)) {
      if (state.xp < tool.reqXp) {
        window.SFX.miss();
        showSpeech(`再累積 ${tool.reqXp - state.xp} XP 就能免費換！`, 2.4);
        return;
      }
      state.ownedTools.push(tool.id);
      window.SFX.coin();
      showSpeech('★ 經驗值達標！換到「' + tool.name + '」', 2.8);
      saveState();
      updateHUD();
      openOverlay('groom');
      return;
    }

    state.isSleeping = false;
    state.clean = clamp(state.clean + tool.clean);
    state.mood = clamp(state.mood + tool.mood);
    state.affection = clamp(state.affection + tool.affection, 0, 999);
    addXP(10);

    const isWood = tool.id === 'comb_wood';
    if (isWood) state.stats.woodMassages++;
    window.SFX.brush(isWood);

    const groomPose = isWood
      ? (Math.random() < 0.5 ? 'adult_lie_closed' : 'adult_belly_up')
      : 'adult_bowl_happy';
    unlockDex(groomPose);

    actionAnim = {
      type: 'groom',
      timer: 0,
      duration: isWood ? 3.2 : 2.3,
      toolId: tool.id,
      isWood,
      pose: groomPose
    };
    closeOverlay();
    spawnParticle(80, 44, '滿足 +' + tool.mood, isWood ? '#D63031' : '#E84393');
    spawnParticle(80, 58, '清潔 +' + tool.clean, '#2980B9');
    if (isWood) spawnParticle(80, 22, '♥ 親密 +' + tool.affection + ' ♥', '#E04848');
    showSpeech(tool.msg, 3.4);
    saveState();
    updateHUD();
  }

  function cleanLitter() {
    if (state.isAway) { callDouhuaHome(); return; }
    const hadPoop = state.poops > 0;
    const count = state.poops;
    state.poops = 0;
    state.clean = clamp(state.clean + (hadPoop ? 24 : 10));
    state.mood = clamp(state.mood + (hadPoop ? 10 : 4));
    if (hadPoop) {
      const xpGain = count * 8;
      addXP(xpGain);
      spawnParticle(80, 46, '✨ 鏟乾淨！+' + xpGain + 'XP', '#2E86DE');
      showSpeech('翻蓋貓砂盆閃閃發亮！豆花好開心', 2.8);
    } else {
      addXP(2);
      spawnParticle(80, 52, '✨ 貓砂已經很乾淨', '#2E86DE');
      showSpeech('白色貓砂盆香噴噴的喔！', 2.2);
    }
    window.SFX.clean();
    actionAnim = { type: 'clean', timer: 0, duration: 1.4, pose: state.stage === 2 ? 'adult_bowl_happy' : null };
    saveState();
    updateHUD();
  }

  function toggleSleep() {
    if (state.isAway) { callDouhuaHome(); closeOverlay(); return; }
    state.isSleeping = !state.isSleeping;
    window.SFX.confirm();
    if (state.isSleeping) {
      unlockDex('adult_sleep');
      activeCritter = null;
      showSpeech('關燈囉～豆花縮進碗裡睡覺 Zzz', 2.8);
    } else {
      showSpeech('開燈！豆花伸個懶腰起床啦～', 2.5);
    }
    closeOverlay();
    saveState();
    updateHUD();
  }

  function cureDouhua() {
    if (!state.isSick) {
      window.SFX.click();
      showSpeech('豆花頭好壯壯，沒有生病喔！', 2.2);
      closeOverlay();
      return;
    }
    state.isSick = false;
    state.clean = Math.max(state.clean, 60);
    state.mood = clamp(state.mood + 18);
    addXP(12);
    window.SFX.levelUp();
    spawnParticle(80, 48, '💊 恢復活力！', '#27AE60');
    showSpeech('吃藥休息後，豆花恢復精神啦！', 3);
    closeOverlay();
    saveState();
    updateHUD();
  }

  function callDouhuaHome() {
    state.isAway = false;
    state.hunger = Math.max(state.hunger, 45);
    state.mood = Math.max(state.mood, 50);
    state.clean = Math.max(state.clean, 55);
    state.isSick = false;
    window.SFX.meow();
    spawnParticle(80, 46, '🐾 豆花回來啦！', '#E67E22');
    showSpeech('喵！聞到乾乾香味跑回家啦！', 3.2);
    saveState();
    updateHUD();
  }

  // ======== 3 MINI-GAMES (EARN EXPERIENCE POINTS + HAPPINESS!) ========
  function startMiniGame(kind) {
    if (state.isAway || state.isSick) {
      window.SFX.miss();
      showSpeech('先照顧好豆花再一起玩遊戲吧！', 2.5);
      closeOverlay();
      return;
    }
    if (state.energy < 10) {
      window.SFX.miss();
      showSpeech('豆花太累了，先關燈睡一下吧～', 2.5);
      closeOverlay();
      return;
    }
    closeOverlay();
    state.isSleeping = false;
    activeCritter = null;
    actionAnim = null;
    window.SFX.confirm();

    if (kind === 'fetch') {
      miniGame = {
        kind: 'fetch',
        round: 1,
        maxRounds: 5,
        score: 0,
        phase: 'aim',
        meter: 0.1,
        meterDir: 1,
        ballX: 28,
        ballY: 118,
        ballTargetX: 120,
        catX: 22,
        phaseTimer: 0,
        lastMsg: '按 B 或點螢幕丟紅羽毛球！',
      };
      setButtonHints('A 放棄', 'B 丟球!', 'C 放棄');
    } else if (kind === 'catch') {
      miniGame = {
        kind: 'catch',
        timeLeft: 22,
        score: 0,
        lives: 3,
        catX: 60,
        moveDir: 0,
        drops: [],
        spawnTimer: 0.4,
      };
      setButtonHints('A 左移', 'B 居中', 'C 右移');
    } else if (kind === 'wand') {
      miniGame = {
        kind: 'wand',
        round: 1,
        maxRounds: 8,
        score: 0,
        combo: 0,
        wandPos: 0.1,
        wandDir: 1,
        speed: 1.05,
        pounceTimer: 0,
        lastHit: '',
      };
      setButtonHints('A 放棄', 'B 出爪拍!', 'C 放棄');
    }
  }

  function finishMiniGame(title, score, xpEarned, moodBoost) {
    const kind = miniGame.kind;
    miniGame = null;
    setButtonHints('A 選擇', 'B 確認', 'C 返回');

    state.mood = clamp(state.mood + moodBoost);
    state.energy = clamp(state.energy - 10);
    state.affection = clamp(state.affection + 6, 0, 999);
    state.stats.gamesPlayed++;
    if (kind === 'fetch') state.stats.bestFetch = Math.max(state.stats.bestFetch, score);
    if (kind === 'catch') state.stats.bestCatch = Math.max(state.stats.bestCatch, score);
    if (kind === 'wand') state.stats.bestWand = Math.max(state.stats.bestWand, score);
    addXP(xpEarned);

    window.SFX.levelUp();
    spawnParticle(80, 56, '💛 滿足 +' + moodBoost, '#E04848');
    showSpeech(`${title} 得${score}分！獲得 +${xpEarned} XP`, 4);
    actionAnim = { type: 'happy', timer: 0, duration: 2.0, pose: state.stage === 2 ? 'adult_bowl_happy' : 'teen_idle' };
    saveState();
    updateHUD();
  }

  function setButtonHints(a, b, c) {
    document.getElementById('hintA').textContent = a;
    document.getElementById('hintB').textContent = b;
    document.getElementById('hintC').textContent = c;
  }

  function updateMiniGame(dt) {
    if (!miniGame) return;

    if (miniGame.kind === 'fetch') {
      const g = miniGame;
      if (g.phase === 'aim') {
        g.meter += g.meterDir * dt * (1.25 + g.round * 0.15);
        if (g.meter >= 1) { g.meter = 1; g.meterDir = -1; }
        if (g.meter <= 0) { g.meter = 0; g.meterDir = 1; }
      } else if (g.phase === 'fly') {
        g.phaseTimer += dt;
        const t = Math.min(1, g.phaseTimer / 0.65);
        g.ballX = 28 + (g.ballTargetX - 28) * t;
        g.ballY = 114 - Math.sin(t * Math.PI) * 58;
        if (t >= 1) { g.phase = 'chase'; g.phaseTimer = 0; }
      } else if (g.phase === 'chase') {
        g.phaseTimer += dt;
        const t = Math.min(1, g.phaseTimer / 0.65);
        if (t < 0.5) {
          const p = t * 2;
          g.catX = 16 + (g.ballTargetX - 36) * p;
        } else {
          const p = (t - 0.5) * 2;
          g.catX = (g.ballTargetX - 20) * (1 - p) + 16 * p;
          g.ballX = g.catX + 26;
          g.ballY = 108;
        }
        if (t >= 1) {
          if (g.round >= g.maxRounds) {
            const xpReward = Math.max(18, Math.round(g.score * 0.35));
            finishMiniGame('丟球完成', g.score, xpReward, 26);
          } else {
            g.round++;
            g.phase = 'aim';
            g.catX = 16;
            g.ballX = 28;
            g.ballY = 118;
          }
        }
      }
    } else if (miniGame.kind === 'catch') {
      const g = miniGame;
      g.timeLeft -= dt;
      g.catX = clamp(g.catX + g.moveDir * dt * 115, 0, 108);
      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        g.spawnTimer = 0.62;
        const r = Math.random();
        let item = 'food_fish', pts = 10, bad = false;
        if (r > 0.78) { item = 'bad_lemon'; pts = 0; bad = true; }
        else if (r > 0.58) { item = 'food_can'; pts = 25; }
        else if (r > 0.35) { item = 'food_churu'; pts = 18; }
        g.drops.push({ item, pts, bad, x: 10 + Math.random() * 124, y: 16, vy: 52 + Math.random() * 28 });
      }
      for (let i = g.drops.length - 1; i >= 0; i--) {
        const d = g.drops[i];
        d.y += d.vy * dt;
        if (d.y > 92 && d.y < 140 && d.x + 12 > g.catX + 8 && d.x < g.catX + 46) {
          g.drops.splice(i, 1);
          if (d.bad) {
            g.lives--;
            window.SFX.miss();
            spawnParticle(g.catX + 26, 94, '酸檸檬 -1♥', '#E04848');
          } else {
            g.score += d.pts;
            window.SFX.coin();
            spawnParticle(g.catX + 26, 94, '+' + d.pts, '#27AE60');
          }
          continue;
        }
        if (d.y > 162) g.drops.splice(i, 1);
      }
      if (g.timeLeft <= 0 || g.lives <= 0) {
        const xpReward = Math.max(15, Math.round(g.score * 0.25));
        finishMiniGame('接零食結束', g.score, xpReward, 24);
      }
    } else if (miniGame.kind === 'wand') {
      const g = miniGame;
      if (g.pounceTimer > 0) {
        g.pounceTimer -= dt;
      } else {
        g.wandPos += g.wandDir * dt * g.speed;
        if (g.wandPos >= 1) { g.wandPos = 1; g.wandDir = -1; }
        if (g.wandPos <= 0) { g.wandPos = 0; g.wandDir = 1; }
      }
    }
  }

  function handleMiniGameAction(btn) {
    if (!miniGame) return;
    if (miniGame.kind === 'fetch') {
      if (btn === 'A' || btn === 'C') {
        miniGame = null;
        setButtonHints('A 選擇', 'B 確認', 'C 返回');
        window.SFX.cancel();
        return;
      }
      if (btn === 'B' && miniGame.phase === 'aim') {
        const dist = Math.abs(miniGame.meter - 0.5);
        let pts = 10;
        if (dist < 0.10) {
          pts = 30;
          miniGame.lastMsg = '★ 完美拋球！豆花飛撲撿回！';
          window.SFX.coin();
        } else if (dist < 0.24) {
          pts = 20;
          miniGame.lastMsg = '好球！豆花衝過去追球！';
          window.SFX.throwBall();
        } else {
          pts = 10;
          miniGame.lastMsg = '輕輕丟出！豆花慢步撿回～';
          window.SFX.throwBall();
        }
        miniGame.score += pts;
        miniGame.ballTargetX = 76 + (1 - dist * 1.4) * 58;
        miniGame.phase = 'fly';
        miniGame.phaseTimer = 0;
        spawnParticle(80, 48, '+' + pts, '#E04848');
      }
    } else if (miniGame.kind === 'catch') {
      if (btn === 'A') miniGame.catX = clamp(miniGame.catX - 24, 0, 108);
      if (btn === 'C') miniGame.catX = clamp(miniGame.catX + 24, 0, 108);
      if (btn === 'B') miniGame.catX = 54;
    } else if (miniGame.kind === 'wand') {
      if (btn === 'A' || btn === 'C') {
        miniGame = null;
        setButtonHints('A 選擇', 'B 確認', 'C 返回');
        window.SFX.cancel();
        return;
      }
      if (btn === 'B' && miniGame.pounceTimer <= 0) {
        const dist = Math.abs(miniGame.wandPos - 0.5);
        miniGame.pounceTimer = 0.42;
        if (dist < 0.11) {
          miniGame.combo++;
          const pts = 25 + miniGame.combo * 5;
          miniGame.score += pts;
          miniGame.lastHit = 'PERFECT! x' + miniGame.combo;
          window.SFX.coin();
          spawnParticle(80, 50, '★ +' + pts, '#D49A2A');
        } else if (dist < 0.23) {
          miniGame.combo++;
          const pts = 15;
          miniGame.score += pts;
          miniGame.lastHit = 'GOOD! +' + pts;
          window.SFX.purr();
          spawnParticle(80, 50, 'GOOD +' + pts, '#27AE60');
        } else {
          miniGame.combo = 0;
          miniGame.lastHit = '撲空了！再抓節拍～';
          window.SFX.miss();
        }
        miniGame.speed = Math.min(2.2, 1.05 + miniGame.round * 0.14);
        setTimeout(() => {
          if (!miniGame || miniGame.kind !== 'wand') return;
          if (miniGame.round >= miniGame.maxRounds) {
            const xpReward = Math.max(18, Math.round(miniGame.score * 0.3));
            finishMiniGame('逗貓棒完成', miniGame.score, xpReward, 28);
          } else {
            miniGame.round++;
          }
        }, 420);
      }
    }
  }

  // ======== RENDER 160x160 PIXEL LCD SCREEN ========
  function drawRoomBackground() {
    const hr = new Date().getHours();
    const isNight = state.isSleeping || hr >= 21 || hr < 6;
    const isSunset = !isNight && hr >= 17 && hr < 21;
    const hasPinkWall = state.equippedFurniture.includes('pink_wall');

    if (state.isSleeping) ctx.fillStyle = '#2A2540';
    else if (hasPinkWall) ctx.fillStyle = '#F3C6C7';
    else ctx.fillStyle = '#FFF3E2';
    ctx.fillRect(0, 0, 160, 114);

    ctx.fillStyle = state.isSleeping ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.22)';
    for (let x = 0; x < 160; x += 12) ctx.fillRect(x, 0, 4, 114);

    ctx.fillStyle = state.isSleeping ? '#3A2E3F' : '#DFC39B';
    ctx.fillRect(0, 114, 160, 46);
    ctx.fillStyle = state.isSleeping ? '#2D2332' : '#C8A77C';
    ctx.fillRect(0, 114, 160, 2);
    for (let y = 126; y < 160; y += 12) ctx.fillRect(0, y, 160, 1);

    // Real-time Window (Top Right)
    const wx = 96, wy = 14, ww = 50, wh = 42;
    ctx.fillStyle = '#6E4B2E';
    ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    ctx.fillStyle = isNight ? '#1D254A' : (isSunset ? '#F7A278' : '#A9DCF7');
    ctx.fillRect(wx, wy, ww, wh);

    if (isNight) {
      ctx.fillStyle = '#FFF5B8';
      ctx.fillRect(wx + 8, wy + 8, 2, 2);
      ctx.fillRect(wx + 24, wy + 12, 2, 2);
      ctx.fillRect(wx + 38, wy + 7, 6, 6);
      ctx.fillStyle = '#1D254A';
      ctx.fillRect(wx + 40, wy + 7, 4, 4);
    } else {
      ctx.fillStyle = isSunset ? '#FFDD67' : '#FFF7AE';
      ctx.fillRect(wx + 36, wy + 6, 8, 8);
      ctx.fillStyle = '#FFFFFF';
      const cx = wx + 6 + Math.floor((frameTick * 0.2) % 24);
      ctx.fillRect(cx, wy + 12, 12, 4);
      ctx.fillRect(cx + 2, wy + 10, 8, 2);
      ctx.fillStyle = '#5CA86A';
      ctx.fillRect(wx, wy + wh - 8, ww, 8);
      ctx.fillStyle = '#3E824B';
      ctx.fillRect(wx + 6, wy + wh - 11, 10, 5);
      ctx.fillRect(wx + 28, wy + wh - 10, 14, 4);
    }

    ctx.fillStyle = '#8C6239';
    ctx.fillRect(wx + Math.floor(ww / 2) - 1, wy, 2, wh);
    ctx.fillRect(wx, wy + Math.floor(wh / 2) - 1, ww, 2);

    if (activeCritter && !state.isSleeping) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, ww, wh);
      ctx.clip();
      const bob = Math.sin(frameTick * 0.35) * 2.5;
      drawMatrix(ctx, window.ITEM_SPRITES[activeCritter.id], window.ITEM_PALETTE, activeCritter.x, activeCritter.y + bob, 1.35);
      ctx.restore();
    }

    if (state.equippedFurniture.includes('cat_tree')) {
      ctx.fillStyle = '#B88958';
      ctx.fillRect(14, 34, 6, 84);
      ctx.fillStyle = '#E8D5B7';
      ctx.fillRect(6, 32, 24, 5);
      ctx.fillRect(10, 62, 22, 5);
      ctx.fillStyle = '#9A6E3F';
      ctx.fillRect(4, 114, 28, 6);
      ctx.fillStyle = 'rgba(200,235,255,0.65)';
      ctx.fillRect(12, 37, 12, 8);
    }

    if (state.equippedFurniture.includes('sofa_green')) {
      drawMatrix(ctx, window.ITEM_SPRITES.sofa_green, window.ITEM_PALETTE, 106, 88, 3);
    }

    if (state.equippedFurniture.includes('litter_box')) {
      drawMatrix(ctx, window.ITEM_SPRITES.litter_box, window.ITEM_PALETTE, 6, 98, 2);
    }

    if (state.equippedFurniture.includes('white_blanket')) {
      ctx.fillStyle = '#F2E7D9';
      ctx.fillRect(36, 124, 88, 22);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(38, 126, 84, 18);
      ctx.fillStyle = '#E2D4C0';
      ctx.fillRect(36, 144, 88, 2);
    }

    for (let i = 0; i < state.poops; i++) {
      drawMatrix(ctx, window.ITEM_SPRITES.poop, window.ITEM_PALETTE, 122 - i * 18, 130, 1.4);
    }
  }

  function drawMainScene() {
    drawRoomBackground();

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    ctx.fillStyle = 'rgba(35,26,22,0.72)';
    ctx.fillRect(4, 4, 58, 13);
    ctx.fillStyle = '#FFFDF7';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(hh + ':' + mm + (state.settings.paused ? ' ⏸' : ''), 8, 13);

    if (state.isAway) {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(30, 62, 100, 44);
      ctx.strokeStyle = '#231A16';
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 62, 100, 44);
      ctx.fillStyle = '#231A16';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('我去鄰居家蹭飯了！', 36, 78, 88);
      ctx.fillText('點我拿乾乾叫回來', 38, 94, 84);
    } else {
      const spriteId = getCurrentSpriteId();
      if (spriteId && window.DOUHUA_SPRITES[spriteId]) {
        unlockDex(spriteId);
        const grid = window.DOUHUA_SPRITES[spriteId][animFrame];
        let dx = catX;
        let dy = 66;
        if (spriteId === 'adult_walk') {
          dx = 40 + Math.sin(frameTick * 0.12) * 18;
          catFacing = Math.cos(frameTick * 0.12) >= 0 ? 1 : -1;
        } else {
          catFacing = 1;
        }
        drawMatrix(ctx, grid, window.DOUHUA_PALETTE, dx, dy, SPRITE_SCALE, catFacing < 0);

        if (spriteId === 'adult_beg_kibble' && !actionAnim) {
          drawMatrix(ctx, window.ITEM_SPRITES.food_kibble, window.ITEM_PALETTE, 108, 62 + Math.sin(frameTick * 0.3) * 2, 1.3);
        }

        if (actionAnim && actionAnim.type === 'groom') {
          const swing = Math.sin(actionAnim.timer * 11) * 16;
          const bobY = Math.cos(actionAnim.timer * 11) * 4;
          const tx = 66 + swing;
          const ty = 74 + bobY;
          drawMatrix(ctx, window.ITEM_SPRITES[actionAnim.toolId], window.ITEM_PALETTE, tx, ty, 2);
          if (actionAnim.isWood && Math.floor(actionAnim.timer * 8) % 2 === 0) {
            ctx.fillStyle = '#E04848';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('♥', 46 + (swing > 0 ? 52 : 0), 68);
          } else if (actionAnim.toolId === 'comb_steam') {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.fillRect(tx + 4, ty - 6, 6, 4);
            ctx.fillRect(tx + 16, ty - 10, 8, 4);
          }
        }

        if (actionAnim && actionAnim.type === 'eat' && actionAnim.toolId) {
          drawMatrix(ctx, window.ITEM_SPRITES[actionAnim.toolId], window.ITEM_PALETTE, 104, 104, 1.6);
        }
      }
    }

    if (speechBubble) {
      ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
      ctx.fillRect(4, 141, 152, 16);
      ctx.strokeStyle = '#231A16';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(4, 141, 152, 16);
      ctx.fillStyle = '#231A16';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText(speechBubble.text, 8, 152, 144);
    }
  }

  function drawMiniGameScene() {
    const g = miniGame;
    ctx.fillStyle = '#FCE4E5';
    ctx.fillRect(0, 0, 160, 112);
    ctx.fillStyle = '#E3C8A2';
    ctx.fillRect(0, 112, 160, 48);
    ctx.fillStyle = '#C9A97E';
    ctx.fillRect(0, 112, 160, 2);

    ctx.fillStyle = '#231A16';
    ctx.fillRect(0, 0, 160, 16);
    ctx.fillStyle = '#FFFDF7';
    ctx.font = 'bold 9px monospace';

    if (g.kind === 'fetch') {
      ctx.fillText(`紅羽毛球 ${g.round}/${g.maxRounds} 分:${g.score}`, 6, 11, 148);
      const catSprite = window.DOUHUA_SPRITES.adult_walk[animFrame];
      drawMatrix(ctx, catSprite, window.DOUHUA_PALETTE, g.catX, 74, 1.5);
      drawMatrix(ctx, window.ITEM_SPRITES.red_ball, window.ITEM_PALETTE, g.ballX, g.ballY, 1.4);

      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(14, 134, 132, 12);
      ctx.strokeStyle = '#231A16';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 134, 132, 12);
      ctx.fillStyle = '#A8E6CF';
      ctx.fillRect(54, 136, 52, 8);
      ctx.fillStyle = '#E6DE48';
      ctx.fillRect(68, 136, 24, 8);
      const mx = 16 + g.meter * 124;
      ctx.fillStyle = '#E04848';
      ctx.fillRect(mx - 2, 132, 4, 16);

      ctx.fillStyle = '#5C3D21';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText(g.lastMsg, 8, 30, 144);
    } else if (g.kind === 'catch') {
      const hearts = '♥'.repeat(Math.max(0, g.lives));
      ctx.fillText(`接零食 ${Math.ceil(g.timeLeft)}s 分:${g.score} ${hearts}`, 5, 11, 150);
      for (const d of g.drops) {
        drawMatrix(ctx, window.ITEM_SPRITES[d.item], window.ITEM_PALETTE, d.x, d.y, 1.4);
      }
      const sp = window.DOUHUA_SPRITES.adult_walk[animFrame];
      drawMatrix(ctx, sp, window.DOUHUA_PALETTE, g.catX, 94, 1.35);
    } else if (g.kind === 'wand') {
      ctx.fillText(`逗貓棒 ${g.round}/${g.maxRounds} 分:${g.score}`, 6, 11, 148);
      ctx.strokeStyle = '#D49A2A';
      ctx.lineWidth = 2;
      ctx.strokeRect(66, 36, 28, 28);
      ctx.fillStyle = 'rgba(230,222,72,0.32)';
      ctx.fillRect(68, 38, 24, 24);

      const wx = 14 + g.wandPos * 108;
      const wy = 34 + Math.abs(g.wandPos - 0.5) * 14;
      drawMatrix(ctx, window.ITEM_SPRITES.teaser_wand, window.ITEM_PALETTE, wx, wy, 1.8);

      const pounceY = g.pounceTimer > 0 ? 60 : 82;
      const sp = g.pounceTimer > 0
        ? window.DOUHUA_SPRITES.adult_beg_kibble[0]
        : window.DOUHUA_SPRITES.adult_watch_up[animFrame];
      drawMatrix(ctx, sp, window.DOUHUA_PALETTE, 46, pounceY, 1.7);

      ctx.fillStyle = '#5C3D21';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText(g.lastHit || '等逗貓棒進黃框按 B / 點螢幕！', 12, 152, 138);
    }
  }

  function drawParticlesAndGrid() {
    for (const p of particles) {
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.fillStyle = '#FFFDF7';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText(p.text, p.x - 24 + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x - 24, p.y);
      ctx.globalAlpha = 1;
    }

    if (state.settings.grid) {
      ctx.strokeStyle = 'rgba(35,26,22,0.065)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 160; i += 4) {
        ctx.beginPath(); ctx.moveTo(i + 0.5, 0); ctx.lineTo(i + 0.5, 160); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i + 0.5); ctx.lineTo(160, i + 0.5); ctx.stroke();
      }
    }
  }

  // ======== OVERLAY MENUS INSIDE LCD (100% XP-UNLOCKED, ZERO PAY!) ========
  function openOverlay(type) {
    if (miniGame) return;
    activeOverlay = type;
    overlayEl.classList.add('open');
    overlayBody.innerHTML = '';

    if (type === 'feed') {
      overlayTitle.textContent = `🍖 餵豆花（目前 ${state.xp} XP）`;
      FOODS.forEach(food => {
        const owned = state.ownedFoods.includes(food.id);
        const canUnlock = !owned && state.xp >= food.reqXp;
        const card = document.createElement('div');
        card.className = 'item-card';
        const cvs = document.createElement('canvas');
        cvs.width = 34; cvs.height = 34; cvs.className = 'item-icon-canvas';
        renderIconToCanvas(cvs, food.id, 2);

        const info = document.createElement('div');
        info.className = 'item-info';
        info.innerHTML = `<div class="item-name">${food.name}</div><div class="item-sub">飽足+${food.hunger} 滿足+${food.mood}${!owned ? ` • 需 ${food.reqXp} XP` : ''}</div>`;

        const btn = document.createElement('button');
        btn.className = 'item-btn' + (canUnlock ? ' buy' : '');
        btn.textContent = owned ? '免費餵' : (canUnlock ? '免費兌換' : `需${food.reqXp}XP`);
        btn.disabled = !owned && !canUnlock;
        btn.onclick = (e) => { e.stopPropagation(); feedDouhua(food.id); };

        card.append(cvs, info, btn);
        card.onclick = () => feedDouhua(food.id);
        overlayBody.appendChild(card);
      });
    } else if (type === 'groom') {
      overlayTitle.textContent = `✨ 梳毛工具（累積 ${state.xp} XP 兌換）`;
      GROOMING_TOOLS.forEach(tool => {
        const owned = state.ownedTools.includes(tool.id);
        const canUnlock = !owned && state.xp >= tool.reqXp;
        const card = document.createElement('div');
        card.className = 'item-card' + (tool.id === 'comb_wood' ? ' wood-special' : '');
        const cvs = document.createElement('canvas');
        cvs.width = 34; cvs.height = 34; cvs.className = 'item-icon-canvas';
        renderIconToCanvas(cvs, tool.id, 2);

        const info = document.createElement('div');
        info.className = 'item-info';
        const hotBadge = tool.hot ? `<span class="tag-hot">${tool.hot}</span>` : '';
        info.innerHTML = `
          <div class="item-name">${tool.name}${hotBadge}</div>
          <div class="item-sub">清潔+${tool.clean} 💛滿足+${tool.mood} 💖+${tool.affection}</div>
        `;

        const btn = document.createElement('button');
        btn.className = 'item-btn' + (canUnlock ? ' buy' : '');
        btn.textContent = owned ? '使用' : (canUnlock ? '免費換!' : `需${tool.reqXp}XP`);
        if (!owned && !canUnlock) btn.disabled = true;
        btn.onclick = (e) => { e.stopPropagation(); useGroomTool(tool.id); };

        card.append(cvs, info, btn);
        card.onclick = () => useGroomTool(tool.id);
        overlayBody.appendChild(card);
      });
    } else if (type === 'games') {
      overlayTitle.textContent = '🎮 互動小遊戲（賺經驗值 XP！）';
      const games = [
        { id: 'fetch', icon: 'red_ball', name: '丟紅色羽毛球', sub: '還原影片！抓準力道丟球讓豆花撿回來', best: state.stats.bestFetch },
        { id: 'catch', icon: 'food_churu', name: '天降零食大作戰', sub: '左右移動接小魚乾與肉泥，閃開酸檸檬', best: state.stats.bestCatch },
        { id: 'wand', icon: 'teaser_wand', name: '逗貓棒節奏拍拍', sub: '等逗貓棒滑進黃框精準出爪連擊！', best: state.stats.bestWand },
      ];
      games.forEach(gm => {
        const card = document.createElement('div');
        card.className = 'item-card';
        const cvs = document.createElement('canvas');
        cvs.width = 34; cvs.height = 34; cvs.className = 'item-icon-canvas';
        renderIconToCanvas(cvs, gm.icon, 2);

        const info = document.createElement('div');
        info.className = 'item-info';
        info.innerHTML = `<div class="item-name">${gm.name}</div><div class="item-sub">${gm.sub}${gm.best ? `（最高 ${gm.best}）` : ''}</div>`;

        const btn = document.createElement('button');
        btn.className = 'item-btn';
        btn.textContent = '開玩';
        btn.onclick = (e) => { e.stopPropagation(); startMiniGame(gm.id); };

        card.append(cvs, info, btn);
        card.onclick = () => startMiniGame(gm.id);
        overlayBody.appendChild(card);
      });
    } else if (type === 'shop') {
      overlayTitle.textContent = `🎁 經驗值兌換佈置（★ ${state.xp} XP）`;
      FURNITURE.forEach(f => {
        const owned = state.ownedFurniture.includes(f.id);
        const equipped = state.equippedFurniture.includes(f.id);
        const canUnlock = !owned && state.xp >= f.reqXp;
        const card = document.createElement('div');
        card.className = 'item-card';
        const info = document.createElement('div');
        info.className = 'item-info';
        info.innerHTML = `<div class="item-name">${f.name}</div><div class="item-sub">${f.desc}</div>`;

        const btn = document.createElement('button');
        btn.className = 'item-btn' + (owned ? (equipped ? ' equipped' : '') : (canUnlock ? ' buy' : ''));
        btn.textContent = owned ? (equipped ? '擺放中' : '擺出來') : (canUnlock ? '免費換!' : `需${f.reqXp}XP`);
        if (!owned && !canUnlock) btn.disabled = true;
        btn.onclick = (e) => {
          e.stopPropagation();
          if (!owned) {
            if (state.xp < f.reqXp) return;
            state.ownedFurniture.push(f.id);
            state.equippedFurniture.push(f.id);
            window.SFX.coin();
            showSpeech('★ 用經驗值換到「' + f.name + '」！', 2.8);
          } else {
            if (equipped) state.equippedFurniture = state.equippedFurniture.filter(id => id !== f.id);
            else state.equippedFurniture.push(f.id);
            window.SFX.click();
          }
          saveState();
          updateHUD();
          openOverlay('shop');
        };
        card.append(info, btn);
        overlayBody.appendChild(card);
      });
    } else if (type === 'care') {
      overlayTitle.textContent = '🌙 睡眠、健康與日常互動';
      const actions = [
        {
          name: state.isSleeping ? '☀ 開燈叫醒豆花' : '🌙 關燈哄豆花睡覺',
          sub: state.isSleeping ? '豆花正在碗裡呼呼大睡恢復體力' : '關燈可快速回復體力，晚上豆花也會想睡',
          btn: state.isSleeping ? '開燈' : '關燈',
          fn: toggleSleep
        },
        {
          name: '💊 感冒看醫生',
          sub: state.isSick ? '豆花發燒戴冰袋了！快點治療' : '豆花目前健健康康喔！',
          btn: state.isSick ? '治療!' : '健康',
          fn: cureDouhua
        },
        {
          name: '🌿 看看窗外小生物',
          sub: '吸引小鳥、壁虎、蝴蝶或蜻蜓來窗邊讓豆花看！',
          btn: '看窗外',
          fn: () => { closeOverlay(); spawnWindowCritter(true); }
        },
        {
          name: '🐾 豆花翻肚／躺平／討乾乾',
          sub: '切換影片裡的躺著睜眼、閉眼、翻肚或喵喵討乾乾',
          btn: '切換',
          fn: () => {
            closeOverlay();
            const poses = ['adult_belly_up', 'adult_lie_open', 'adult_lie_closed', 'adult_beg_kibble'];
            idlePose = poses[(poses.indexOf(idlePose) + 1) % poses.length];
            unlockDex(idlePose);
            if (idlePose === 'adult_beg_kibble') window.SFX.meow();
            else window.SFX.purr();
            showSpeech(
              idlePose === 'adult_belly_up' ? '豆花翻肚肚啦！點螢幕摸摸～' :
              idlePose === 'adult_lie_open' ? '躺著不動・眼睛睜大發呆中' :
              idlePose === 'adult_lie_closed' ? '躺著不動・眼睛閉上好放鬆' :
              '喵喵！豆花舉手討乾乾！', 3
            );
          }
        }
      ];
      if (state.isAway) {
        actions.unshift({
          name: '🐟 拿乾乾呼喚豆花回家',
          sub: '豆花跑去鄰居家蹭飯了！快叫她回來',
          btn: '呼喚!',
          fn: () => { callDouhuaHome(); closeOverlay(); }
        });
      }
      actions.forEach(a => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `<div class="item-info"><div class="item-name">${a.name}</div><div class="item-sub">${a.sub}</div></div>`;
        const btn = document.createElement('button');
        btn.className = 'item-btn';
        btn.textContent = a.btn;
        btn.onclick = (e) => { e.stopPropagation(); a.fn(); };
        card.appendChild(btn);
        card.onclick = a.fn;
        overlayBody.appendChild(card);
      });
    } else if (type === 'dex') {
      overlayTitle.textContent = `📖 豆花圖鑑 (${state.unlockedDex.length}/${DEX_ENTRIES.length})`;
      const nextXp = state.stage < 2 ? STAGE_XP[state.stage + 1] : state.xp;
      const pct = state.stage < 2 ? Math.min(100, Math.round((state.xp / nextXp) * 100)) : 100;

      const summary = document.createElement('div');
      summary.className = 'setting-group';
      summary.innerHTML = `
        <div class="stat-row"><span class="stat-label">成長階段</span><span>${STAGE_NAMES[state.stage]} (★ ${state.xp} XP)</span></div>
        <div class="stat-row" style="margin-top:4px;"><span class="stat-label">成長進度</span><div class="stat-track"><div class="stat-fill" style="width:${pct}%;background:#E6DE48;"></div></div></div>
        <div class="item-sub" style="margin-top:6px;">⏱ 陪伴時間：${formatPlayTime(state.playSeconds)} ｜ 💖 親密：${state.affection} ｜ ✨ 木棒按摩：${state.stats.woodMassages}次</div>
        <div class="item-sub">窗外已見：${CRITTERS.map(c => state.seenCritters.includes(c.id) ? c.emoji + c.name.slice(-2) : '❓').join(' ')}</div>
      `;
      overlayBody.appendChild(summary);

      const grid = document.createElement('div');
      grid.className = 'dex-grid';
      DEX_ENTRIES.forEach(entry => {
        const unlocked = state.unlockedDex.includes(entry.id);
        const card = document.createElement('div');
        card.className = 'dex-card' + (unlocked ? '' : ' locked');
        const c = document.createElement('canvas');
        c.width = 40; c.height = 40; c.className = 'dex-canvas';
        renderDouhuaToCanvas(c, entry.id);
        const lbl = document.createElement('div');
        lbl.className = 'dex-name';
        lbl.textContent = unlocked ? entry.name : '???';
        card.append(c, lbl);
        grid.appendChild(card);
      });
      overlayBody.appendChild(grid);
    } else if (type === 'settings') {
      overlayTitle.textContent = '⚙ 豆花掌機設定';

      const g1 = document.createElement('div');
      g1.className = 'setting-group';
      g1.innerHTML = `<div class="setting-label">🎨 機殼配色</div>`;
      const row1 = document.createElement('div');
      row1.className = 'swatch-row';
      [
        { id: 'douhua', name: '豆花橘白', bg: '#FFF8EC' },
        { id: 'strawberry', name: '草莓牛奶', bg: '#FFD6E0' },
        { id: 'mint', name: '薄荷蘇打', bg: '#C4F1E5' },
        { id: 'jelly', name: '果凍紫', bg: '#D7C6FA' },
      ].forEach(th => {
        const b = document.createElement('button');
        b.className = 'swatch-btn';
        b.style.background = th.bg;
        b.textContent = (state.settings.theme === th.id ? '✓ ' : '') + th.name;
        b.onclick = () => {
          state.settings.theme = th.id;
          applyTheme();
          window.SFX.click();
          saveState();
          openOverlay('settings');
        };
        row1.appendChild(b);
      });
      g1.appendChild(row1);
      overlayBody.appendChild(g1);

      const g2 = document.createElement('div');
      g2.className = 'setting-group';
      g2.innerHTML = `<div class="setting-label">🔧 顯示、音效與時間節奏</div>`;
      const row2 = document.createElement('div');
      row2.className = 'row-btns';

      const makeToggle = (label, active, onClick) => {
        const b = document.createElement('button');
        b.className = 'small-action-btn' + (active ? ' active' : '');
        b.textContent = label;
        b.onclick = () => { onClick(); window.SFX.click(); saveState(); openOverlay('settings'); };
        return b;
      };

      row2.append(
        makeToggle(state.settings.sound ? '🔊 音效開' : '🔇 音效關', state.settings.sound, () => {
          state.settings.sound = !state.settings.sound;
          window.SFX.enabled = state.settings.sound;
        }),
        makeToggle(state.settings.grid ? '▦ 像素格線開' : '□ 格線關', state.settings.grid, () => {
          state.settings.grid = !state.settings.grid;
        }),
        makeToggle(state.settings.paused ? '⏸ 貓保母託管中' : '▶ 時間運作中', state.settings.paused, () => {
          state.settings.paused = !state.settings.paused;
        }),
        makeToggle(state.settings.speedMult === 1 ? '⏱ 緊湊(1x)' : '⏩ 快速(5x)', state.settings.speedMult > 1, () => {
          state.settings.speedMult = state.settings.speedMult === 1 ? 5 : 1;
        })
      );
      g2.appendChild(row2);
      overlayBody.appendChild(g2);

      const g3 = document.createElement('div');
      g3.className = 'setting-group';
      g3.innerHTML = `<div class="setting-label">🐾 階段試玩切換 & 存檔</div>`;
      const row3 = document.createElement('div');
      row3.className = 'row-btns';

      STAGE_NAMES.forEach((sn, idx) => {
        const b = document.createElement('button');
        b.className = 'small-action-btn' + (state.stage === idx ? ' active' : '');
        b.textContent = sn;
        b.onclick = () => {
          state.stage = idx;
          state.xp = Math.max(state.xp, STAGE_XP[idx]);
          if (idx === 1) unlockDex('teen_idle');
          if (idx === 2) unlockDex('adult_bowl_happy');
          window.SFX.confirm();
          saveState();
          updateHUD();
          openOverlay('settings');
        };
        row3.appendChild(b);
      });

      const resetBtn = document.createElement('button');
      resetBtn.className = 'small-action-btn';
      resetBtn.style.background = '#FFD4D4';
      resetBtn.textContent = '🔄 重新領養';
      resetBtn.onclick = () => {
        if (confirm('確定要重新開始領養幼貓豆花嗎？')) {
          state = createDefaultState();
          applyTheme();
          saveState();
          updateHUD();
          closeOverlay();
          showSpeech('歡迎新領養的小奶貓豆花！', 3.5);
        }
      };
      row3.appendChild(resetBtn);
      g3.appendChild(row3);
      overlayBody.appendChild(g3);
    }
  }

  function closeOverlay() {
    activeOverlay = null;
    overlayEl.classList.remove('open');
  }

  function triggerMenuByIndex(idx) {
    selectedMenuIdx = idx;
    updateMenuSelection();
    window.SFX.click();
    const map = ['feed', 'groom', 'clean', 'games', 'shop', 'care', 'dex', 'settings'];
    const act = map[idx];
    if (act === 'clean') {
      closeOverlay();
      cleanLitter();
    } else {
      openOverlay(act);
    }
  }

  function updateMenuSelection() {
    menuButtons.forEach((b, i) => {
      b.classList.toggle('selected', i === selectedMenuIdx);
    });
  }

  function applyTheme() {
    document.body.className = state.settings.theme === 'douhua' ? '' : 'theme-' + state.settings.theme;
    window.SFX.enabled = state.settings.sound;
  }

  function updateHUD() {
    document.getElementById('stageBadge').textContent = STAGE_NAMES[state.stage];
    document.getElementById('xpBadge').textContent = '★ XP ' + state.xp;

    const setBar = (id, val) => {
      const r = Math.round(val);
      document.getElementById('val' + id).textContent = r;
      document.getElementById('bar' + id).style.width = r + '%';
    };
    setBar('Hunger', state.hunger);
    setBar('Mood', state.mood);
    setBar('Clean', state.clean);
    setBar('Energy', state.energy);

    document.getElementById('iconClean').classList.toggle('alert', state.poops > 0);
    document.getElementById('iconCare').classList.toggle('alert', state.isSick || state.isAway);
  }

  // ======== INPUT HANDLERS ========
  menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (miniGame) return;
      triggerMenuByIndex(Number(btn.dataset.idx));
    });
  });

  document.getElementById('overlayClose').addEventListener('click', () => {
    window.SFX.cancel();
    closeOverlay();
  });

  document.getElementById('btnA').addEventListener('click', () => {
    if (miniGame) { handleMiniGameAction('A'); return; }
    if (activeOverlay) { window.SFX.cancel(); closeOverlay(); return; }
    selectedMenuIdx = (selectedMenuIdx + 1) % 8;
    updateMenuSelection();
    window.SFX.click();
  });

  document.getElementById('btnB').addEventListener('click', () => {
    if (miniGame) { handleMiniGameAction('B'); return; }
    if (activeOverlay) { window.SFX.click(); return; }
    triggerMenuByIndex(selectedMenuIdx);
  });

  document.getElementById('btnC').addEventListener('click', () => {
    if (miniGame) { handleMiniGameAction('C'); return; }
    if (activeOverlay) {
      window.SFX.cancel();
      closeOverlay();
    } else {
      selectedMenuIdx = (selectedMenuIdx + 7) % 8;
      updateMenuSelection();
      window.SFX.click();
    }
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE;

    if (miniGame) {
      if (miniGame.kind === 'catch') handleMiniGameAction(x < 80 ? 'A' : 'C');
      else handleMiniGameAction('B');
      return;
    }

    if (x >= 92 && x <= 150 && y >= 10 && y <= 60) {
      if (!activeCritter) {
        spawnWindowCritter(true);
      } else {
        window.SFX.purr();
        state.mood = clamp(state.mood + 6);
        addXP(6);
        spawnParticle(120, 32, activeCritter.emoji + ' 滿足+6', '#2980B9');
        updateHUD();
      }
      return;
    }

    petDouhua();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (miniGame && miniGame.kind === 'catch') { miniGame.moveDir = -1; return; }
      document.getElementById('btnA').click();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (miniGame && miniGame.kind === 'catch') { miniGame.moveDir = 1; return; }
      document.getElementById('btnC').click();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      document.getElementById('btnB').click();
    } else if (e.key === 'Escape') {
      if (activeOverlay) closeOverlay();
      else if (miniGame) handleMiniGameAction('A');
    }
  });

  window.addEventListener('keyup', (e) => {
    if (miniGame && miniGame.kind === 'catch') {
      if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) miniGame.moveDir = 0;
    }
  });

  // ======== MAIN LOOP ========
  let lastNow = performance.now();
  let saveTimer = 0;

  function loop(now) {
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    frameTick += dt * 10;
    animFrame = Math.floor(frameTick / 4.8) % 2;

    applyElapsedSeconds(dt, false);

    if (actionAnim) {
      actionAnim.timer += dt;
      if (actionAnim.timer >= actionAnim.duration) actionAnim = null;
    }

    if (!miniGame && !state.isSleeping && !state.isSick && !state.isAway && !actionAnim) {
      idleTimer += dt;
      if (idleTimer >= nextIdleSwitch) {
        idleTimer = 0;
        nextIdleSwitch = 7 + Math.random() * 7;
        pickNextIdlePose();
      }

      if (activeCritter) {
        activeCritter.timer -= dt;
        activeCritter.x += activeCritter.vx * dt;
        activeCritter.y += activeCritter.vy * dt;
        if (activeCritter.id === 'critter_gecko') {
          if (activeCritter.y < 16 || activeCritter.y > 42) activeCritter.vy *= -1;
        } else {
          if (activeCritter.x > 144) activeCritter.x = 88;
          if (activeCritter.y < 14 || activeCritter.y > 38) activeCritter.vy *= -1;
        }
        if (activeCritter.timer <= 0) {
          activeCritter = null;
          critterCooldown = 25 + Math.random() * 25;
        }
      } else {
        critterCooldown -= dt;
        if (critterCooldown <= 0) spawnWindowCritter(false);
      }
    }

    if (speechBubble) {
      speechBubble.timer -= dt;
      if (speechBubble.timer <= 0) speechBubble = null;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].y += particles[i].vy * dt;
      particles[i].life -= dt;
      if (particles[i].life <= 0) particles.splice(i, 1);
    }

    if (miniGame) updateMiniGame(dt);

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    if (miniGame) drawMiniGameScene();
    else drawMainScene();
    drawParticlesAndGrid();

    saveTimer += dt;
    if (saveTimer >= 1.5) {
      saveTimer = 0;
      updateHUD();
      saveState();
    }

    requestAnimationFrame(loop);
  }

  // ======== BOOTSTRAP ========
  applyTheme();
  const offlineSec = Math.max(0, (Date.now() - (state.lastTick || Date.now())) / 1000);
  if (offlineSec > 60) applyElapsedSeconds(offlineSec, true);
  updateMenuSelection();
  updateHUD();
  showSpeech('點我摸摸，或點窗戶看小生物喔～', 4);
  requestAnimationFrame(loop);
})();
