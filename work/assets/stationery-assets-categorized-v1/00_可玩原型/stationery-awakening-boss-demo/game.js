const CANVAS_WIDTH = 1024;
const CANVAS_HEIGHT = 576;
const GROUND_Y = 500;
const HUB_GROUND_Y = 478;
const LEFT_BOUND = 40;
const RIGHT_BOUND = 982;
const JUMP_VELOCITY = -800;
const ATTACK_REACH = 142;
const ATTACK_ACTIVE_FRAMES = {
  1: new Set([0, 1, 2, 3]),
  2: new Set([0, 1, 2]),
};
const ATTACK_MOVE_SPEED = 285;
const ATTACK_MOVE_ACCELERATION = 2600;
const ATTACK_SLASH_DURATION = 0.2;
const ATTACK_THRUST_DURATION = 0.16;
const ATTACK_COMBO_WINDOW = 0.24;
const LEAP_TELL = 0.5;
const LEAP_FLIGHT = 1.0;
const LEAP_IMPACT = 0.28;
const LEAP_RECOVERY = 0.48;
const FOCUS_HEAL_TIME = 0.82;
const SPELL_TAP_TIME = 0.34;
const SPELL_DAMAGE = 6;
const SPELL_SPEED = 880;
const SPELL_LIFETIME = 0.78;
const EXERCISE_WORLD_WIDTH = 2032;
const EXERCISE_GROUND_Y = 504;
const CHAPTER2_WORLD_WIDTH = 3456;
const CHAPTER2_GROUND_Y = 500;
const CHAPTER2_CHECKPOINT_X = 2118;
const CHAPTER2_CHECKPOINT_Y = 396;
const CORRECTION_BOSS_MAX_HP = 120;
const CORRECTION_LEFT_BOUND = 74;
const CORRECTION_RIGHT_BOUND = 950;
const CORRECTION_PACING = Object.freeze({
  1: Object.freeze({
    openingIdle: 1.35,
    idle: 1.05,
    thrustTell: 0.58,
    thrustDash: 0.21,
    thrustRecover: 0.82,
    rebound: 0.34,
    hookTell: 0.64,
    hookFlight: 0.74,
    hookImpact: 0.32,
    hookRecover: 0.86,
    circleTell: 0.82,
    circleImpact: 0.34,
    circleRecover: 0.78,
  }),
  2: Object.freeze({
    openingIdle: 1.0,
    idle: 0.84,
    thrustTell: 0.46,
    thrustDash: 0.18,
    thrustRecover: 0.7,
    rebound: 0.28,
    hookTell: 0.52,
    hookFlight: 0.64,
    hookImpact: 0.32,
    hookRecover: 0.72,
    sprayTell: 0.7,
    sprayRelease: 1.0,
    sprayRecover: 0.76,
    circleTell: 0.66,
    circleImpact: 0.34,
    circleRecover: 0.66,
  }),
});
const CHAPTER2_PLATFORMS = Object.freeze([
  { x: 0, y: 500, width: 3456, height: 76, kind: "paper" },
  { x: 390, y: 410, width: 250, height: 24, kind: "ruler" },
  { x: 690, y: 336, width: 188, height: 28, kind: "notebook" },
  { x: 920, y: 410, width: 270, height: 24, kind: "paper" },
  { x: 1270, y: 420, width: 250, height: 24, kind: "ruler" },
  { x: 1485, y: 344, width: 185, height: 28, kind: "sticky" },
  { x: 1705, y: 276, width: 224, height: 28, kind: "notebook" },
  { x: 1980, y: CHAPTER2_CHECKPOINT_Y, width: 280, height: 24, kind: "checkpoint" },
  { x: 2325, y: 420, width: 178, height: 24, kind: "paper" },
  { x: 2510, y: 350, width: 186, height: 26, kind: "ruler" },
  { x: 2710, y: 286, width: 220, height: 28, kind: "notebook" },
  { x: 2965, y: 396, width: 216, height: 24, kind: "sticky" },
]);
const CHAPTER2_HAZARDS = Object.freeze([
  { x: 1340, width: 122 },
  { x: 2420, width: 92 },
]);
const CHAPTER2_FRAGMENTS = Object.freeze([
  { id: "margin-a", x: 786, y: 288 },
  { id: "margin-b", x: 1818, y: 226 },
  { id: "margin-c", x: 2816, y: 238 },
]);
const CHAPTER2_LORE = Object.freeze([
  {
    id: "crossed-answer",
    x: 1035,
    name: "被划掉的答案",
    role: "批改页残句",
    lines: ["“过程正确，格式错误。”红线压在铅笔字上，却没有解释哪里错了。"],
  },
  {
    id: "quiet-note",
    x: 2195,
    name: "夹桥留言",
    role: "回回留下的便签",
    lines: ["桥会弯，纸会皱。只要还能把两边连起来，就不算坏掉。"],
  },
  {
    id: "red-rule",
    x: 3025,
    name: "红色批注",
    role: "未署名的规则",
    lines: ["“每一道题都应当抵达同一个答案。”末尾的句号，被墨水涂成了一扇门。"],
  },
]);
const DEFAULT_STORY_PROGRESS = Object.freeze({
  postArcWelcomed: false,
  lessonStage: 0,
  spellUnlocked: false,
  trainingComplete: false,
  redRouteOpen: false,
  chapter2Visited: false,
  chapter2Fragments: [],
  chapter2GateSeen: false,
  chapter2CheckpointActive: false,
  correctionBossDefeated: false,
});

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const overlay = document.querySelector("#gameOverlay");
const overlayChapter = document.querySelector("#overlayChapter");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const overlayButton = document.querySelector("#overlayButton");
const overlayPortrait = document.querySelector("#overlayPortrait");
const overlayPortraitCanvas = document.querySelector("#overlayPortraitCanvas");
const overlayPortraitContext = overlayPortraitCanvas.getContext("2d");
const restartButton = document.querySelector("#restartButton");
const returnHubButton = document.querySelector("#returnHubButton");
const gameStatus = document.querySelector("#gameStatus");
const gameStage = document.querySelector("#gameStage");
const locationLine = document.querySelector("#locationLine");
const ruleLine = document.querySelector("#ruleLine");
const hubDialogue = document.querySelector("#hubDialogue");
const dialogueName = document.querySelector("#dialogueName");
const dialogueRole = document.querySelector("#dialogueRole");
const dialogueText = document.querySelector("#dialogueText");
const dialogueNext = document.querySelector("#dialogueNext");
const interactButton = document.querySelector(".interact-button");
const attackButton = document.querySelector(".attack-button");
const focusButton = document.querySelector(".focus-button");

ctx.imageSmoothingEnabled = false;
overlayPortraitContext.imageSmoothingEnabled = false;

const COLORS = {
  charcoal: "#2c3033",
  graphite: "#707472",
  paper: "#f5e2bd",
  paperLight: "#fffaf0",
  teal: "#488f94",
  tealLight: "#76afb0",
  amber: "#d58931",
  terracotta: "#8f5142",
  danger: "#cf5949",
};

const assets = {};
let phase = "loading";
let lastTimestamp = 0;
let statusTimer = 0;
let hitStop = 0;
let cameraShake = 0;
let bossFrozen = false;
let circleTrails = [];
let particles = [];
let overlayAction = null;
let hubConversation = null;
let hubMotionTime = 0;
let bossIntroIndex = 0;
let bossOutroIndex = 0;
let outroGapProgress = 0;
let bossFightWasRematch = false;
let blankWaves = [];
let impactBursts = [];
let trainingTargetHit = false;
let trainingFinishTimer = 0;
let redInkProgress = 0;
let debugAttackPose = null;
let exerciseCameraX = 0;
let exerciseTime = 0;
let chapter2CameraX = 0;
let chapter2CheckpointX = 126;
let chapter2Time = 0;
let chapter2Resting = false;
let chapter2RestTime = 0;
let chapter2SavePulse = 0;
let chapter2SaveNotice = 0;
let correctionBoss = null;
let correctionMarks = [];
let correctionInkSpills = [];
let correctionIntroIndex = 0;
let correctionOutroIndex = 0;
let correctionTime = 0;
let correctionBossFrozen = false;
let lastDefeatWasCorrection = false;
let debugGodMode = false;
let audioContext = null;
let audioNoiseBuffer = null;
const STORY_STORAGE_KEY = "stationery-awakening-arc-defeated";
const PROGRESSION_STORAGE_KEY = "stationery-awakening-post-arc-progress";
let arcDefeated = readArcDefeated();
let storyProgress = readStoryProgress();
if (storyProgress.chapter2CheckpointActive) chapter2CheckpointX = CHAPTER2_CHECKPOINT_X;
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
    const sampleCount = Math.ceil(audioContext.sampleRate * 0.4);
    audioNoiseBuffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
    const data = audioNoiseBuffer.getChannelData(0);
    for (let index = 0; index < sampleCount; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().then(() => updateStatus(true)).catch(() => {});
  }
  return audioContext;
}

function playTone({
  type = "sine",
  frequency = 220,
  endFrequency = frequency,
  duration = 0.1,
  gain = 0.05,
  delay = 0,
}) {
  const audio = ensureAudio();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.012, duration * 0.2));
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoise({
  duration = 0.08,
  gain = 0.04,
  filterType = "bandpass",
  frequency = 1400,
  endFrequency = frequency,
  q = 0.8,
  delay = 0,
}) {
  const audio = ensureAudio();
  if (!audio || !audioNoiseBuffer) return;
  const start = audio.currentTime + delay;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const volume = audio.createGain();
  source.buffer = audioNoiseBuffer;
  filter.type = filterType;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(Math.max(40, frequency), start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.008, duration * 0.18));
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(volume).connect(audio.destination);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playAttackSwingSound(step = 1) {
  if (step === 2) {
    playNoise({ duration: 0.072, gain: 0.038, frequency: 4700, endFrequency: 1350, q: 1.5 });
    playTone({ type: "square", frequency: 760, endFrequency: 390, duration: 0.055, gain: 0.013 });
    return;
  }
  playNoise({ duration: 0.115, gain: 0.04, frequency: 2800, endFrequency: 520, q: 1.15 });
  playTone({ type: "triangle", frequency: 540, endFrequency: 170, duration: 0.095, gain: 0.022 });
}

function playMeleeImpactSound(kind = "melee") {
  playNoise({ duration: 0.075, gain: 0.045, filterType: "lowpass", frequency: 1150, endFrequency: 360 });
  if (kind === "melee_thrust") {
    playTone({ type: "triangle", frequency: 260, endFrequency: 105, duration: 0.065, gain: 0.04 });
  } else {
    playTone({ type: "sine", frequency: 145, endFrequency: 62, duration: 0.1, gain: 0.06 });
  }
}

function playBlankWaveCastSound() {
  playNoise({ duration: 0.18, gain: 0.045, frequency: 720, endFrequency: 3600, q: 0.72 });
  playTone({ type: "triangle", frequency: 160, endFrequency: 620, duration: 0.17, gain: 0.055 });
  playTone({ type: "sine", frequency: 92, endFrequency: 58, duration: 0.2, gain: 0.07 });
}

function playBlankWaveImpactSound() {
  playNoise({ duration: 0.16, gain: 0.085, filterType: "lowpass", frequency: 1650, endFrequency: 180 });
  playTone({ type: "sine", frequency: 118, endFrequency: 42, duration: 0.2, gain: 0.12 });
  playTone({ type: "square", frequency: 520, endFrequency: 130, duration: 0.105, gain: 0.024, delay: 0.008 });
}

const BOSS_INTRO_DIALOGUE = [
  {
    speaker: "弧",
    line: "……别踩那条线。还差最后一段，这个圆就完整了。",
  },
  {
    speaker: "余白",
    line: "它已经画到第三排的路上了。再转下去，大家回家的路会被圈住。",
  },
  {
    speaker: "弧",
    line: "方格、页边、标准答案……你们总爱替线规定终点。圆不需要终点。",
  },
  {
    speaker: "余白",
    line: "没有终点，不代表可以碾过别人留下的痕迹。",
  },
  {
    speaker: "弧",
    line: "那就来吧，橡皮。让我看看你的“余白”，能不能容下一个画错的圆。",
  },
];

const BOSS_REMATCH_DIALOGUE = [
  {
    speaker: "弧",
    line: "缺口还在。来吧——这次只是重画记忆，不会再圈住任何人的路。",
  },
];

const BOSS_REMATCH_OUTRO_DIALOGUE = [
  {
    speaker: "弧",
    line: "缺口还在。看来这段记忆没有把路重新圈住。",
  },
  {
    speaker: "余白",
    line: "那就把它留在这里吧。想再练习时，我们再回来。",
    button: "返回第三排",
  },
];

const BOSS_OUTRO_DIALOGUE = [
  {
    speaker: "弧",
    line: "……还差最后一段。让我把它画完。",
  },
  {
    speaker: "余白",
    line: "不。它已经够完整了。",
  },
  {
    speaker: "弧",
    line: "那就擦掉吧。败线没有留下的必要。",
  },
  {
    speaker: "余白",
    line: "我只擦掉一小段。",
    button: "擦开缺口",
  },
  {
    speaker: "弧",
    line: "……为什么？",
  },
  {
    speaker: "余白",
    line: "圆有了缺口，大家才能走出去。",
  },
  {
    speaker: "弧",
    line: "原来不完整，也能通向别处。",
  },
  {
    speaker: "弧",
    line: "带我回第三排吧。以后，我替你把走过的战斗重新画出来。",
    button: "一起回去",
  },
];

const CORRECTION_INTRO_DIALOGUE = [
  {
    speaker: "改",
    line: "停在红线外。三片被划掉的页角，只能证明你擅自拼回了错误。",
  },
  {
    speaker: "余白",
    line: "它们不是错误，只是被你划掉以后，没人再看见过程。",
  },
  {
    speaker: "改",
    line: "批改不需要过程。相同的题，应当抵达相同的答案。",
  },
  {
    speaker: "余白",
    line: "如果只允许一个答案，这条走廊为什么还要有这么多路？",
  },
  {
    speaker: "改",
    line: "因为多余的路，正等着我逐条订正。过来——让我在你身上落下最后一笔。",
  },
];

const CORRECTION_OUTRO_DIALOGUE = [
  {
    speaker: "改",
    line: "为什么不把我擦掉？我是挡住出口的那道批注。",
  },
  {
    speaker: "余白",
    line: "我只擦开封条。至于你的字，要不要留下，应该由你自己决定。",
  },
  {
    speaker: "改",
    line: "……原来订正，也可以只改一部分。",
  },
  {
    speaker: "改",
    line: "门后还有更多被判错的页面。拿着这枚笔帽吧——它能让红墨先显出真正的落点。",
  },
  {
    speaker: "余白",
    line: "那就一起去看看。先看清，再决定什么需要被改。",
  },
];

const POST_ARC_WELCOME_SCENE = [
  {
    npcId: "xiaoqian",
    name: "小签",
    role: "折角便签 · 记事员",
    line: "今天的记录是：余白击败了弧……不对。应该是：余白把弧带回了家。",
  },
  {
    npcId: "tuantuan",
    name: "团团",
    role: "圆橡皮 · 灯边摊主",
    line: "回来就好。新来的大个子，往里站一点——我们还能给你留个位置。",
  },
  {
    npcId: "arc",
    name: "弧",
    role: "钢制圆规 · 记忆绘图员",
    line: "我会给每个圆留一道缺口，也会尽量……不挡住大家回家的路。",
  },
  {
    npcId: "quejiao",
    name: "缺角",
    role: "碎角橡皮 · 修补匠",
    line: "先别急着休息。团团盯着你身上的橡皮屑看了半天，它好像想到了什么。",
  },
];

const RED_INK_REVEAL_SCENE = [
  {
    npcId: "xiaoqian",
    name: "小签",
    role: "折角便签 · 记事员",
    line: "等等……练习册边缘渗进来的不是夕阳，是红墨水。",
  },
  {
    npcId: "arc",
    name: "弧",
    role: "钢制圆规 · 记忆绘图员",
    line: "这道笔迹来自批改页。它把我留下的缺口标成了“错误”。",
  },
  {
    npcId: "huihui",
    name: "回回",
    role: "弯回形针 · 桥匠",
    line: "我会把通往页边的桥接好。等你准备好了，我们去看看是谁只允许一种答案。",
  },
];

const HUB_NPCS = [
  {
    id: "adun",
    name: "阿钝",
    role: "铅笔头 · 守桌人",
    x: 476,
    ground: 462,
    sprite: { x: 440, y: 380, width: 68, height: 90 },
    motion: "pencil_nod",
    phase: 0.2,
    lines: [
      "笔尖变钝，不等于写不下去。坐一会儿吧，夕阳还没收走这张桌子。",
      "那本练习册的圆规又醒了？回来时告诉我，这次它画出了什么。",
    ],
  },
  {
    id: "tuantuan",
    name: "团团",
    role: "圆橡皮 · 灯边摊主",
    x: 526,
    ground: 466,
    sprite: { x: 500, y: 414, width: 52, height: 58 },
    motion: "soft_breathe",
    phase: 1.1,
    lines: [
      "我把今天掉下来的橡皮屑烤成了小饼……只是看起来像，不能真的吃。",
      "你要是被擦掉一点，就回来靠着灯坐会儿。我们会给你留位置。",
    ],
  },
  {
    id: "quejiao",
    name: "缺角",
    role: "碎角橡皮 · 修补匠",
    x: 614,
    ground: 466,
    sprite: { x: 586, y: 416, width: 56, height: 56 },
    motion: "chipped_hop",
    phase: 2.4,
    lines: [
      "这个缺口不是伤疤，是我从桌缝里逃出来时留下的门。",
      "要修纸套就找我。歪一点也没关系，能用就是好东西。",
    ],
  },
  {
    id: "lengleng",
    name: "棱棱",
    role: "三角橡皮 · 路线员",
    x: 666,
    ground: 466,
    sprite: { x: 638, y: 412, width: 56, height: 60 },
    motion: "corner_think",
    phase: 0.8,
    lines: [
      "三条边，三条退路。我已经把去练习册的最短路线画好了。",
      "别总往角落退。圆规跳起来时，中央才是你的地方。",
    ],
  },
  {
    id: "huihui",
    name: "回回",
    role: "弯回形针 · 桥匠",
    x: 730,
    ground: 464,
    sprite: { x: 700, y: 400, width: 58, height: 72 },
    motion: "spring_bounce",
    phase: 1.8,
    lines: [
      "我不需要被掰直。弯着，才能把两张分开的纸连在一起。",
      "这座桥吱呀响，但它认识每个回家的人。",
    ],
  },
  {
    id: "xiaoqian",
    name: "小签",
    role: "折角便签 · 记事员",
    x: 784,
    ground: 466,
    sprite: { x: 756, y: 416, width: 54, height: 56 },
    motion: "paper_sway",
    phase: 3.1,
    lines: [
      "我替大家记住今天发生的小事。比如——你回来了。",
      "如果明天字迹变淡，我会再写一遍你的名字。",
    ],
  },
];

const ARC_HUB_NPC = {
  id: "arc",
  name: "弧",
  role: "钢制圆规 · 记忆绘图员",
  x: 838,
  ground: 470,
  render: "boss_sheet",
  motion: "compass_rest",
  phase: 2.2,
  lines: [
    "我试着给每个圆留一道缺口。风从那里进来，回回说——这样也算一座门。",
    "想再走一遍那场战斗，就去右边碰一下回忆之圆。我会把旧轨迹画得和记忆里一样。",
  ],
};

const HUB_NPCS_WITH_ARC = [...HUB_NPCS, ARC_HUB_NPC];

const HUB_EXIT = {
  id: "exercise-book",
  name: "夕照练习册",
  role: "圆规「弧」正在等待",
  x: 910,
};

const HUB_CHAPTER2_EXIT = {
  id: "red-ink-corridor",
  name: "夕照页边",
  role: "通往红墨走廊的过渡页",
  x: 966,
};

function readArcDefeated() {
  try {
    return window.localStorage.getItem(STORY_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function readStoryProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESSION_STORAGE_KEY) || "{}");
    return {
      ...DEFAULT_STORY_PROGRESS,
      ...saved,
      chapter2Fragments: Array.isArray(saved.chapter2Fragments)
        ? saved.chapter2Fragments.filter((id) => CHAPTER2_FRAGMENTS.some((fragment) => fragment.id === id))
        : [],
    };
  } catch {
    return { ...DEFAULT_STORY_PROGRESS };
  }
}

function saveStoryProgress(patch = {}) {
  storyProgress = { ...storyProgress, ...patch };
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(storyProgress));
  } catch {
    // The chapter remains playable in memory when storage is unavailable.
  }
  syncSceneChrome();
  updateStatus(true);
}

function resetStoryProgress() {
  storyProgress = { ...DEFAULT_STORY_PROGRESS };
  chapter2CheckpointX = 126;
  try {
    window.localStorage.removeItem(PROGRESSION_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

function setArcDefeated(value) {
  arcDefeated = value;
  try {
    if (value) window.localStorage.setItem(STORY_STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORY_STORAGE_KEY);
  } catch {
    // The story still works in memory when storage is unavailable.
  }
  if (!value) resetStoryProgress();
}

function lessonGuide() {
  if (!arcDefeated || !storyProgress.postArcWelcomed) return "";
  if (storyProgress.correctionBossDefeated) return "订正页已经打开 · 红笔「改」的笔帽会让危险落点先闪白";
  if (storyProgress.chapter2GateSeen) return "朱批封条已经松开 · 红墨走廊深处传来新的落笔声";
  if (storyProgress.redRouteOpen) return "夕照练习册页边已经开放 · 穿过过渡页即可进入第二章";
  if (storyProgress.trainingComplete) return "红墨正在练习册边缘聚拢……";
  if (storyProgress.spellUnlocked) return "轻按 K 释放留白波 · 擦开左侧练习纸上的铅笔线";
  if (storyProgress.lessonStage === 0) return "团团好像发现了聚集的新用法";
  if (storyProgress.lessonStage === 1) return "缺角正在左侧等你试试新的想法";
  return "弧会替你画一条练习线";
}

function questNpcId() {
  if (!arcDefeated || !storyProgress.postArcWelcomed || storyProgress.spellUnlocked) return "";
  if (storyProgress.lessonStage === 0) return "tuantuan";
  if (storyProgress.lessonStage === 1) return "quejiao";
  return "arc";
}

function activeHubNpcs() {
  return arcDefeated ? HUB_NPCS_WITH_ARC : HUB_NPCS;
}

const POST_ARC_NPC_LINES = {
  adun: [
    "你没有把弧擦掉。很好，真正难写的答案，通常都不是只有对和错。",
    "红色笔迹和铅笔线不一样。看清前摇，再决定要留下什么。",
  ],
  tuantuan: [
    "聚集不只有把自己补回来。把余白推出去，也能替别人打开一条路。",
    "别把最后一块橡皮屑都花掉。留白波和回血，总要选一个。",
  ],
  quejiao: [
    "别想着把整条线都消灭。只要擦出能通过的一段，就够了。",
    "缺口不是失败，是风和朋友可以进来的地方。",
  ],
  lengleng: [
    "新路线在练习册页边。红线出现时，先找它真正落笔的位置。",
    "留白波能清掉细小笔迹，但别拿它硬撞金属。",
  ],
  huihui: [
    "弧给圆留缺口，我给纸页搭桥。弯一点，路反而更近。",
    "通往批改页的桥还差最后一枚卡扣，我会准备好的。",
  ],
  xiaoqian: [
    "今天的记录已经改好了：余白把弧带回了家。",
    "如果红墨把这句话划掉，我就再写一遍。",
  ],
  arc: [
    "我试着给每个圆留一道缺口。风从那里进来，回回说——这样也算一座门。",
    "想再走一遍那场战斗，就去右边碰一下回忆之圆。",
  ],
};

const POST_CORRECTION_NPC_LINES = {
  adun: ["红笔肯把自己的批注也重新看一遍，已经比很多标准答案勇敢了。"],
  tuantuan: ["你带回来的笔帽会先闪一下。以后看到白光，别慌——那是危险终于肯提前打招呼。"],
  quejiao: ["三片页角没有拼成完整答案，却拼开了一扇门。这个做法我喜欢。"],
  lengleng: ["二阶段的红墨会向中间压。记住：压迫感变强，不等于退路真的消失。"],
  huihui: ["订正页后面的桥还没搭好。不过现在，至少红笔愿意告诉我它要落在哪里。"],
  xiaoqian: ["记录：余白没有擦掉批改者，只擦掉了‘只能有一种答案’这句话。"],
  arc: ["改画下的是句号，我画下的是圆。我们都该练习给线留一道出口。"],
};

const input = {
  left: false,
  right: false,
  focus: false,
};

const keyMap = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  Space: "jump",
  KeyW: "jump",
  ArrowUp: "jump",
  KeyJ: "attack",
  KeyK: "focus",
  KeyE: "interact",
};

class Animator {
  constructor(definitions, initialAction) {
    this.definitions = definitions;
    this.action = initialAction;
    this.frame = 0;
    this.elapsed = 0;
    this.finished = false;
  }

  set(action, force = false) {
    if (!force && this.action === action) return;
    this.action = action;
    this.frame = 0;
    this.elapsed = 0;
    this.finished = false;
  }

  update(milliseconds) {
    const definition = this.definitions[this.action];
    if (!definition || this.finished) return;
    const durations = definition.durations_ms;
    this.elapsed += milliseconds;
    while (this.elapsed >= durations[this.frame]) {
      this.elapsed -= durations[this.frame];
      if (this.frame < durations.length - 1) {
        this.frame += 1;
      } else if (definition.loop) {
        this.frame = 0;
      } else {
        this.finished = true;
        this.elapsed = 0;
        break;
      }
    }
  }

  get row() {
    return this.definitions[this.action]?.row ?? 0;
  }
}

let player;
let boss;

function createPlayer() {
  return {
    x: 310,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    onGround: true,
    facing: 1,
    hp: 5,
    maxHp: 5,
    focusHits: 0,
    focusNeeded: 5,
    attackDamage: 2,
    mode: "idle",
    animator: new Animator(assets.playerTiming.actions, "idle"),
    attackHit: false,
    attackQueued: false,
    attackStartedAt: 0,
    attackTimer: 0,
    attackStep: 1,
    nextAttackStep: 1,
    comboWindow: 0,
    lastAttackHitDelayMs: null,
    focusTimer: 0,
    focusResolved: false,
    spellTimer: 0,
    invincible: 0,
    hurtTimer: 0,
    flash: 0,
  };
}

function createBoss() {
  return {
    x: 716,
    y: GROUND_Y,
    hp: 100,
    maxHp: 100,
    facing: -1,
    mode: "idle",
    attack: null,
    attackDirection: -1,
    idleTimer: 1.25,
    lastAttack: "circle_sweep",
    animator: new Animator(assets.bossTiming.animations, "idle"),
    flash: 0,
    ringTrailPlaced: false,
    attacksSinceLeap: 0,
    leapTimer: 0,
    leapStartX: 0,
    leapTargetX: 0,
    leapLaunched: false,
    leapLanded: false,
  };
}

function createCorrectionBoss() {
  return {
    x: 760,
    y: GROUND_Y,
    hp: CORRECTION_BOSS_MAX_HP,
    maxHp: CORRECTION_BOSS_MAX_HP,
    facing: -1,
    mode: "idle",
    attack: null,
    stage: "idle",
    timer: 0,
    idleTimer: CORRECTION_PACING[1].openingIdle,
    attackCount: 0,
    lastAttack: "circle_mark",
    startX: 760,
    targetX: 190,
    targetMarkX: 512,
    dashChain: 0,
    flash: 0,
    pose: 0,
    impactResolved: false,
    phase: 1,
    phaseTransitioned: false,
    phaseShiftImpact: false,
    sprayTargets: [],
  };
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

async function loadAssets() {
  const [
    background,
    exerciseCorridorBackground,
    redInkCorridorBackground,
    hubBackground,
    hubNpcs,
    hubNpcForeground,
    playerSheet,
    bossSheet,
    correctionBossSheet,
    correctionArena,
    checkpointBridge,
    playerTiming,
    bossTiming,
  ] = await Promise.all([
    loadImage("./assets/sunset-exercise-book-map.png"),
    loadImage("./assets/sunset-exercise-corridor-pixel.png?v=pixel-studio-map-6"),
    loadImage("./assets/red-ink-corridor-pixel.png?v=pixel-studio-map-3"),
    loadImage("./assets/third-row-hub.png?v=npc-motion-1"),
    loadImage("./assets/hub-npcs.png?v=npc-motion-1"),
    loadImage("./assets/hub-npc-foreground.png?v=npc-motion-1"),
    loadImage("./assets/yubai-spritesheet.png"),
    loadImage("./assets/arc-spritesheet.png"),
    loadImage("./assets/gai-red-pen-sprites.png?v=transition-42"),
    loadImage("./assets/correction-arena-pixel.png?v=correction-boss-1"),
    loadImage("./assets/chapter2-checkpoint.png?v=checkpoint-1"),
    fetch("./assets/yubai-animation.json?v=two-hit-combo-1").then((response) => response.json()),
    fetch("./assets/arc-animation.json").then((response) => response.json()),
  ]);
  Object.assign(assets, {
    background,
    exerciseCorridorBackground,
    redInkCorridorBackground,
    hubBackground,
    hubNpcs,
    hubNpcForeground,
    playerSheet,
    bossSheet,
    correctionBossSheet,
    correctionArena,
    checkpointBridge,
    playerTiming,
    bossTiming,
  });
  const previewParams = new URLSearchParams(window.location.search);
  const previewScene = previewParams.get("scene");
  const attackPosePreview = previewParams.get("attackPose");
  if (previewScene === "correction-boss") {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
      chapter2Visited: true,
      chapter2Fragments: CHAPTER2_FRAGMENTS.map((fragment) => fragment.id),
      chapter2GateSeen: true,
    };
    debugGodMode = previewParams.get("god") === "1";
    startCorrectionFight();
    const correctionPreviewAttack = previewParams.get("attack");
    const correctionPreviewPhase2 = previewParams.get("phase2") === "1";
    // Previewing an attack must never silently skip the real first phase.
    // Phase two is opt-in so copied QA URLs cannot look like the normal flow.
    if (correctionPreviewPhase2 && correctionPreviewAttack) {
      correctionBoss.phase = 2;
      correctionBoss.phaseTransitioned = true;
      correctionBoss.hp = correctionBoss.maxHp / 2;
    }
    if (correctionPreviewAttack === "cobra-idle") {
      correctionBoss.pose = correctionPreviewPhase2 ? 14 : 0;
      correctionBossFrozen = true;
    } else if (correctionPreviewAttack === "thrust-tell") {
      startCorrectionAttack("grading_thrust");
      correctionBoss.timer = 0.13;
      correctionBoss.pose = 2;
      correctionBossFrozen = true;
    } else if (correctionPreviewAttack === "thrust-dash") {
      startCorrectionAttack("grading_thrust");
      correctionBoss.stage = "dash";
      correctionBoss.pose = 3;
      correctionBoss.timer = 0.055;
      correctionBoss.x = 620;
      correctionBoss.facing = 1;
      correctionBossFrozen = true;
    } else if (correctionPreviewAttack === "thrust-live") {
      startCorrectionAttack("grading_thrust");
      correctionBossFrozen = false;
    } else if (correctionPreviewAttack === "ink-spray-tell") {
      startCorrectionAttack("ink_spray");
      correctionBoss.timer = 0.34;
      correctionBoss.pose = 13;
      correctionBossFrozen = true;
    } else if (correctionPreviewAttack === "ink-spray-release") {
      startCorrectionAttack("ink_spray");
      correctionBoss.stage = "spray";
      correctionBoss.pose = 22;
      correctionBoss.timer = 0.12;
      correctionBossFrozen = true;
    } else if (correctionPreviewAttack === "ink-pools") {
      correctionBossFrozen = true;
      correctionInkSpills = [350, 512, 674].map((x) => ({
        x,
        y: GROUND_Y - 6,
        startX: correctionBoss.x,
        startY: correctionBoss.y - 132,
        targetX: x,
        age: 1,
        delay: 0,
        flight: 0.72,
        landed: true,
        poolAge: 0.45,
        poolLife: 2.6,
        radius: 38,
      }));
    } else if (correctionPreviewAttack === "recover") {
      correctionBoss.attack = "grading_thrust";
      correctionBoss.mode = "attack";
      correctionBoss.stage = "recover";
      correctionBoss.timer = 0.12;
      correctionBoss.pose = 23;
      correctionBossFrozen = true;
    } else if (correctionPreviewPhase2) {
      correctionBoss.hp = correctionBoss.maxHp / 2;
      startCorrectionPhaseShift();
    } else {
      correctionBossFrozen = previewParams.get("frozen") === "1";
    }
    if (previewParams.get("near") === "1") {
      player.x = Math.max(CORRECTION_LEFT_BOUND + 48, correctionBoss.x - 126);
      player.y = GROUND_Y;
      player.vx = 0;
      player.vy = 0;
      player.facing = 1;
      player.onGround = true;
    }
    return;
  }
  if (["correction-intro", "boss2"].includes(previewScene)) {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
      chapter2Visited: true,
      chapter2Fragments: CHAPTER2_FRAGMENTS.map((fragment) => fragment.id),
    };
    prepareCorrectionFight();
    return;
  }
  if (previewScene === "correction-outro") {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
      chapter2Visited: true,
      chapter2Fragments: CHAPTER2_FRAGMENTS.map((fragment) => fragment.id),
      chapter2GateSeen: true,
    };
    startCorrectionFight();
    correctionBoss.hp = 0;
    beginCorrectionOutro();
    return;
  }
  if (previewScene === "outro") {
    arcDefeated = false;
    bossFightWasRematch = false;
    resetGame(false);
    boss.hp = 0;
    beginBossOutro();
    return;
  }
  if (previewScene === "rematch-outro") {
    arcDefeated = true;
    bossFightWasRematch = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
      chapter2Visited: true,
      chapter2Fragments: ["margin-a", "margin-b"],
      chapter2CheckpointActive: true,
    };
    chapter2CheckpointX = CHAPTER2_CHECKPOINT_X;
    resetGame(false);
    boss.hp = 0;
    beginBossOutro();
    return;
  }
  if (previewScene === "hub-after") {
    arcDefeated = true;
    storyProgress = { ...DEFAULT_STORY_PROGRESS, postArcWelcomed: true };
    enterHub();
    player.x = 744;
    updateStatus(true);
    return;
  }
  if (previewScene === "lesson") {
    arcDefeated = true;
    storyProgress = { ...DEFAULT_STORY_PROGRESS, postArcWelcomed: true };
    enterHub();
    player.x = 526;
    updateStatus(true);
    return;
  }
  if (previewScene === "training") {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
    };
    enterHub();
    beginSpellTraining();
    return;
  }
  if (previewScene === "red-route") {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
    };
    redInkProgress = 1;
    enterHub();
    player.x = 744;
    updateStatus(true);
    return;
  }
  if (previewScene === "chapter2") {
    const previewChapterX = previewParams.has("chapterX")
      ? Number(previewParams.get("chapterX"))
      : 126;
    const previewAllFragments = previewParams.get("chapterFragments") === "all";
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
      chapter2Visited: true,
      chapter2Fragments: previewAllFragments
        ? CHAPTER2_FRAGMENTS.map((fragment) => fragment.id)
        : [],
    };
    enterChapter2(Number.isFinite(previewChapterX) ? previewChapterX : 126);
    return;
  }
  if (previewScene === "exercise") {
    const previewExerciseX = previewParams.has("exerciseX")
      ? Number(previewParams.get("exerciseX"))
      : 108;
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
    };
    enterExerciseCorridor(Number.isFinite(previewExerciseX) ? previewExerciseX : 108);
    return;
  }
  if (["spell-fight", "spell-heal", "spell-preview", "spell-range", "attack-vfx"].includes(previewScene)) {
    arcDefeated = true;
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
      trainingComplete: true,
      redRouteOpen: true,
    };
    resetGame(true);
    bossFrozen = true;
    boss.x = ["spell-preview", "spell-range"].includes(previewScene) ? 820 : 732;
    player.x = previewScene === "attack-vfx"
      ? 590
      : previewScene === "spell-preview" ? 420 : previewScene === "spell-range" ? 180 : 570;
    player.hp = ["attack-vfx", "spell-preview", "spell-range"].includes(previewScene) ? 5 : 4;
    player.focusHits = previewScene === "attack-vfx" ? 0 : player.focusNeeded;
    player.facing = 1;
    if (previewScene === "spell-heal") {
      input.focus = true;
      beginFocus();
    }
    if (previewScene === "attack-vfx" && ["slash", "thrust"].includes(attackPosePreview)) {
      const step = attackPosePreview === "thrust" ? 2 : 1;
      const timer = step === 2 ? 0.04 : 0.075;
      player.mode = "attack";
      player.attackStep = step;
      player.attackTimer = timer;
      player.attackHit = true;
      player.vx = 0;
      player.animator.set(step === 2 ? "erase_thrust" : "erase_strike", true);
      player.animator.frame = 2;
      debugAttackPose = { step, timer };
    }
    updateStatus(true);
    return;
  }
  if (previewScene === "reset") setArcDefeated(false);
  enterHub();
}

function showOverlay(chapter, title, text, buttonText, action, variant = "system") {
  overlayChapter.textContent = chapter;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayButton.textContent = buttonText;
  overlayAction = action;
  const isDialogue = variant === "dialogue";
  overlay.classList.toggle("is-dialogue", isDialogue);
  overlayPortrait.hidden = !isDialogue;
  overlayPortrait.dataset.speaker = isDialogue ? title : "";
  overlay.hidden = false;
}

function hideOverlay() {
  overlay.hidden = true;
  overlay.classList.remove("is-dialogue");
  overlayPortrait.hidden = true;
  overlayAction = null;
}

function syncSceneChrome() {
  const inHub = phase === "hub";
  const inExercise = phase === "exercise";
  const inChapter2 = phase === "chapter2";
  const inCorrectionFight = ["correction_intro", "correction_fight", "correction_outro"].includes(phase);
  gameStage.dataset.phase = phase;
  locationLine.textContent = inHub
    ? "放学后的第三排 · 文具盒聚落"
    : inExercise
      ? "夕照练习册 · 页边回廊"
    : inChapter2
      ? "第二章 · 红墨走廊"
      : inCorrectionFight
        ? "第二章 · 订正页审判台"
      : phase === "boss_outro"
        ? (bossFightWasRematch ? "回忆之圆 · 重画结束" : "夕照练习册 · 圆的缺口")
        : "夕照练习册 · 圆规「弧」";
  if (inHub) {
    ruleLine.textContent = lessonGuide() || (arcDefeated
      ? "弧已加入第三排 · 右侧的缺口可重温战斗"
      : "靠近居民按 E 交谈 · 右侧进入练习册");
  } else if (inExercise) {
    ruleLine.textContent = "穿过弧留下的演算页 · 左侧回第三排 · 右侧通往红墨走廊";
  } else if (inChapter2) {
    ruleLine.textContent = "探索批改页边缘 · 收集 3 片被划掉的页角 · E 调查与休息";
  } else if (inCorrectionFight) {
    ruleLine.textContent = phase === "correction_outro"
      ? "订正不必抹掉全部过程"
      : "观察红色落点 · 跳过突刺 · 看到“停笔”再反击";
  } else if (phase === "boss_outro") {
    ruleLine.textContent = bossFightWasRematch
      ? "只重画战斗，不改写已经走过的路"
      : "圆不必完整，路才会出现";
  } else {
    ruleLine.textContent = storyProgress.spellUnlocked
      ? "五次命中充满聚集 · 轻按 K 留白波 / 长按 K 回血"
      : "五次命中充满聚集 · 聚集回复一滴血";
  }
  restartButton.textContent = inHub
    ? "回到入口"
    : inExercise ? "回到页边入口" : inChapter2 ? "回到夹桥" : "重新开始";
  returnHubButton.hidden = inHub || phase === "boss_outro" || inCorrectionFight;
  interactButton.hidden = !(inHub || inExercise || inChapter2);
  attackButton.hidden = inHub || phase === "correction_intro" || phase === "correction_outro";
  focusButton.hidden = inHub && !(storyProgress.spellUnlocked && !storyProgress.trainingComplete);
  focusButton.textContent = storyProgress.spellUnlocked ? "留白 / 聚集" : "聚集";
  const focusGuide = document.querySelector("#focusGuide");
  if (focusGuide) focusGuide.innerHTML = storyProgress.spellUnlocked
    ? "<kbd>K</kbd> 轻按留白 / 长按聚集"
    : "<kbd>K</kbd> 长按聚集";
}

function resetGame(startImmediately = true) {
  debugAttackPose = null;
  player = createPlayer();
  boss = createBoss();
  circleTrails = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  hitStop = 0;
  cameraShake = 0;
  bossFrozen = false;
  input.left = false;
  input.right = false;
  input.focus = false;
  if (startImmediately) {
    phase = "playing";
    hideOverlay();
  }
  syncSceneChrome();
  updateStatus(true);
}

function startBossFight() {
  if (phase === "loading") return;
  resetGame(true);
  canvas.focus?.();
}

function renderBossIntroDialogue() {
  const dialogue = arcDefeated ? BOSS_REMATCH_DIALOGUE : BOSS_INTRO_DIALOGUE;
  const entry = dialogue[bossIntroIndex];
  const isLastLine = bossIntroIndex === dialogue.length - 1;
  showOverlay(
    `${arcDefeated ? "回忆之圆" : "夕照练习册"} · ${bossIntroIndex + 1} / ${dialogue.length}`,
    entry.speaker,
    entry.line,
    isLastLine ? (arcDefeated ? "进入回忆" : "应战") : "继续",
    advanceBossIntroDialogue,
    "dialogue",
  );
}

function advanceBossIntroDialogue() {
  const dialogue = arcDefeated ? BOSS_REMATCH_DIALOGUE : BOSS_INTRO_DIALOGUE;
  if (bossIntroIndex < dialogue.length - 1) {
    bossIntroIndex += 1;
    renderBossIntroDialogue();
    return;
  }
  startBossFight();
}

function currentBossOutroDialogue() {
  return bossFightWasRematch ? BOSS_REMATCH_OUTRO_DIALOGUE : BOSS_OUTRO_DIALOGUE;
}

function renderBossOutroDialogue() {
  const dialogue = currentBossOutroDialogue();
  const entry = dialogue[bossOutroIndex];
  const isLastLine = bossOutroIndex === dialogue.length - 1;
  showOverlay(
    `${bossFightWasRematch ? "回忆重画" : "战后 · 缺口"} · ${bossOutroIndex + 1} / ${dialogue.length}`,
    entry.speaker,
    entry.line,
    entry.button ?? (isLastLine ? (bossFightWasRematch ? "返回第三排" : "一起回去") : "继续"),
    advanceBossOutroDialogue,
    "dialogue",
  );
}

function beginBossOutro() {
  phase = "boss_outro";
  bossOutroIndex = 0;
  outroGapProgress = 0;
  boss.attack = null;
  boss.mode = "defeated";
  bossFrozen = true;
  boss.x = 704;
  boss.y = GROUND_Y;
  boss.facing = -1;
  player.x = 322;
  player.y = GROUND_Y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;
  player.mode = "idle";
  player.animator.set("idle", true);
  circleTrails = [];
  input.left = false;
  input.right = false;
  input.focus = false;
  syncSceneChrome();
  renderBossOutroDialogue();
}

function completeBossOutro() {
  if (bossFightWasRematch) {
    enterHub();
    player.x = 744;
    player.y = HUB_GROUND_Y;
    updateStatus(true);
    return;
  }
  setArcDefeated(true);
  resetStoryProgress();
  enterHub();
  player.x = 744;
  player.y = HUB_GROUND_Y;
  updateStatus(true);
}

function advanceBossOutroDialogue() {
  const dialogue = currentBossOutroDialogue();
  if (bossOutroIndex < dialogue.length - 1) {
    if (!bossFightWasRematch && bossOutroIndex === 3) {
      outroGapProgress = Math.max(outroGapProgress, 0.01);
      spawnCrumbs(222, GROUND_Y - 10, [COLORS.paperLight, COLORS.tealLight]);
      cameraShake = 0.08;
    }
    bossOutroIndex += 1;
    renderBossOutroDialogue();
    return;
  }
  completeBossOutro();
}

function prepareBossFight() {
  closeHubDialogue();
  bossFightWasRematch = arcDefeated;
  resetGame(false);
  phase = "boss_intro";
  bossIntroIndex = 0;
  syncSceneChrome();
  renderBossIntroDialogue();
}

function renderCorrectionIntroDialogue() {
  const entry = CORRECTION_INTRO_DIALOGUE[correctionIntroIndex];
  const isLastLine = correctionIntroIndex === CORRECTION_INTRO_DIALOGUE.length - 1;
  showOverlay(
    `第二章 · 对峙 ${correctionIntroIndex + 1} / ${CORRECTION_INTRO_DIALOGUE.length}`,
    entry.speaker,
    entry.line,
    isLastLine ? "穿过红线" : "继续",
    advanceCorrectionIntroDialogue,
    "dialogue",
  );
}

function advanceCorrectionIntroDialogue() {
  if (correctionIntroIndex < CORRECTION_INTRO_DIALOGUE.length - 1) {
    correctionIntroIndex += 1;
    renderCorrectionIntroDialogue();
    return;
  }
  startCorrectionFight();
}

function prepareCorrectionFight() {
  closeHubDialogue();
  player = createPlayer();
  boss = createBoss();
  correctionBoss = createCorrectionBoss();
  player.x = 246;
  player.y = GROUND_Y;
  player.onGround = true;
  player.facing = 1;
  correctionMarks = [];
  correctionInkSpills = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  correctionTime = 0;
  correctionBossFrozen = true;
  input.left = false;
  input.right = false;
  input.focus = false;
  phase = "correction_intro";
  correctionIntroIndex = 0;
  syncSceneChrome();
  updateStatus(true);
  renderCorrectionIntroDialogue();
}

function startCorrectionFight() {
  player = createPlayer();
  boss = createBoss();
  correctionBoss = createCorrectionBoss();
  player.x = 238;
  player.y = GROUND_Y;
  player.onGround = true;
  player.facing = 1;
  player.focusHits = Math.min(2, player.focusNeeded);
  correctionMarks = [];
  correctionInkSpills = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  hitStop = 0;
  cameraShake = 0;
  correctionTime = 0;
  correctionBossFrozen = false;
  lastDefeatWasCorrection = false;
  input.left = false;
  input.right = false;
  input.focus = false;
  phase = "correction_fight";
  hideOverlay();
  syncSceneChrome();
  updateStatus(true);
  canvas.focus?.();
}

function renderCorrectionOutroDialogue() {
  const entry = CORRECTION_OUTRO_DIALOGUE[correctionOutroIndex];
  const isLastLine = correctionOutroIndex === CORRECTION_OUTRO_DIALOGUE.length - 1;
  showOverlay(
    `战后 · 订正 ${correctionOutroIndex + 1} / ${CORRECTION_OUTRO_DIALOGUE.length}`,
    entry.speaker,
    entry.line,
    isLastLine ? "打开后页" : "继续",
    advanceCorrectionOutroDialogue,
    "dialogue",
  );
}

function beginCorrectionOutro() {
  if (!correctionBoss) return;
  phase = "correction_outro";
  correctionBoss.mode = "defeated";
  correctionBoss.attack = null;
  correctionBoss.pose = 10;
  correctionBossFrozen = true;
  correctionOutroIndex = 0;
  player.x = 328;
  player.y = GROUND_Y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;
  player.mode = "idle";
  player.animator.set("idle", true);
  correctionBoss.x = 686;
  correctionBoss.y = GROUND_Y;
  correctionMarks = correctionMarks.slice(-3);
  correctionInkSpills = [];
  input.left = false;
  input.right = false;
  input.focus = false;
  saveStoryProgress({ correctionBossDefeated: true, chapter2GateSeen: true });
  syncSceneChrome();
  renderCorrectionOutroDialogue();
}

function advanceCorrectionOutroDialogue() {
  if (correctionOutroIndex < CORRECTION_OUTRO_DIALOGUE.length - 1) {
    correctionOutroIndex += 1;
    renderCorrectionOutroDialogue();
    return;
  }
  enterHub();
  player.x = 744;
  player.y = HUB_GROUND_Y;
  showOverlay(
    "第二章完成",
    "红墨先显出落点",
    "红笔「改」留下的笔帽会让危险批注在落下前闪白。第三排的居民也会记得你打开了订正页。",
    "回到第三排",
    () => {
      hideOverlay();
      canvas.focus?.();
    },
  );
}

function enterHub() {
  debugAttackPose = null;
  player = createPlayer();
  boss = createBoss();
  player.x = 146;
  player.y = HUB_GROUND_Y;
  player.onGround = true;
  circleTrails = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  hitStop = 0;
  cameraShake = 0;
  bossFrozen = false;
  trainingTargetHit = storyProgress.trainingComplete;
  trainingFinishTimer = 0;
  redInkProgress = storyProgress.trainingComplete ? 1 : 0;
  input.left = false;
  input.right = false;
  input.focus = false;
  if (storyProgress.spellUnlocked && !storyProgress.trainingComplete) {
    player.x = 390;
    player.facing = -1;
    player.focusHits = player.focusNeeded;
  }
  phase = "hub";
  hideOverlay();
  closeHubDialogue();
  syncSceneChrome();
  updateStatus(true);
  canvas.focus?.();
  if (arcDefeated && !storyProgress.postArcWelcomed) {
    openScriptedHubDialogue(POST_ARC_WELCOME_SCENE, "post-arc-welcome", () => {
      saveStoryProgress({ postArcWelcomed: true });
    });
  } else if (storyProgress.trainingComplete && !storyProgress.redRouteOpen) {
    openScriptedHubDialogue(RED_INK_REVEAL_SCENE, "red-ink-reveal", () => {
      redInkProgress = 1;
      saveStoryProgress({ redRouteOpen: true });
    });
  }
}

function enterExerciseCorridor(startX = 108) {
  debugAttackPose = null;
  player = createPlayer();
  boss = createBoss();
  player.x = Math.max(60, Math.min(EXERCISE_WORLD_WIDTH - 60, startX));
  player.y = EXERCISE_GROUND_Y;
  player.onGround = true;
  player.facing = startX > EXERCISE_WORLD_WIDTH / 2 ? -1 : 1;
  exerciseCameraX = Math.max(0, Math.min(
    EXERCISE_WORLD_WIDTH - CANVAS_WIDTH,
    player.x - CANVAS_WIDTH * 0.42,
  ));
  exerciseTime = 0;
  circleTrails = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  hitStop = 0;
  cameraShake = 0;
  bossFrozen = true;
  input.left = false;
  input.right = false;
  input.focus = false;
  phase = "exercise";
  hideOverlay();
  closeHubDialogue();
  syncSceneChrome();
  updateStatus(true);
  canvas.focus?.();
}

function nearestExerciseTarget() {
  if (phase !== "exercise" || !player) return null;
  const targets = [
    { id: "exercise-return", x: 130, name: "第三排页签", role: "回到文具盒聚落" },
    { id: "exercise-chapter2", x: EXERCISE_WORLD_WIDTH - 132, name: "红色批注页", role: "进入红墨走廊" },
  ];
  let nearest = null;
  let nearestDistance = Infinity;
  targets.forEach((target) => {
    const distance = Math.abs(player.x - target.x);
    if (distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  });
  return nearestDistance <= 86 ? nearest : null;
}

function interactInExerciseCorridor() {
  const target = nearestExerciseTarget();
  if (!target) return;
  if (target.id === "exercise-return") {
    enterHub();
    player.x = 936;
    player.facing = -1;
    updateStatus(true);
    return;
  }
  enterChapter2(126);
}

function chapter2FragmentCount() {
  return Array.isArray(storyProgress.chapter2Fragments)
    ? storyProgress.chapter2Fragments.length
    : 0;
}

function enterChapter2(startX = chapter2CheckpointX) {
  debugAttackPose = null;
  const firstVisit = !storyProgress.chapter2Visited;
  const resumeAtCheckpoint = storyProgress.chapter2CheckpointActive
    && Math.abs(startX - CHAPTER2_CHECKPOINT_X) < 2;
  player = createPlayer();
  boss = createBoss();
  player.x = Math.max(70, Math.min(CHAPTER2_WORLD_WIDTH - 90, startX));
  player.y = CHAPTER2_GROUND_Y;
  player.onGround = true;
  player.facing = 1;
  chapter2CameraX = Math.max(0, Math.min(CHAPTER2_WORLD_WIDTH - CANVAS_WIDTH, player.x - 210));
  chapter2Time = 0;
  chapter2Resting = false;
  chapter2RestTime = 0;
  chapter2SavePulse = 0;
  chapter2SaveNotice = 0;
  circleTrails = [];
  blankWaves = [];
  impactBursts = [];
  particles = [];
  hitStop = 0;
  cameraShake = 0;
  bossFrozen = true;
  input.left = false;
  input.right = false;
  input.focus = false;
  phase = "chapter2";
  hideOverlay();
  closeHubDialogue();
  if (firstVisit) saveStoryProgress({ chapter2Visited: true });
  syncSceneChrome();
  updateStatus(true);
  canvas.focus?.();
  if (resumeAtCheckpoint) settleAtChapter2Checkpoint(false);
  if (firstVisit) {
    showOverlay(
      "第二章",
      "红墨走廊",
      "夕阳退到了纸页背面。红墨沿着批改页的缝隙向前爬，三片被划掉的页角散落在高处与岔路里。",
      "走进批改页",
      () => {
        hideOverlay();
        canvas.focus?.();
      },
    );
  }
}

function respawnChapter2() {
  enterChapter2(chapter2CheckpointX);
}

function nearestChapter2Target() {
  if (phase !== "chapter2" || !player) return null;
  const targets = [
    { id: "chapter2-return", x: 62, name: "夕照练习册入口", role: "翻回过渡走廊" },
    { id: "chapter2-rest", x: CHAPTER2_CHECKPOINT_X, name: "夹桥存档点", role: "回回搭起的纸页桥" },
    ...CHAPTER2_LORE,
    { id: "chapter2-gate", x: 3260, name: "朱批封条", role: "通往批改页深处" },
  ];
  let nearest = null;
  let nearestDistance = Infinity;
  targets.forEach((target) => {
    const distance = Math.abs(player.x - target.x);
    if (distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  });
  return nearestDistance <= 58 ? nearest : null;
}

function openChapter2Dialogue(target) {
  const lines = target.lines ?? [];
  const entries = lines.map((line) => ({
    npcId: target.id,
    name: target.name,
    role: target.role,
    line,
  }));
  openScriptedHubDialogue(entries, target.id, null, target);
}

function settleAtChapter2Checkpoint(playFeedback = true) {
  chapter2CheckpointX = CHAPTER2_CHECKPOINT_X;
  chapter2Resting = true;
  chapter2RestTime = 0;
  chapter2SavePulse = playFeedback ? 1.75 : 0.8;
  chapter2SaveNotice = playFeedback ? 2.25 : 1.1;
  player.x = CHAPTER2_CHECKPOINT_X;
  player.y = CHAPTER2_CHECKPOINT_Y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.mode = "idle";
  player.attackQueued = false;
  player.comboWindow = 0;
  player.hp = player.maxHp;
  player.focusHits = player.focusNeeded;
  input.left = false;
  input.right = false;
  input.focus = false;
  saveStoryProgress({ chapter2CheckpointActive: true });
  if (playFeedback) {
    spawnCrumbs(player.x, player.y - 24, [COLORS.paperLight, COLORS.tealLight, COLORS.amber]);
    playTone({ type: "triangle", frequency: 294, endFrequency: 494, duration: 0.2, gain: 0.035 });
    playTone({ type: "sine", frequency: 587, endFrequency: 740, duration: 0.24, gain: 0.025, delay: 0.12 });
  }
  updateStatus(true);
}

function leaveChapter2Checkpoint() {
  if (!chapter2Resting) return;
  chapter2Resting = false;
  chapter2RestTime = 0;
  chapter2SaveNotice = 0;
  player.y = CHAPTER2_CHECKPOINT_Y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.mode = "idle";
  player.animator.set("idle", true);
}

function interactInChapter2() {
  if (phase !== "chapter2") return;
  if (hubConversation) {
    advanceHubDialogue();
    return;
  }
  const target = nearestChapter2Target();
  if (!target) return;
  if (target.id === "chapter2-return") {
    enterExerciseCorridor(EXERCISE_WORLD_WIDTH - 108);
    return;
  }
  if (target.id === "chapter2-rest") {
    settleAtChapter2Checkpoint(true);
    return;
  }
  if (target.id === "chapter2-gate") {
    const fragments = chapter2FragmentCount();
    if (fragments < CHAPTER2_FRAGMENTS.length) {
      openChapter2Dialogue({
        ...target,
        lines: [`封条上的三个缺口还差 ${CHAPTER2_FRAGMENTS.length - fragments} 片页角。红墨把没有证据的答案全部挡在门外。`],
      });
      return;
    }
    saveStoryProgress({ chapter2GateSeen: true });
    if (storyProgress.correctionBossDefeated) {
      showOverlay(
        "第二章",
        "订正页已经打开",
        "红笔「改」留下的笔帽仍在门边发出微光。这里不会重复播放初次胜利剧情。",
        "返回走廊",
        () => {
          hideOverlay();
          canvas.focus?.();
        },
      );
      return;
    }
    showOverlay(
      "第二章",
      "朱批封条松开了",
      "三片页角拼成一道不完整的门。门后传来笔尖敲击纸面的声音——红色批改笔正在等待一个不肯服从标准答案的橡皮。",
      "进入订正页",
      prepareCorrectionFight,
    );
    return;
  }
  openChapter2Dialogue(target);
}

function beginJump() {
  if (!["playing", "hub", "exercise", "chapter2", "correction_fight"].includes(phase) || !player.onGround || hubConversation) return;
  if (player.mode === "focus" || player.mode === "hurt") return;
  // Jump-cancel the attack recovery so attacking never makes the eraser feel glued down.
  player.attackQueued = false;
  player.nextAttackStep = 1;
  player.comboWindow = 0;
  spawnCrumbs(player.x, player.y - 3, [COLORS.paperLight, COLORS.tealLight]);
  player.vy = JUMP_VELOCITY;
  player.onGround = false;
  player.mode = "jump";
  player.animator.set("jump", true);
}

function startPlayerAttack(step = 1) {
  player.mode = "attack";
  player.attackHit = false;
  player.attackQueued = false;
  player.attackStep = step;
  player.nextAttackStep = step === 1 ? 2 : 1;
  player.comboWindow = 0;
  player.attackStartedAt = performance.now();
  player.attackTimer = 0;
  player.lastAttackHitDelayMs = null;
  // The squash-and-stretch pose provides the forward impact visually. Keep the
  // actual hurtbox anchored unless the player deliberately holds a direction.
  player.vx = 0;
  player.animator.set(step === 2 ? "erase_thrust" : "erase_strike", true);
  playAttackSwingSound(step);
  // Resolve once on the input frame. Later active frames still catch a moving target.
  resolvePlayerAttackHit();
}

function beginAttack() {
  if (!["playing", "exercise", "chapter2", "correction_fight"].includes(phase)) return;
  if (["focus", "hurt", "spell"].includes(player.mode)) return;
  if (player.mode === "attack") {
    // Every deliberate second press is buffered, even during the opening frames.
    player.attackQueued = true;
    updateStatus(true);
    return;
  }
  const step = player.comboWindow > 0 ? player.nextAttackStep : 1;
  startPlayerAttack(step);
}

function beginFocus() {
  const canUseSpell = storyProgress.spellUnlocked && ["playing", "hub", "exercise", "chapter2", "correction_fight"].includes(phase);
  const canHeal = ["playing", "exercise", "chapter2", "correction_fight"].includes(phase) && player.hp < player.maxHp;
  if (!canUseSpell && !canHeal) return;
  if (player.focusHits < player.focusNeeded || !player.onGround) return;
  if (["attack", "hurt", "spell"].includes(player.mode)) return;
  player.nextAttackStep = 1;
  player.comboWindow = 0;
  player.mode = "focus";
  player.vx = 0;
  player.focusTimer = 0;
  player.focusResolved = false;
  player.animator.set("focus_gather", true);
}

function cancelFocus() {
  if (player?.mode !== "focus") return;
  input.focus = false;
  player.mode = player.onGround ? "idle" : "jump";
  player.focusTimer = 0;
  player.animator.set(player.onGround ? "idle" : "jump", true);
}

function castBlankWave() {
  if (!storyProgress.spellUnlocked || player.focusHits < player.focusNeeded) {
    cancelFocus();
    return;
  }
  player.focusHits = 0;
  player.focusResolved = true;
  player.focusTimer = 0;
  player.spellTimer = 0.24;
  player.mode = "spell";
  player.vx = -player.facing * 28;
  input.focus = false;
  player.animator.set("focus_gather", true);
  blankWaves.push({
    x: player.x + player.facing * 34,
    y: player.y - 34,
    direction: player.facing,
    age: 0,
    life: SPELL_LIFETIME,
    hitBoss: false,
    hitTarget: false,
  });
  impactBursts.push({
    x: player.x + player.facing * 28,
    y: player.y - 34,
    direction: player.facing,
    age: 0,
    life: 0.22,
    kind: "cast",
  });
  spawnCrumbs(player.x + player.facing * 20, player.y - 28, [COLORS.paperLight, COLORS.tealLight]);
  playBlankWaveCastSound();
  updateStatus(true);
}

function releaseFocus() {
  input.focus = false;
  if (player?.mode !== "focus") return;
  if (!player.focusResolved && storyProgress.spellUnlocked && player.focusTimer <= SPELL_TAP_TIME) {
    castBlankWave();
    return;
  }
  cancelFocus();
}

function nearestHubTarget() {
  if (phase !== "hub" || !player) return null;
  let nearest = null;
  let nearestDistance = Infinity;
  activeHubNpcs().forEach((npc) => {
    const distance = Math.abs(player.x - npc.x);
    if (distance < nearestDistance) {
      nearest = npc;
      nearestDistance = distance;
    }
  });
  const exitDistance = Math.abs(player.x - HUB_EXIT.x);
  if (exitDistance < nearestDistance) {
    nearest = HUB_EXIT;
    nearestDistance = exitDistance;
  }
  if (storyProgress.redRouteOpen) {
    const chapterDistance = Math.abs(player.x - HUB_CHAPTER2_EXIT.x);
    if (chapterDistance < nearestDistance) {
      nearest = HUB_CHAPTER2_EXIT;
      nearestDistance = chapterDistance;
    }
  }
  return nearestDistance <= 44 ? nearest : null;
}

function currentHubEntry() {
  return hubConversation?.entries?.[hubConversation.index] ?? null;
}

function renderHubDialogue() {
  if (!hubConversation) return;
  const entry = currentHubEntry();
  dialogueName.textContent = entry.name;
  dialogueRole.textContent = entry.role;
  dialogueText.textContent = entry.line;
  dialogueNext.textContent = hubConversation.index < hubConversation.entries.length - 1
    ? "下一句"
    : (hubConversation.finalButton ?? "结束");
}

function openScriptedHubDialogue(entries, id, onComplete = null, npc = null, finalButton = "结束") {
  input.left = false;
  input.right = false;
  player.vx = 0;
  player.mode = "idle";
  player.animator.set("idle", true);
  hubConversation = { id, npc, entries, index: 0, onComplete, finalButton };
  renderHubDialogue();
  hubDialogue.hidden = false;
  updateStatus(true);
}

function npcDialogueConfig(npc) {
  if (!arcDefeated || !storyProgress.postArcWelcomed) return { lines: npc.lines };
  if (!storyProgress.spellUnlocked && storyProgress.lessonStage === 0 && npc.id === "tuantuan") {
    return {
      lines: [
        "你聚集起来的那些碎屑，现在只能用来修补自己吗？",
        "我试着推了一下，它们会朝同一个方向跑。去找缺角吧，他最懂怎样把缺口变成路。",
      ],
      onComplete: () => saveStoryProgress({ lessonStage: 1 }),
    };
  }
  if (!storyProgress.spellUnlocked && storyProgress.lessonStage === 1 && npc.id === "quejiao") {
    return {
      lines: [
        "别把碎屑全压回身体。先向内聚拢，再朝一个方向放出去。",
        "你不必擦掉整条线，只要打开一道能通过的缺口。让弧替你画条练习线吧。",
      ],
      onComplete: () => saveStoryProgress({ lessonStage: 2 }),
    };
  }
  if (!storyProgress.spellUnlocked && storyProgress.lessonStage >= 2 && npc.id === "arc") {
    return {
      lines: [
        "我会画一条很薄的铅笔线。它不是敌人，只是一道等待被打开的门。",
        "聚拢自己，然后轻轻把余白推向左边。别急着追求完整。",
      ],
      finalButton: "学习留白波",
      onComplete: unlockBlankWave,
    };
  }
  if (storyProgress.correctionBossDefeated) {
    return { lines: POST_CORRECTION_NPC_LINES[npc.id] ?? POST_ARC_NPC_LINES[npc.id] ?? npc.lines };
  }
  return { lines: POST_ARC_NPC_LINES[npc.id] ?? npc.lines };
}

function openHubDialogue(npc) {
  const config = npcDialogueConfig(npc);
  const entries = config.lines.map((line) => ({
    npcId: npc.id,
    name: npc.name,
    role: npc.role,
    line,
  }));
  openScriptedHubDialogue(entries, npc.id, config.onComplete, npc, config.finalButton);
}

function closeHubDialogue() {
  hubConversation = null;
  hubDialogue.hidden = true;
  updateStatus(true);
}

function advanceHubDialogue() {
  if (!hubConversation) return;
  if (hubConversation.index < hubConversation.entries.length - 1) {
    hubConversation.index += 1;
    renderHubDialogue();
  } else {
    const onComplete = hubConversation.onComplete;
    closeHubDialogue();
    canvas.focus?.();
    onComplete?.();
  }
}

function unlockBlankWave() {
  saveStoryProgress({ lessonStage: 3, spellUnlocked: true });
  showOverlay(
    "橡皮术习得",
    "留白波",
    "聚集充满后，轻按 K 将余白推出；长按 K 仍然可以回复一滴血。两种选择都会消耗全部聚集。",
    "开始练习",
    beginSpellTraining,
  );
}

function beginSpellTraining() {
  hideOverlay();
  trainingTargetHit = false;
  trainingFinishTimer = 0;
  redInkProgress = 0;
  blankWaves = [];
  impactBursts = [];
  player.x = 390;
  player.y = HUB_GROUND_Y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = -1;
  player.mode = "idle";
  player.focusHits = player.focusNeeded;
  player.animator.set("idle", true);
  syncSceneChrome();
  updateStatus(true);
  canvas.focus?.();
}

function finishSpellTraining() {
  if (trainingTargetHit) return;
  trainingTargetHit = true;
  trainingFinishTimer = 0.9;
  saveStoryProgress({ trainingComplete: true });
  spawnCrumbs(238, HUB_GROUND_Y - 42, [COLORS.paperLight, COLORS.tealLight, COLORS.amber]);
  cameraShake = 0.08;
}

function interactInHub() {
  if (phase !== "hub") return;
  if (hubConversation) {
    advanceHubDialogue();
    return;
  }
  const target = nearestHubTarget();
  if (!target) return;
  if (target.id === HUB_EXIT.id) {
    prepareBossFight();
    return;
  }
  if (target.id === HUB_CHAPTER2_EXIT.id) {
    enterExerciseCorridor();
    return;
  }
  openHubDialogue(target);
}

function handleAction(action, pressed) {
  if (
    pressed
    && phase === "chapter2"
    && chapter2Resting
    && ["left", "right", "jump", "attack", "focus"].includes(action)
  ) {
    leaveChapter2Checkpoint();
  }
  if (action === "left" || action === "right") {
    if (hubConversation) {
      input[action] = false;
      return;
    }
    input[action] = pressed;
    if (pressed && ["playing", "hub", "exercise", "chapter2", "correction_fight"].includes(phase) && player && player.mode !== "focus") {
      const tapDirection = action === "left" ? -1 : 1;
      player.facing = tapDirection;
      const rightEdge = phase === "chapter2"
        ? CHAPTER2_WORLD_WIDTH - 34
        : phase === "exercise" ? EXERCISE_WORLD_WIDTH - 34 : RIGHT_BOUND - 34;
      player.x = Math.max(LEFT_BOUND + 34, Math.min(rightEdge, player.x + tapDirection * 10));
    }
    return;
  }
  if (action === "focus") {
    if (!["playing", "hub", "exercise", "chapter2", "correction_fight"].includes(phase)) return;
    if (pressed) {
      input.focus = true;
      beginFocus();
    } else {
      releaseFocus();
    }
    return;
  }
  if (!pressed) return;
  if (action === "jump") beginJump();
  if (action === "attack") beginAttack();
  if (action === "interact") {
    if (phase === "hub") interactInHub();
    else if (phase === "exercise") interactInExerciseCorridor();
    else if (phase === "chapter2") interactInChapter2();
  }
}

function playerBox() {
  return { x: player.x - 27, y: player.y - 38, width: 54, height: 38 };
}

function bossBodyBox() {
  if (boss.attack === "page_leap") {
    return { x: boss.x - 42, y: boss.y - 208, width: 84, height: 208 };
  }
  if (boss.attack === "needle_thrust" && [5, 6, 7].includes(boss.animator.frame)) {
    return { x: boss.x - 116, y: GROUND_Y - 82, width: 232, height: 78 };
  }
  return { x: boss.x - 42, y: GROUND_Y - 208, width: 84, height: 208 };
}

function correctionBossBodyBox() {
  if (!correctionBoss) return { x: 0, y: 0, width: 0, height: 0 };
  if (correctionBoss.attack === "grading_thrust" && correctionBoss.stage === "dash") {
    return { x: correctionBoss.x - 104, y: correctionBoss.y - 82, width: 208, height: 64 };
  }
  if ([1, 2, 4, 5, 6, 12, 13, 14].includes(correctionBoss.pose)) {
    return { x: correctionBoss.x - 66, y: correctionBoss.y - 178, width: 132, height: 178 };
  }
  return { x: correctionBoss.x - 48, y: correctionBoss.y - 184, width: 96, height: 184 };
}

function attackBox() {
  const isThrust = player.attackStep === 2;
  const y = isThrust ? player.y - 63 : player.y - 101;
  const height = isThrust ? 44 : 108;
  const inset = isThrust ? 16 : 10;
  if (player.facing > 0) {
    return { x: player.x + inset, y, width: ATTACK_REACH, height };
  }
  return { x: player.x - inset - ATTACK_REACH, y, width: ATTACK_REACH, height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function resolvePlayerAttackHit() {
  if (!["playing", "correction_fight"].includes(phase)) return false;
  const activeFrames = ATTACK_ACTIVE_FRAMES[player.attackStep] ?? ATTACK_ACTIVE_FRAMES[1];
  if (player.attackHit || !activeFrames.has(player.animator.frame)) return false;
  const targetBox = phase === "correction_fight" ? correctionBossBodyBox() : bossBodyBox();
  if (!overlaps(attackBox(), targetBox)) return false;
  player.attackHit = true;
  player.lastAttackHitDelayMs = Math.max(0, Math.round(performance.now() - player.attackStartedAt));
  const impactType = player.attackStep === 2 ? "melee_thrust" : "melee_down";
  if (phase === "correction_fight") {
    damageCorrectionBoss(player.attackDamage, true, impactType, player.facing);
  } else {
    damageBoss(player.attackDamage, true, impactType, player.facing);
  }
  return true;
}

function spawnCrumbs(x, y, colors = [COLORS.paperLight, COLORS.teal]) {
  for (let index = 0; index < 7; index += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 210,
      vy: -80 - Math.random() * 170,
      size: 2 + Math.floor(Math.random() * 4),
      color: colors[index % colors.length],
      life: 0.42 + Math.random() * 0.25,
    });
  }
}

function spawnImpactBurst(x, y, direction = 1, kind = "melee") {
  impactBursts.push({
    x,
    y,
    direction,
    age: 0,
    life: kind === "spell" ? 0.46 : kind === "melee_down" ? 0.24 : 0.18,
    kind,
  });
}

function damageBoss(
  amount = player.attackDamage,
  grantFocus = true,
  impactType = "melee",
  sourceDirection = player.facing,
) {
  if (phase !== "playing" || boss.hp <= 0) return;
  boss.hp = Math.max(0, boss.hp - amount);
  const spellImpact = impactType === "spell";
  boss.flash = spellImpact ? 0.22 : 0.13;
  if (grantFocus) player.focusHits = Math.min(player.focusNeeded, player.focusHits + 1);
  hitStop = spellImpact ? 0.105 : 0.045;
  cameraShake = spellImpact ? 0.28 : 0.11;
  const impactX = boss.x - sourceDirection * (spellImpact ? 42 : 28);
  const impactY = spellImpact
    ? GROUND_Y - 92
    : impactType === "melee_down" ? player.y - 25 : player.y - 48;
  spawnCrumbs(
    impactX,
    impactY,
    spellImpact
      ? [COLORS.paperLight, COLORS.tealLight, COLORS.amber]
      : [COLORS.paperLight, COLORS.amber],
  );
  spawnImpactBurst(impactX, impactY, sourceDirection, impactType);
  if (spellImpact) playBlankWaveImpactSound();
  else playMeleeImpactSound(impactType);
  if (boss.hp <= 0) {
    beginBossOutro();
  }
  updateStatus(true);
}

function damageCorrectionBoss(
  amount = player.attackDamage,
  grantFocus = true,
  impactType = "melee",
  sourceDirection = player.facing,
) {
  if (
    phase !== "correction_fight"
    || !correctionBoss
    || correctionBoss.hp <= 0
    || correctionBoss.mode === "phase_shift"
  ) return;
  const spellImpact = impactType === "spell";
  const openingBonus = correctionBoss.stage === "recover" && !spellImpact ? 1 : 0;
  correctionBoss.hp = Math.max(0, correctionBoss.hp - amount - openingBonus);
  correctionBoss.flash = spellImpact ? 0.24 : 0.14;
  if (grantFocus) player.focusHits = Math.min(player.focusNeeded, player.focusHits + 1);
  hitStop = spellImpact ? 0.105 : 0.045;
  cameraShake = spellImpact ? 0.3 : 0.12;
  const impactX = correctionBoss.x - sourceDirection * (spellImpact ? 42 : 26);
  const impactY = spellImpact ? correctionBoss.y - 86 : player.y - 42;
  spawnCrumbs(
    impactX,
    impactY,
    spellImpact
      ? [COLORS.paperLight, COLORS.tealLight, COLORS.danger]
      : [COLORS.paperLight, COLORS.danger],
  );
  spawnImpactBurst(impactX, impactY, sourceDirection, impactType);
  if (spellImpact) playBlankWaveImpactSound();
  else playMeleeImpactSound(impactType);
  if (correctionBoss.hp <= 0) {
    beginCorrectionOutro();
  } else if (correctionBoss.hp <= correctionBoss.maxHp / 2 && !correctionBoss.phaseTransitioned) {
    startCorrectionPhaseShift();
  }
  updateStatus(true);
}

function hurtPlayer(sourceX = boss.x) {
  if (debugGodMode) return;
  if (!["playing", "chapter2", "correction_fight"].includes(phase) || player.invincible > 0 || player.hp <= 0) return;
  player.hp = Math.max(0, player.hp - 1);
  player.invincible = 1.05;
  player.hurtTimer = 0.28;
  player.attackQueued = false;
  player.nextAttackStep = 1;
  player.comboWindow = 0;
  player.mode = "hurt";
  player.vx = player.x < sourceX ? -410 : 410;
  player.vy = -285;
  player.onGround = false;
  player.animator.set("jump", true);
  input.focus = false;
  cameraShake = 0.2;
  spawnCrumbs(player.x, player.y - 24, [COLORS.paperLight, COLORS.teal]);
  if (player.hp <= 0) {
    const fellInChapter2 = phase === "chapter2";
    const fellToCorrection = phase === "correction_fight";
    lastDefeatWasCorrection = fellToCorrection;
    phase = "defeat";
    showOverlay(
      fellToCorrection ? "订正失败" : fellInChapter2 ? "红墨覆盖" : "演算中断",
      fellToCorrection ? "余白被红笔划出了场外" : fellInChapter2 ? "余白被批注淹没了" : "余白被擦去了",
      fellToCorrection
        ? "红笔落下前，笔尖与目标区域都会先闪白。突刺要跳，圈错要离开红圈。"
        : fellInChapter2
        ? "回回留下的夹桥还记得你的形状。可以从最近休息点重新聚拢。"
        : "先回第三排坐一会儿。棱棱会提醒你：圆规跳起时，中央往往更安全。",
      fellToCorrection ? "重新订正" : fellInChapter2 ? "回到夹桥" : "返回第三排",
      fellToCorrection ? startCorrectionFight : fellInChapter2 ? respawnChapter2 : enterHub,
    );
  }
  updateStatus(true);
}

function resolveFocus() {
  if (player.focusResolved || player.hp >= player.maxHp) return;
  player.focusResolved = true;
  player.hp = Math.min(player.maxHp, player.hp + 1);
  player.focusHits = 0;
  input.focus = false;
  player.flash = 0.24;
  spawnCrumbs(player.x, player.y - 24, [COLORS.paperLight, COLORS.tealLight]);
  // Successful healing must leave the focus state immediately, just like a manual cancel.
  cancelFocus();
  updateStatus(true);
}

function startBossAttack(name) {
  boss.mode = "attack";
  boss.attack = name;
  boss.attackDirection = player.x < boss.x ? -1 : 1;
  boss.facing = boss.attackDirection;
  if (name === "page_leap") {
    boss.leapTimer = 0;
    boss.leapStartX = boss.x;
    boss.leapTargetX = player.x < CANVAS_WIDTH / 2 ? 780 : 244;
    boss.leapLaunched = false;
    boss.leapLanded = false;
    boss.animator.set("idle", true);
    return;
  }
  boss.animator.set(name, true);
  boss.ringTrailPlaced = false;
}

function finishBossAttack() {
  const completedAttack = boss.attack;
  if (completedAttack === "circle_sweep" && !boss.ringTrailPlaced) {
    circleTrails.unshift({ x: boss.x, radius: 170, age: 0, life: 3.5 });
    circleTrails = circleTrails.slice(0, 3);
  }
  if (completedAttack === "page_leap") {
    boss.attacksSinceLeap = 0;
    boss.y = GROUND_Y;
  } else {
    boss.attacksSinceLeap += 1;
  }
  boss.lastAttack = completedAttack;
  boss.attack = null;
  boss.mode = "idle";
  boss.idleTimer = 0.85 + Math.random() * 0.45;
  boss.animator.set("idle", true);
}

function updateBossLeap(delta) {
  boss.leapTimer += delta;
  boss.animator.update(delta * 1000);
  const flightStart = LEAP_TELL;
  const flightEnd = flightStart + LEAP_FLIGHT;
  const impactEnd = flightEnd + LEAP_IMPACT;
  const total = impactEnd + LEAP_RECOVERY;

  if (boss.leapTimer < flightStart) {
    boss.y = GROUND_Y;
    boss.facing = player.x < boss.x ? -1 : 1;
    return;
  }

  if (boss.leapTimer < flightEnd) {
    if (!boss.leapLaunched) {
      boss.leapLaunched = true;
      spawnCrumbs(boss.x, GROUND_Y - 4, [COLORS.paperLight, COLORS.amber]);
    }
    const progress = (boss.leapTimer - flightStart) / LEAP_FLIGHT;
    const eased = progress * progress * (3 - 2 * progress);
    boss.x = boss.leapStartX + (boss.leapTargetX - boss.leapStartX) * eased;
    boss.y = GROUND_Y - Math.sin(progress * Math.PI) * 205;
    boss.facing = boss.leapTargetX < boss.leapStartX ? -1 : 1;
    return;
  }

  boss.x = boss.leapTargetX;
  boss.y = GROUND_Y;
  if (!boss.leapLanded) {
    boss.leapLanded = true;
    cameraShake = 0.2;
    spawnCrumbs(boss.x, GROUND_Y - 4, [COLORS.paperLight, COLORS.amber]);
    circleTrails.unshift({ x: boss.x, radius: 182, age: 0, life: 3.2 });
    circleTrails = circleTrails.slice(0, 3);
  }
  if (boss.leapTimer >= total) finishBossAttack();
}

function updatePlayer(delta) {
  if (debugAttackPose) {
    player.mode = "attack";
    player.attackStep = debugAttackPose.step;
    player.attackTimer = debugAttackPose.timer;
    player.attackHit = true;
    player.vx = 0;
    player.vy = 0;
    player.y = GROUND_Y;
    player.onGround = true;
    return;
  }
  player.invincible = Math.max(0, player.invincible - delta);
  player.hurtTimer = Math.max(0, player.hurtTimer - delta);
  player.flash = Math.max(0, player.flash - delta);

  if (player.mode !== "attack" && player.comboWindow > 0) {
    player.comboWindow = Math.max(0, player.comboWindow - delta);
    if (player.comboWindow === 0) player.nextAttackStep = 1;
  }

  const direction = Number(input.right) - Number(input.left);
  if (direction !== 0 && !["focus", "spell"].includes(player.mode)) player.facing = direction;

  if (player.mode === "focus") {
    player.vx = 0;
    if (!input.focus) {
      cancelFocus();
    } else {
      player.focusTimer += delta;
      if (player.focusTimer >= FOCUS_HEAL_TIME) {
        if (player.hp < player.maxHp) resolveFocus();
        else if (storyProgress.spellUnlocked) castBlankWave();
        else cancelFocus();
      }
    }
  } else if (player.mode === "spell") {
    player.spellTimer = Math.max(0, player.spellTimer - delta);
    player.vx *= Math.max(0, 1 - delta * 13);
    if (player.spellTimer <= 0) {
      player.mode = player.onGround ? "idle" : "jump";
      player.animator.set(player.onGround ? "idle" : "jump", true);
    }
  } else if (player.mode === "attack") {
    player.attackTimer += delta;
    const attackTargetVelocity = direction * ATTACK_MOVE_SPEED;
    const attackDifference = attackTargetVelocity - player.vx;
    player.vx += Math.sign(attackDifference) * Math.min(
      Math.abs(attackDifference),
      ATTACK_MOVE_ACCELERATION * delta,
    );
    resolvePlayerAttackHit();
    if (player.animator.finished) {
      if (player.attackQueued) {
        startPlayerAttack(player.attackStep === 1 ? 2 : 1);
      } else {
        player.nextAttackStep = player.attackStep === 1 ? 2 : 1;
        player.comboWindow = player.attackStep === 1 ? ATTACK_COMBO_WINDOW : 0;
        player.mode = player.onGround ? "idle" : "jump";
        player.animator.set(player.onGround ? "idle" : "jump", true);
      }
    }
  } else if (player.mode === "hurt") {
    if (player.hurtTimer <= 0) player.mode = player.onGround ? "idle" : "jump";
  } else {
    const targetVelocity = direction * 285;
    const acceleration = player.onGround ? 1900 : 1150;
    const difference = targetVelocity - player.vx;
    player.vx += Math.sign(difference) * Math.min(Math.abs(difference), acceleration * delta);
  }

  player.vy += 1800 * delta;
  player.x += player.vx * delta;
  player.y += player.vy * delta;
  player.x = Math.max(LEFT_BOUND + 34, Math.min(RIGHT_BOUND - 34, player.x));

  if (player.y >= GROUND_Y) {
    const landed = !player.onGround;
    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    if (landed) spawnCrumbs(player.x, player.y - 2, [COLORS.paperLight, COLORS.teal]);
    if (landed && player.mode === "jump") player.mode = "idle";
  } else {
    player.onGround = false;
    if (!["attack", "focus", "hurt", "spell"].includes(player.mode)) player.mode = "jump";
  }

  if (!["attack", "focus", "spell"].includes(player.mode)) {
    let nextAnimation = "idle";
    if (!player.onGround) nextAnimation = "jump";
    else if (Math.abs(player.vx) > 24) nextAnimation = "bounce_move";
    player.animator.set(nextAnimation);
  }

  player.animator.update(delta * 1000);
}

function updateHubPlayer(delta) {
  player.flash = Math.max(0, player.flash - delta);
  const direction = hubConversation || ["focus", "spell"].includes(player.mode)
    ? 0
    : Number(input.right) - Number(input.left);
  if (direction !== 0) player.facing = direction;

  if (player.mode === "focus") {
    player.vx = 0;
    if (!input.focus) {
      cancelFocus();
    } else {
      player.focusTimer += delta;
      if (player.focusTimer >= FOCUS_HEAL_TIME) castBlankWave();
    }
  } else if (player.mode === "spell") {
    player.spellTimer = Math.max(0, player.spellTimer - delta);
    if (player.spellTimer <= 0) {
      player.mode = player.onGround ? "idle" : "jump";
      player.animator.set(player.onGround ? "idle" : "jump", true);
    }
  }

  const targetVelocity = direction * 250;
  const acceleration = player.onGround ? 1800 : 1050;
  const difference = targetVelocity - player.vx;
  player.vx += Math.sign(difference) * Math.min(Math.abs(difference), acceleration * delta);

  player.vy += 1800 * delta;
  player.x += player.vx * delta;
  player.y += player.vy * delta;
  player.x = Math.max(LEFT_BOUND + 34, Math.min(RIGHT_BOUND - 34, player.x));

  if (player.y >= HUB_GROUND_Y) {
    const landed = !player.onGround;
    player.y = HUB_GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    if (landed) spawnCrumbs(player.x, player.y - 2, [COLORS.paperLight, COLORS.tealLight]);
    if (landed && player.mode === "jump") player.mode = "idle";
  } else {
    player.onGround = false;
    player.mode = "jump";
  }

  if (!["focus", "spell"].includes(player.mode)) {
    let nextAnimation = "idle";
    if (!player.onGround) nextAnimation = "jump";
    else if (Math.abs(player.vx) > 24) nextAnimation = "bounce_move";
    player.animator.set(nextAnimation);
  }
  player.animator.update(delta * 1000);
}

function updateExercisePlayer(delta) {
  player.invincible = Math.max(0, player.invincible - delta);
  player.flash = Math.max(0, player.flash - delta);

  if (player.mode !== "attack" && player.comboWindow > 0) {
    player.comboWindow = Math.max(0, player.comboWindow - delta);
    if (player.comboWindow === 0) player.nextAttackStep = 1;
  }

  const direction = Number(input.right) - Number(input.left);
  if (direction !== 0 && !["focus", "spell"].includes(player.mode)) player.facing = direction;

  if (player.mode === "focus") {
    player.vx = 0;
    if (!input.focus) {
      cancelFocus();
    } else {
      player.focusTimer += delta;
      if (player.focusTimer >= FOCUS_HEAL_TIME) {
        if (player.hp < player.maxHp) resolveFocus();
        else castBlankWave();
      }
    }
  } else if (player.mode === "spell") {
    player.spellTimer = Math.max(0, player.spellTimer - delta);
    player.vx *= Math.max(0, 1 - delta * 13);
    if (player.spellTimer <= 0) {
      player.mode = player.onGround ? "idle" : "jump";
      player.animator.set(player.onGround ? "idle" : "jump", true);
    }
  } else if (player.mode === "attack") {
    player.attackTimer += delta;
    const attackTargetVelocity = direction * ATTACK_MOVE_SPEED;
    const attackDifference = attackTargetVelocity - player.vx;
    player.vx += Math.sign(attackDifference) * Math.min(
      Math.abs(attackDifference),
      ATTACK_MOVE_ACCELERATION * delta,
    );
    if (player.animator.finished) {
      if (player.attackQueued) {
        startPlayerAttack(player.attackStep === 1 ? 2 : 1);
      } else {
        player.nextAttackStep = player.attackStep === 1 ? 2 : 1;
        player.comboWindow = player.attackStep === 1 ? ATTACK_COMBO_WINDOW : 0;
        player.mode = player.onGround ? "idle" : "jump";
        player.animator.set(player.onGround ? "idle" : "jump", true);
      }
    }
  } else {
    const targetVelocity = direction * 270;
    const acceleration = player.onGround ? 1850 : 1120;
    const difference = targetVelocity - player.vx;
    player.vx += Math.sign(difference) * Math.min(Math.abs(difference), acceleration * delta);
  }

  player.vy += 1800 * delta;
  player.x += player.vx * delta;
  player.y += player.vy * delta;
  player.x = Math.max(38, Math.min(EXERCISE_WORLD_WIDTH - 38, player.x));

  if (player.y >= EXERCISE_GROUND_Y) {
    const landed = !player.onGround;
    player.y = EXERCISE_GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    if (landed) spawnCrumbs(player.x, player.y - 2, [COLORS.paperLight, COLORS.tealLight]);
    if (landed && player.mode === "jump") player.mode = "idle";
  } else {
    player.onGround = false;
    if (!["attack", "focus", "spell"].includes(player.mode)) player.mode = "jump";
  }

  if (!["attack", "focus", "spell"].includes(player.mode)) {
    let nextAnimation = "idle";
    if (!player.onGround) nextAnimation = "jump";
    else if (Math.abs(player.vx) > 24) nextAnimation = "bounce_move";
    player.animator.set(nextAnimation);
  }
  player.animator.update(delta * 1000);

  const cameraTarget = Math.max(0, Math.min(
    EXERCISE_WORLD_WIDTH - CANVAS_WIDTH,
    player.x - CANVAS_WIDTH * 0.42,
  ));
  const follow = reducedMotion ? 1 : Math.min(1, delta * 6.5);
  exerciseCameraX += (cameraTarget - exerciseCameraX) * follow;
}

function updateChapter2Player(delta) {
  player.invincible = Math.max(0, player.invincible - delta);
  player.hurtTimer = Math.max(0, player.hurtTimer - delta);
  player.flash = Math.max(0, player.flash - delta);
  chapter2SavePulse = Math.max(0, chapter2SavePulse - delta);
  chapter2SaveNotice = Math.max(0, chapter2SaveNotice - delta);

  if (chapter2Resting) {
    chapter2RestTime += delta;
    player.x = CHAPTER2_CHECKPOINT_X;
    player.y = CHAPTER2_CHECKPOINT_Y;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    player.mode = "idle";
    player.animator.set("idle");
    player.animator.update(delta * 1000 * 0.55);
    const restCameraTarget = Math.max(0, Math.min(
      CHAPTER2_WORLD_WIDTH - CANVAS_WIDTH,
      player.x - CANVAS_WIDTH * 0.42,
    ));
    const restFollow = reducedMotion ? 1 : Math.min(1, delta * 6.5);
    chapter2CameraX += (restCameraTarget - chapter2CameraX) * restFollow;
    return;
  }

  if (player.mode !== "attack" && player.comboWindow > 0) {
    player.comboWindow = Math.max(0, player.comboWindow - delta);
    if (player.comboWindow === 0) player.nextAttackStep = 1;
  }

  const direction = hubConversation ? 0 : Number(input.right) - Number(input.left);
  if (direction !== 0 && !["focus", "spell"].includes(player.mode)) player.facing = direction;

  if (player.mode === "focus") {
    player.vx = 0;
    if (!input.focus) {
      cancelFocus();
    } else {
      player.focusTimer += delta;
      if (player.focusTimer >= FOCUS_HEAL_TIME) {
        if (player.hp < player.maxHp) resolveFocus();
        else castBlankWave();
      }
    }
  } else if (player.mode === "spell") {
    player.spellTimer = Math.max(0, player.spellTimer - delta);
    player.vx *= Math.max(0, 1 - delta * 13);
    if (player.spellTimer <= 0) {
      player.mode = player.onGround ? "idle" : "jump";
      player.animator.set(player.onGround ? "idle" : "jump", true);
    }
  } else if (player.mode === "attack") {
    player.attackTimer += delta;
    const attackTargetVelocity = direction * ATTACK_MOVE_SPEED;
    const attackDifference = attackTargetVelocity - player.vx;
    player.vx += Math.sign(attackDifference) * Math.min(
      Math.abs(attackDifference),
      ATTACK_MOVE_ACCELERATION * delta,
    );
    if (player.animator.finished) {
      if (player.attackQueued) {
        startPlayerAttack(player.attackStep === 1 ? 2 : 1);
      } else {
        player.nextAttackStep = player.attackStep === 1 ? 2 : 1;
        player.comboWindow = player.attackStep === 1 ? ATTACK_COMBO_WINDOW : 0;
        player.mode = player.onGround ? "idle" : "jump";
        player.animator.set(player.onGround ? "idle" : "jump", true);
      }
    }
  } else if (player.mode === "hurt") {
    if (player.hurtTimer <= 0) player.mode = player.onGround ? "idle" : "jump";
  } else {
    const targetVelocity = direction * 270;
    const acceleration = player.onGround ? 1850 : 1120;
    const difference = targetVelocity - player.vx;
    player.vx += Math.sign(difference) * Math.min(Math.abs(difference), acceleration * delta);
  }

  const previousY = player.y;
  player.vy += 1800 * delta;
  player.x += player.vx * delta;
  player.y += player.vy * delta;
  player.x = Math.max(38, Math.min(CHAPTER2_WORLD_WIDTH - 38, player.x));

  let landingY = Infinity;
  if (player.vy >= 0) {
    CHAPTER2_PLATFORMS.forEach((platform) => {
      const horizontallyInside = player.x + 23 > platform.x && player.x - 23 < platform.x + platform.width;
      if (horizontallyInside && previousY <= platform.y && player.y >= platform.y) {
        landingY = Math.min(landingY, platform.y);
      }
    });
  }

  if (landingY < Infinity) {
    const landed = !player.onGround || Math.abs(previousY - landingY) > 2;
    player.y = landingY;
    player.vy = 0;
    player.onGround = true;
    if (landed) spawnCrumbs(player.x, player.y - 2, [COLORS.paperLight, COLORS.teal]);
    if (landed && player.mode === "jump") player.mode = "idle";
  } else {
    player.onGround = false;
    if (!["attack", "focus", "hurt", "spell"].includes(player.mode)) player.mode = "jump";
  }

  CHAPTER2_HAZARDS.forEach((hazard) => {
    const onInk = player.y >= CHAPTER2_GROUND_Y - 2
      && player.x + 18 > hazard.x
      && player.x - 18 < hazard.x + hazard.width;
    if (onInk) hurtPlayer(hazard.x + hazard.width / 2);
  });

  CHAPTER2_FRAGMENTS.forEach((fragment) => {
    if (storyProgress.chapter2Fragments.includes(fragment.id)) return;
    const closeX = Math.abs(player.x - fragment.x) < 32;
    const closeY = Math.abs((player.y - 34) - fragment.y) < 48;
    if (!closeX || !closeY) return;
    const collected = [...storyProgress.chapter2Fragments, fragment.id];
    saveStoryProgress({ chapter2Fragments: collected });
    spawnCrumbs(fragment.x, fragment.y, [COLORS.paperLight, COLORS.tealLight, COLORS.danger]);
    playTone({ type: "triangle", frequency: 330, endFrequency: 690, duration: 0.16, gain: 0.045 });
  });

  if (player.y > CANVAS_HEIGHT + 120) respawnChapter2();

  if (!["attack", "focus", "spell"].includes(player.mode)) {
    let nextAnimation = "idle";
    if (!player.onGround) nextAnimation = "jump";
    else if (Math.abs(player.vx) > 24) nextAnimation = "bounce_move";
    player.animator.set(nextAnimation);
  }
  player.animator.update(delta * 1000);

  const cameraTarget = Math.max(0, Math.min(
    CHAPTER2_WORLD_WIDTH - CANVAS_WIDTH,
    player.x - CANVAS_WIDTH * 0.42,
  ));
  const follow = reducedMotion ? 1 : Math.min(1, delta * 6.5);
  chapter2CameraX += (cameraTarget - chapter2CameraX) * follow;
}

function currentRingRadius() {
  if (boss.attack !== "circle_sweep") return 0;
  const frame = boss.animator.frame;
  if (frame < 5 || frame > 8) return 0;
  return 48 + ((frame - 5) / 3) * 135;
}

function updateBoss(delta) {
  boss.flash = Math.max(0, boss.flash - delta);
  if (bossFrozen || boss.hp <= 0) {
    boss.animator.update(delta * 1000);
    return;
  }

  boss.facing = player.x < boss.x ? -1 : 1;
  if (boss.mode === "idle") {
    boss.idleTimer -= delta;
    boss.animator.update(delta * 1000);
    if (boss.idleTimer <= 0) {
      const next = boss.attacksSinceLeap >= 2
        ? "page_leap"
        : boss.lastAttack === "needle_thrust" ? "circle_sweep" : "needle_thrust";
      startBossAttack(next);
    }
  } else {
    if (boss.attack === "page_leap") {
      updateBossLeap(delta);
    } else {
      boss.animator.update(delta * 1000);
      if (boss.attack === "needle_thrust" && [5, 6, 7].includes(boss.animator.frame)) {
        boss.x += boss.attackDirection * 760 * delta;
        boss.x = Math.max(150, Math.min(874, boss.x));
      }
      if (boss.animator.finished) finishBossAttack();
    }
  }

  const playerCollision = playerBox();
  if (overlaps(playerCollision, bossBodyBox())) hurtPlayer(boss.x);

  const ringRadius = currentRingRadius();
  if (ringRadius > 0 && player.y > GROUND_Y - 62) {
    const distance = Math.abs(player.x - boss.x);
    if (Math.abs(distance - ringRadius) < 28) hurtPlayer(boss.x);
  }
  const leapRadius = currentLeapRadius();
  if (leapRadius > 0 && player.y > GROUND_Y - 62) {
    const distance = Math.abs(player.x - boss.x);
    if (Math.abs(distance - leapRadius) < 30) hurtPlayer(boss.x);
  }
}

function currentLeapRadius() {
  if (boss.attack !== "page_leap") return 0;
  const impactStart = LEAP_TELL + LEAP_FLIGHT;
  if (boss.leapTimer < impactStart || boss.leapTimer > impactStart + LEAP_IMPACT) return 0;
  const progress = (boss.leapTimer - impactStart) / LEAP_IMPACT;
  return 42 + progress * 140;
}

function pushCorrectionMark(mark) {
  correctionMarks.push({ age: 0, life: 3.2, ...mark });
  correctionMarks = correctionMarks.slice(-8);
}

function startCorrectionPhaseShift() {
  correctionBoss.phaseTransitioned = true;
  correctionBoss.mode = "phase_shift";
  correctionBoss.attack = null;
  correctionBoss.stage = "gather";
  correctionBoss.timer = 0;
  correctionBoss.startX = correctionBoss.x;
  correctionBoss.targetX = CANVAS_WIDTH / 2;
  correctionBoss.pose = 14;
  correctionBoss.phaseShiftImpact = false;
  correctionBoss.y = GROUND_Y;
  correctionMarks = correctionMarks.slice(-3);
  playTone({ type: "sine", frequency: 92, endFrequency: 56, duration: 0.46, gain: 0.08 });
  playNoise({ duration: 0.34, gain: 0.035, frequency: 320, endFrequency: 110 });
}

function updateCorrectionPhaseShift(delta) {
  correctionBoss.timer += delta;
  const time = correctionBoss.timer;
  if (time < 0.46) {
    const gather = time / 0.46;
    correctionBoss.pose = 14;
    correctionBoss.x = correctionBoss.startX + (CANVAS_WIDTH / 2 - correctionBoss.startX) * gather * 0.35;
    correctionBoss.y = GROUND_Y;
    return;
  }
  if (time < 0.98) {
    const leap = (time - 0.46) / 0.52;
    const eased = leap * leap * (3 - 2 * leap);
    correctionBoss.x = correctionBoss.startX + (CANVAS_WIDTH / 2 - correctionBoss.startX) * eased;
    correctionBoss.y = GROUND_Y - Math.sin(leap * Math.PI) * 238;
    correctionBoss.pose = leap < 0.48 ? 4 : 5;
    return;
  }

  correctionBoss.x = CANVAS_WIDTH / 2;
  correctionBoss.y = GROUND_Y;
  correctionBoss.pose = time < 1.28 ? 15 : 16;
  if (!correctionBoss.phaseShiftImpact) {
    correctionBoss.phaseShiftImpact = true;
    cameraShake = 0.7;
    hitStop = 0.11;
    pushCorrectionMark({ type: "circle", x: CANVAS_WIDTH / 2, y: GROUND_Y - 9, radius: 278, life: 4.2 });
    pushCorrectionMark({ type: "line", x1: 158, x2: 866, y: GROUND_Y - 20, life: 4.2 });
    spawnCrumbs(CANVAS_WIDTH / 2, GROUND_Y - 18, [COLORS.paperLight, COLORS.danger, COLORS.amber]);
    playNoise({ duration: 0.24, gain: 0.12, filterType: "lowpass", frequency: 1450, endFrequency: 120 });
    playTone({ type: "square", frequency: 180, endFrequency: 42, duration: 0.26, gain: 0.065 });
  }
  if (time < 1.3) {
    const radius = 32 + ((time - 0.98) / 0.32) * 286;
    const distance = Math.abs(player.x - CANVAS_WIDTH / 2);
    if (Math.abs(distance - radius) < 34 && player.y > GROUND_Y - 72) {
      hurtPlayer(CANVAS_WIDTH / 2);
    }
  }
  if (time >= 1.62) {
    correctionBoss.phase = 2;
    correctionBoss.mode = "idle";
    correctionBoss.stage = "idle";
    correctionBoss.timer = 0;
    correctionBoss.idleTimer = CORRECTION_PACING[2].openingIdle;
    correctionBoss.pose = 14;
    correctionBoss.attackCount = 0;
    correctionBoss.phaseShiftImpact = false;
  }
}

function finishCorrectionAttack() {
  correctionBoss.lastAttack = correctionBoss.attack;
  correctionBoss.attack = null;
  correctionBoss.stage = "idle";
  correctionBoss.mode = "idle";
  correctionBoss.timer = 0;
  correctionBoss.pose = correctionBoss.phase === 2 ? 8 : 16;
  correctionBoss.idleTimer = CORRECTION_PACING[correctionBoss.phase].idle;
  correctionBoss.attackCount += 1;
  correctionBoss.y = GROUND_Y;
}

function startCorrectionAttack(name) {
  correctionBoss.mode = "attack";
  correctionBoss.attack = name;
  correctionBoss.stage = "tell";
  correctionBoss.timer = 0;
  correctionBoss.startX = correctionBoss.x;
  correctionBoss.impactResolved = false;
  correctionBoss.facing = player.x < correctionBoss.x ? -1 : 1;
  if (name === "grading_thrust") {
    correctionBoss.targetX = correctionBoss.facing < 0
      ? CORRECTION_LEFT_BOUND + 82
      : CORRECTION_RIGHT_BOUND - 82;
    correctionBoss.dashChain = correctionBoss.phase === 2
      && correctionBoss.attackCount > 0
      && correctionBoss.attackCount % 6 === 0 ? 1 : 0;
    correctionBoss.pose = 1;
  } else if (name === "hook_check") {
    correctionBoss.targetX = correctionBoss.x < CANVAS_WIDTH / 2 ? 786 : 238;
    correctionBoss.pose = 4;
  } else if (name === "ink_spray") {
    const center = Math.max(260, Math.min(764, player.x));
    correctionBoss.sprayTargets = [center - 132, center, center + 132];
    correctionBoss.pose = 12;
  } else {
    correctionBoss.targetMarkX = Math.max(150, Math.min(874, player.x));
    correctionBoss.pose = 6;
  }
  playTone({ type: "triangle", frequency: 410, endFrequency: 690, duration: 0.09, gain: 0.025 });
}

function updateCorrectionBoss(delta) {
  if (!correctionBoss) return;
  const pacing = CORRECTION_PACING[correctionBoss.phase];
  correctionBoss.flash = Math.max(0, correctionBoss.flash - delta);
  if (correctionBossFrozen || correctionBoss.hp <= 0) return;
  if (correctionBoss.mode === "phase_shift") {
    updateCorrectionPhaseShift(delta);
    return;
  }

  if (correctionBoss.mode === "idle") {
    correctionBoss.facing = player.x < correctionBoss.x ? -1 : 1;
    correctionBoss.idleTimer -= delta;
    correctionBoss.pose = correctionBoss.phase === 2
      ? (Math.sin(correctionTime * 3.8) > 0.1 ? 14 : 8)
      : (Math.sin(correctionTime * 3.8) > 0.9 ? 16 : 0);
    if (correctionBoss.idleTimer <= 0) {
      const sequence = correctionBoss.phase === 2
        ? ["grading_thrust", "ink_spray", "hook_check", "grading_thrust", "circle_mark"]
        : ["grading_thrust", "hook_check", "circle_mark"];
      startCorrectionAttack(sequence[correctionBoss.attackCount % sequence.length]);
    }
  } else if (correctionBoss.attack === "grading_thrust") {
    correctionBoss.timer += delta;
    const tellDuration = pacing.thrustTell;
    const dashDuration = pacing.thrustDash;
    const recoverDuration = pacing.thrustRecover;
    if (correctionBoss.stage === "tell") {
      const tellProgress = correctionBoss.timer / tellDuration;
      correctionBoss.pose = tellProgress < 0.12 ? 24
        : tellProgress < 0.28 ? 1
          : tellProgress < 0.44 ? 25
            : tellProgress < 0.6 ? 18
              : tellProgress < 0.78 ? 26 : 2;
      correctionBoss.facing = correctionBoss.targetX < correctionBoss.x ? -1 : 1;
      if (correctionBoss.timer >= tellDuration) {
        correctionBoss.stage = "dash";
        correctionBoss.timer = 0;
        correctionBoss.startX = correctionBoss.x;
        cameraShake = Math.max(cameraShake, 0.11);
        playNoise({ duration: 0.11, gain: 0.05, frequency: 1800, endFrequency: 280 });
        playTone({ type: "sawtooth", frequency: 240, endFrequency: 82, duration: 0.1, gain: 0.025 });
      }
    } else if (correctionBoss.stage === "dash") {
      const progress = Math.min(1, correctionBoss.timer / dashDuration);
      correctionBoss.pose = progress < 0.12 ? 27 : progress < 0.28 ? 19 : progress < 0.44 ? 28 : 3;
      const eased = 1 - Math.pow(1 - progress, 3);
      correctionBoss.x = correctionBoss.startX + (correctionBoss.targetX - correctionBoss.startX) * eased;
      if (overlaps(playerBox(), correctionBossBodyBox())) hurtPlayer(correctionBoss.x);
      if (progress >= 1) {
        pushCorrectionMark({ type: "line", x1: correctionBoss.startX, x2: correctionBoss.x, y: GROUND_Y - 23 });
        if (correctionBoss.dashChain > 0) {
          correctionBoss.stage = "rebound";
          correctionBoss.timer = 0;
          correctionBoss.pose = 1;
          correctionBoss.targetX = correctionBoss.x < CANVAS_WIDTH / 2
            ? CORRECTION_RIGHT_BOUND - 82
            : CORRECTION_LEFT_BOUND + 82;
          correctionBoss.dashChain -= 1;
        } else {
          correctionBoss.stage = "recover";
          correctionBoss.timer = 0;
          correctionBoss.pose = 19;
        }
      }
    } else if (correctionBoss.stage === "rebound") {
      const reboundDuration = pacing.rebound;
      const reboundProgress = correctionBoss.timer / reboundDuration;
      correctionBoss.pose = reboundProgress < 0.18 ? 28
        : reboundProgress < 0.36 ? 19
          : reboundProgress < 0.54 ? 27
            : reboundProgress < 0.74 ? 26 : 2;
      correctionBoss.facing = correctionBoss.targetX < correctionBoss.x ? -1 : 1;
      if (correctionBoss.timer >= reboundDuration) {
        correctionBoss.stage = "dash";
        correctionBoss.timer = 0;
        correctionBoss.startX = correctionBoss.x;
        playNoise({ duration: 0.1, gain: 0.045, frequency: 1600, endFrequency: 240 });
      }
    } else {
      const recoverProgress = correctionBoss.timer / recoverDuration;
      correctionBoss.pose = recoverProgress < 0.12 ? 28
        : recoverProgress < 0.28 ? 19
          : recoverProgress < 0.48 ? 29
            : recoverProgress < 0.72 ? 23
              : recoverProgress < 0.9 ? 30 : 16;
      if (correctionBoss.timer >= recoverDuration) finishCorrectionAttack();
    }
  } else if (correctionBoss.attack === "hook_check") {
    correctionBoss.timer += delta;
    if (correctionBoss.stage === "tell") {
      const hookTellDuration = pacing.hookTell;
      const hookTellProgress = correctionBoss.timer / hookTellDuration;
      correctionBoss.pose = hookTellProgress < 0.38 ? 35 : 4;
      if (correctionBoss.timer >= hookTellDuration) {
        correctionBoss.stage = "flight";
        correctionBoss.timer = 0;
        correctionBoss.startX = correctionBoss.x;
        correctionBoss.facing = correctionBoss.targetX < correctionBoss.x ? -1 : 1;
        spawnCrumbs(correctionBoss.x, GROUND_Y - 4, [COLORS.paperLight, COLORS.danger]);
      }
    } else if (correctionBoss.stage === "flight") {
      const flightDuration = pacing.hookFlight;
      const progress = Math.min(1, correctionBoss.timer / flightDuration);
      const eased = progress * progress * (3 - 2 * progress);
      correctionBoss.x = correctionBoss.startX + (correctionBoss.targetX - correctionBoss.startX) * eased;
      correctionBoss.y = GROUND_Y - Math.sin(progress * Math.PI) * 214;
      correctionBoss.pose = progress < 0.18 ? 4
        : progress < 0.38 ? 36
          : progress < 0.58 ? 20
            : progress < 0.8 ? 37 : 5;
      if (overlaps(playerBox(), correctionBossBodyBox())) hurtPlayer(correctionBoss.x);
      if (progress >= 1) {
        correctionBoss.stage = "impact";
        correctionBoss.timer = 0;
        correctionBoss.y = GROUND_Y;
        correctionBoss.pose = 7;
        correctionBoss.impactResolved = false;
      }
    } else if (correctionBoss.stage === "impact") {
      correctionBoss.pose = correctionBoss.timer < 0.08 ? 38 : 7;
      if (!correctionBoss.impactResolved) {
        correctionBoss.impactResolved = true;
        cameraShake = 0.23;
        pushCorrectionMark({ type: "check", x: correctionBoss.x, y: GROUND_Y - 8, facing: correctionBoss.facing });
        spawnCrumbs(correctionBoss.x, GROUND_Y - 10, [COLORS.paperLight, COLORS.danger]);
        playMeleeImpactSound("melee_down");
      }
      if (Math.abs(player.x - correctionBoss.x) < 104 && player.y > GROUND_Y - 82) {
        hurtPlayer(correctionBoss.x);
      }
      if (correctionBoss.timer >= pacing.hookImpact) {
        correctionBoss.stage = "recover";
        correctionBoss.timer = 0;
        correctionBoss.pose = 8;
      }
    } else {
      const hookRecoverDuration = pacing.hookRecover;
      const hookRecoverProgress = correctionBoss.timer / hookRecoverDuration;
      correctionBoss.pose = hookRecoverProgress < 0.2 ? 39
        : hookRecoverProgress < 0.52 ? 23
          : hookRecoverProgress < 0.82 ? 30 : 16;
      if (correctionBoss.timer >= hookRecoverDuration) finishCorrectionAttack();
    }
  } else if (correctionBoss.attack === "ink_spray") {
    correctionBoss.timer += delta;
    if (correctionBoss.stage === "tell") {
      const sprayTellProgress = correctionBoss.timer / pacing.sprayTell;
      correctionBoss.pose = sprayTellProgress < 0.14 ? 24
        : sprayTellProgress < 0.3 ? 12
          : sprayTellProgress < 0.46 ? 31
            : sprayTellProgress < 0.62 ? 21
              : sprayTellProgress < 0.8 ? 32 : 13;
      if (correctionBoss.timer >= pacing.sprayTell) {
        correctionBoss.stage = "spray";
        correctionBoss.timer = 0;
        correctionBoss.pose = 22;
        correctionBoss.sprayTargets.forEach((targetX, index) => {
          correctionInkSpills.push({
            x: correctionBoss.x,
            y: correctionBoss.y - 132,
            startX: correctionBoss.x,
            startY: correctionBoss.y - 132,
            targetX,
            age: 0,
            delay: index * 0.22,
            flight: 0.72 + index * 0.06,
            landed: false,
            poolAge: 0,
            poolLife: 2.6,
            radius: 38,
          });
        });
        playNoise({ duration: 0.28, gain: 0.055, frequency: 980, endFrequency: 2300, q: 0.55 });
      }
    } else if (correctionBoss.stage === "spray") {
      const sprayProgress = correctionBoss.timer / pacing.sprayRelease;
      correctionBoss.pose = sprayProgress < 0.14 ? 33
        : sprayProgress < 0.3 ? 22
          : sprayProgress < 0.5 ? 34
            : sprayProgress < 0.7 ? 23 : 16;
      if (correctionBoss.timer >= pacing.sprayRelease) {
        correctionBoss.stage = "recover";
        correctionBoss.timer = 0;
        correctionBoss.pose = 16;
      }
    } else {
      const sprayRecoverProgress = correctionBoss.timer / pacing.sprayRecover;
      correctionBoss.pose = sprayRecoverProgress < 0.2 ? 34
        : sprayRecoverProgress < 0.52 ? 23
          : sprayRecoverProgress < 0.84 ? 30 : 16;
      if (correctionBoss.timer >= pacing.sprayRecover) finishCorrectionAttack();
    }
  } else if (correctionBoss.attack === "circle_mark") {
    correctionBoss.timer += delta;
    if (correctionBoss.stage === "tell") {
      const circleTellDuration = pacing.circleTell;
      correctionBoss.pose = correctionBoss.timer < circleTellDuration * 0.36 ? 40 : 6;
      if (correctionBoss.timer >= circleTellDuration) {
        correctionBoss.stage = "impact";
        correctionBoss.timer = 0;
        correctionBoss.pose = 7;
        correctionBoss.impactResolved = false;
        playTone({ type: "square", frequency: 540, endFrequency: 96, duration: 0.16, gain: 0.035 });
      }
    } else if (correctionBoss.stage === "impact") {
      const radius = 24 + Math.min(1, correctionBoss.timer / pacing.circleImpact) * 92;
      if (Math.abs(player.x - correctionBoss.targetMarkX) < radius && player.y > GROUND_Y - 76) {
        hurtPlayer(correctionBoss.targetMarkX);
      }
      if (correctionBoss.timer >= pacing.circleImpact) {
        pushCorrectionMark({ type: "circle", x: correctionBoss.targetMarkX, y: GROUND_Y - 9, radius: 112 });
        correctionBoss.stage = "recover";
        correctionBoss.timer = 0;
        correctionBoss.pose = 8;
      }
    } else {
      const circleRecoverDuration = pacing.circleRecover;
      const circleRecoverProgress = correctionBoss.timer / circleRecoverDuration;
      correctionBoss.pose = circleRecoverProgress < 0.22 ? 41
        : circleRecoverProgress < 0.56 ? 23
          : circleRecoverProgress < 0.84 ? 30 : 16;
      if (correctionBoss.timer >= circleRecoverDuration) finishCorrectionAttack();
    }
  }

  const bossBodyIsDangerous = correctionBoss.mode !== "defeated"
    && correctionBoss.mode !== "phase_shift"
    && correctionBoss.stage !== "recover";
  if (bossBodyIsDangerous && overlaps(playerBox(), correctionBossBodyBox())) {
    hurtPlayer(correctionBoss.x);
  }
  const gutterEdge = correctionBoss.phase === 2 ? 128 : 108;
  if (player.y >= GROUND_Y - 2 && (player.x < gutterEdge || player.x > CANVAS_WIDTH - gutterEdge)) {
    hurtPlayer(player.x < CANVAS_WIDTH / 2 ? 32 : CANVAS_WIDTH - 32);
  }
}

function updateCorrectionInkSpills(delta) {
  correctionInkSpills.forEach((spill) => {
    spill.age += delta;
    if (!spill.landed) {
      const localAge = spill.age - spill.delay;
      if (localAge < 0) return;
      const progress = Math.min(1, localAge / spill.flight);
      const eased = progress * progress * (3 - 2 * progress);
      spill.x = spill.startX + (spill.targetX - spill.startX) * eased;
      spill.y = spill.startY + (GROUND_Y - 10 - spill.startY) * progress - Math.sin(progress * Math.PI) * 164;
      if (progress >= 1) {
        spill.landed = true;
        spill.x = spill.targetX;
        spill.y = GROUND_Y - 6;
        spill.poolAge = 0;
        cameraShake = Math.max(cameraShake, 0.1);
        spawnCrumbs(spill.x, GROUND_Y - 8, [COLORS.danger, "#7f3940", COLORS.paperLight]);
        playTone({ type: "sine", frequency: 150, endFrequency: 62, duration: 0.11, gain: 0.035 });
      }
      return;
    }
    spill.poolAge += delta;
    if (
      phase === "correction_fight"
      && player.y >= GROUND_Y - 5
      && Math.abs(player.x - spill.x) < spill.radius
    ) {
      hurtPlayer(spill.x);
    }
  });
  correctionInkSpills = correctionInkSpills.filter((spill) => (
    !spill.landed || spill.poolAge < spill.poolLife
  ));
}

function updateEffects(delta, freezeImpacts = false) {
  correctionMarks.forEach((mark) => {
    mark.age += delta;
  });
  correctionMarks = correctionMarks.filter((mark) => mark.age < mark.life);
  circleTrails.forEach((trail) => {
    trail.age += delta;
  });
  circleTrails = circleTrails.filter((trail) => trail.age < trail.life);

  particles.forEach((particle) => {
    particle.life -= delta;
    particle.vy += 650 * delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
  });
  particles = particles.filter((particle) => particle.life > 0);
  if (!freezeImpacts) {
    impactBursts.forEach((burst) => {
      burst.age += delta;
    });
  }
  impactBursts = impactBursts.filter((burst) => burst.age < burst.life);
  cameraShake = Math.max(0, cameraShake - delta);
}

function blankWaveBox(wave) {
  return {
    x: wave.direction > 0 ? wave.x - 12 : wave.x - 82,
    y: wave.y - 18,
    width: 94,
    height: 36,
  };
}

function updateBlankWaves(delta) {
  const trainingBox = { x: 198, y: HUB_GROUND_Y - 104, width: 80, height: 100 };
  blankWaves.forEach((wave) => {
    wave.age += delta;
    wave.x += wave.direction * SPELL_SPEED * delta;
    if (phase === "playing" && !wave.hitBoss && overlaps(blankWaveBox(wave), bossBodyBox())) {
      wave.hitBoss = true;
      wave.life = Math.min(wave.life, wave.age + 0.12);
      damageBoss(SPELL_DAMAGE, false, "spell", wave.direction);
    }
    if (
      phase === "correction_fight"
      && !wave.hitBoss
      && overlaps(blankWaveBox(wave), correctionBossBodyBox())
    ) {
      wave.hitBoss = true;
      wave.life = Math.min(wave.life, wave.age + 0.12);
      damageCorrectionBoss(SPELL_DAMAGE, false, "spell", wave.direction);
    }
    if (
      phase === "hub"
      && storyProgress.spellUnlocked
      && !storyProgress.trainingComplete
      && !wave.hitTarget
      && overlaps(blankWaveBox(wave), trainingBox)
    ) {
      wave.hitTarget = true;
      wave.life = Math.min(wave.life, wave.age + 0.12);
      const impactX = wave.x + wave.direction * 54;
      spawnImpactBurst(impactX, wave.y, wave.direction, "spell");
      playBlankWaveImpactSound();
      cameraShake = 0.22;
      hitStop = 0.07;
      finishSpellTraining();
    }
  });
  const waveWorldWidth = phase === "chapter2"
    ? CHAPTER2_WORLD_WIDTH
    : phase === "exercise" ? EXERCISE_WORLD_WIDTH : CANVAS_WIDTH;
  blankWaves = blankWaves.filter((wave) => (
    wave.age < wave.life && wave.x > -120 && wave.x < waveWorldWidth + 120
  ));

  if (phase === "hub" && trainingTargetHit && !storyProgress.redRouteOpen) {
    redInkProgress = Math.min(1, redInkProgress + delta * 1.45);
    if (trainingFinishTimer > 0) {
      trainingFinishTimer -= delta;
      if (trainingFinishTimer <= 0 && !hubConversation) {
        trainingFinishTimer = -1;
        openScriptedHubDialogue(RED_INK_REVEAL_SCENE, "red-ink-reveal", () => {
          redInkProgress = 1;
          saveStoryProgress({ redRouteOpen: true });
        });
      }
    }
  }
}

function updateStatus(force = false) {
  if (!force && statusTimer > 0) return;
  statusTimer = 0.1;
  if (!player || !boss) return;
  const ready = player.focusHits >= player.focusNeeded
    ? (storyProgress.spellUnlocked ? "可留白 / 聚集" : "可聚集")
    : `${player.focusHits}/${player.focusNeeded}`;
  if (phase === "hub") {
    const target = nearestHubTarget();
    if (hubConversation) {
      const entry = currentHubEntry();
      gameStatus.textContent = `${entry.name} · ${entry.role}`;
    } else if (target?.id === HUB_EXIT.id) {
      gameStatus.textContent = arcDefeated
        ? "回忆之圆 · 按 E 重温与「弧」的战斗"
        : "夕照练习册 · 按 E 挑战圆规「弧」";
    } else if (target?.id === HUB_CHAPTER2_EXIT.id) {
      gameStatus.textContent = "夕照页边 · 按 E 进入练习册过渡走廊";
    } else if (target) {
      gameStatus.textContent = `${target.name} · 按 E 交谈`;
    } else {
      gameStatus.textContent = lessonGuide() || "放学后的第三排 · 这里没有危险，慢慢走走吧";
    }
  } else if (phase === "exercise") {
    const target = nearestExerciseTarget();
    gameStatus.textContent = target
      ? `${target.name} · 按 E ${target.id === "exercise-return" ? "回到第三排" : "进入红墨走廊"}`
      : "夕照练习册 · 沿着没有闭合的圆继续向右";
  } else if (phase === "chapter2") {
    const target = nearestChapter2Target();
    const targetText = chapter2Resting
      ? " · 余白正在夹桥上休息 · 移动即可起身"
      : target ? ` · ${target.name} · 按 E` : "";
    gameStatus.textContent = `红墨走廊 · 页角 ${chapter2FragmentCount()}/${CHAPTER2_FRAGMENTS.length}${targetText}`;
  } else if (phase === "correction_fight") {
    gameStatus.textContent = `余白 ${player.hp}/${player.maxHp} · 聚集 ${ready} · 改 ${correctionBoss?.hp ?? 0}/${correctionBoss?.maxHp ?? CORRECTION_BOSS_MAX_HP}`;
  } else if (phase === "correction_intro") {
    gameStatus.textContent = "订正页审判台 · 红笔「改」挡住了后页";
  } else if (phase === "correction_outro") {
    gameStatus.textContent = "第二章 · 朱批封条已经打开";
  } else if (phase === "defeat" && lastDefeatWasCorrection) {
    gameStatus.textContent = `订正失败 · 改 ${correctionBoss?.hp ?? 0}/${correctionBoss?.maxHp ?? CORRECTION_BOSS_MAX_HP}`;
  } else if (phase === "boss_outro") {
    gameStatus.textContent = bossFightWasRematch
      ? "回忆重画完成 · 已有剧情与能力保持不变"
      : `战后 · 缺口 ${Math.round(outroGapProgress * 100)}% · 弧将加入第三排`;
  } else {
    gameStatus.textContent = `余白 ${player.hp}/${player.maxHp} · 聚集 ${ready} · 弧 ${boss.hp}/${boss.maxHp}`;
  }
  gameStatus.dataset.playerHp = String(player.hp);
  gameStatus.dataset.focusHits = String(player.focusHits);
  const statusUsesCorrectionBoss = phase.startsWith("correction_") || (phase === "defeat" && lastDefeatWasCorrection);
  gameStatus.dataset.bossHp = String(statusUsesCorrectionBoss ? (correctionBoss?.hp ?? 0) : boss.hp);
  gameStatus.dataset.phase = phase;
  gameStatus.dataset.playerX = String(Math.round(player.x));
  gameStatus.dataset.playerY = String(Math.round(player.y));
  gameStatus.dataset.playerFacing = String(player.facing);
  gameStatus.dataset.bossX = String(Math.round(statusUsesCorrectionBoss ? (correctionBoss?.x ?? 0) : boss.x));
  gameStatus.dataset.bossY = String(Math.round(statusUsesCorrectionBoss ? (correctionBoss?.y ?? 0) : boss.y));
  gameStatus.dataset.playerMode = player.mode;
  gameStatus.dataset.attackFrame = player.mode === "attack" ? String(player.animator.frame) : "-1";
  gameStatus.dataset.attackTimer = player.mode === "attack" ? player.attackTimer.toFixed(3) : "-1";
  gameStatus.dataset.attackStep = player.mode === "attack" ? String(player.attackStep) : "0";
  gameStatus.dataset.comboWindow = player.comboWindow.toFixed(3);
  const attackPose = getPlayerAttackPose();
  gameStatus.dataset.attackPose = player.mode === "attack"
    ? [
        attackPose.phase,
        attackPose.x.toFixed(2),
        attackPose.y.toFixed(2),
        attackPose.rotation.toFixed(3),
        attackPose.scaleX.toFixed(3),
        attackPose.scaleY.toFixed(3),
        attackPose.skewX.toFixed(3),
      ].join(",")
    : "neutral,0,0,0,1,1,0";
  gameStatus.dataset.attackQueued = String(player.attackQueued);
  gameStatus.dataset.attackHitDelayMs = player.lastAttackHitDelayMs == null
    ? ""
    : String(player.lastAttackHitDelayMs);
  gameStatus.dataset.bossMode = statusUsesCorrectionBoss
    ? (correctionBoss?.attack || correctionBoss?.mode || "idle")
    : boss.attack || boss.mode;
  gameStatus.dataset.bossStage = statusUsesCorrectionBoss ? (correctionBoss?.stage ?? "") : "";
  gameStatus.dataset.bossFrame = statusUsesCorrectionBoss
    ? String(correctionBoss?.pose ?? 0)
    : String(boss.animator.frame);
  gameStatus.dataset.bossTimer = statusUsesCorrectionBoss
    ? (correctionBoss?.timer ?? 0).toFixed(3)
    : "0.000";
  gameStatus.dataset.bossVulnerable = String(
    statusUsesCorrectionBoss && correctionBoss?.stage === "recover"
  );
  gameStatus.dataset.correctionPhase = String(correctionBoss?.phase ?? 0);
  gameStatus.dataset.inkSpills = String(correctionInkSpills.length);
  gameStatus.dataset.nearby = phase === "hub"
    ? (nearestHubTarget()?.id ?? "")
    : phase === "exercise"
      ? (nearestExerciseTarget()?.id ?? "")
      : phase === "chapter2" ? (nearestChapter2Target()?.id ?? "") : "";
  gameStatus.dataset.dialogue = hubConversation?.id ?? "";
  gameStatus.dataset.chapter2Resting = String(chapter2Resting);
  gameStatus.dataset.chapter2CheckpointActive = String(storyProgress.chapter2CheckpointActive);
  gameStatus.dataset.arcDefeated = String(arcDefeated);
  gameStatus.dataset.postArcWelcomed = String(storyProgress.postArcWelcomed);
  gameStatus.dataset.lessonStage = String(storyProgress.lessonStage);
  gameStatus.dataset.spellUnlocked = String(storyProgress.spellUnlocked);
  gameStatus.dataset.trainingComplete = String(storyProgress.trainingComplete);
  gameStatus.dataset.redRouteOpen = String(storyProgress.redRouteOpen);
  gameStatus.dataset.chapter2Fragments = String(chapter2FragmentCount());
  gameStatus.dataset.chapter2CameraX = String(Math.round(chapter2CameraX));
  gameStatus.dataset.exerciseCameraX = String(Math.round(exerciseCameraX));
  gameStatus.dataset.chapter2CheckpointX = String(Math.round(chapter2CheckpointX));
  gameStatus.dataset.blankWaves = String(blankWaves.length);
  gameStatus.dataset.blankWaveX = blankWaves[0] ? String(Math.round(blankWaves[0].x)) : "";
  gameStatus.dataset.impactBursts = String(impactBursts.length);
  gameStatus.dataset.audio = audioContext?.state ?? "waiting-for-input";
  gameStatus.dataset.outroIndex = String(bossOutroIndex);
  gameStatus.dataset.outroGap = outroGapProgress.toFixed(2);
  gameStatus.dataset.bossFightWasRematch = String(bossFightWasRematch);
  gameStatus.dataset.npcMotion = phase === "hub"
    ? activeHubNpcs().map((npc) => {
        const pose = getHubNpcPose(npc);
        return `${npc.id}:${pose.x.toFixed(2)},${pose.y.toFixed(2)},${pose.rotation.toFixed(3)},${pose.scaleX.toFixed(3)},${pose.scaleY.toFixed(3)}`;
      }).join("|")
    : "";
}

function update(delta) {
  statusTimer -= delta;
  if (phase === "playing") {
    updatePlayer(delta);
    updateBoss(delta);
    updateBlankWaves(delta);
    updateEffects(delta);
  } else if (phase === "hub") {
    hubMotionTime += delta;
    updateHubPlayer(delta);
    updateBlankWaves(delta);
    updateEffects(delta);
  } else if (phase === "exercise") {
    exerciseTime += delta;
    updateExercisePlayer(delta);
    updateBlankWaves(delta);
    updateEffects(delta);
  } else if (phase === "chapter2") {
    chapter2Time += delta;
    updateChapter2Player(delta);
    updateBlankWaves(delta);
    updateEffects(delta);
  } else if (phase === "correction_fight") {
    correctionTime += delta;
    updatePlayer(delta);
    updateCorrectionBoss(delta);
    updateCorrectionInkSpills(delta);
    updateBlankWaves(delta);
    updateEffects(delta);
  } else if (phase === "correction_outro") {
    correctionTime += delta;
    player.animator.update(delta * 1000);
    updateEffects(delta);
  } else if (phase === "boss_outro") {
    if (!bossFightWasRematch && bossOutroIndex >= 4 && outroGapProgress < 1) {
      outroGapProgress = Math.min(1, outroGapProgress + delta * 2.6);
      if (outroGapProgress < 0.86 && Math.random() < delta * 12) {
        spawnCrumbs(222 + Math.random() * 18, GROUND_Y - 11, [COLORS.paperLight, COLORS.tealLight]);
      }
    }
    player.animator.update(delta * 1000);
    updateEffects(delta);
  } else if (player && boss) {
    player.animator.update(delta * 1000);
    boss.animator.update(delta * 1000);
    updateEffects(delta);
  }
  updateStatus();
}

function drawOverlayPortrait() {
  if (overlay.hidden || !overlay.classList.contains("is-dialogue")) return;
  if (!assets.playerSheet || !assets.bossSheet || !assets.correctionBossSheet) return;
  const frameClock = Math.floor(performance.now() / 180);
  overlayPortraitContext.clearRect(0, 0, 128, 128);
  if (overlayPortrait.dataset.speaker === "改") {
    const pose = phase === "correction_outro" ? 10 : 11;
    overlayPortraitContext.save();
    if (phase === "correction_outro") overlayPortraitContext.globalAlpha = 0.86;
    overlayPortraitContext.drawImage(
      assets.correctionBossSheet,
      (pose % 6) * 128,
      Math.floor(pose / 6) * 128,
      128,
      128,
      0,
      0,
      128,
      128,
    );
    overlayPortraitContext.restore();
    return;
  }
  if (overlayPortrait.dataset.speaker === "弧") {
    const frame = frameClock % 4;
    overlayPortraitContext.save();
    if (phase === "boss_outro") {
      overlayPortraitContext.translate(64, 68);
      overlayPortraitContext.rotate(-0.1);
      overlayPortraitContext.translate(-64, -68);
      overlayPortraitContext.globalAlpha = 0.86;
    }
    overlayPortraitContext.drawImage(
      assets.bossSheet,
      frame * 128 + 16,
      0,
      96,
      128,
      16,
      0,
      96,
      128,
    );
    overlayPortraitContext.restore();
    return;
  }
  const frame = frameClock % 4;
  overlayPortraitContext.drawImage(
    assets.playerSheet,
    frame * 96,
    18,
    96,
    70,
    -2,
    14,
    132,
    96,
  );
}

function easeOutCubic(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return 1 - Math.pow(1 - clamped, 3);
}

function getPlayerAttackPose() {
  const neutral = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    skewX: 0,
    skewY: 0,
    ghostAlpha: 0,
    ghostX: 0,
    ghostY: 0,
    ghostRotation: 0,
    ghostScaleX: 1,
    ghostScaleY: 1,
    phase: "neutral",
  };
  if (player?.mode !== "attack") return neutral;

  const elapsed = player.attackTimer;
  let pose;
  if (player.attackStep === 2) {
    const launchTime = 0.058;
    if (elapsed <= launchTime) {
      const launch = easeOutCubic(elapsed / launchTime);
      pose = {
        x: -5 + launch * 23,
        y: 1 + launch * 2,
        rotation: -0.055 + launch * 0.09,
        scaleX: 0.76 + launch * 0.7,
        scaleY: 1.18 - launch * 0.46,
        skewX: -0.17 + launch * 0.31,
        skewY: 0,
        ghostAlpha: 0.16 * launch,
        ghostX: -13,
        ghostY: -1,
        ghostRotation: -0.025,
        ghostScaleX: 1.03,
        ghostScaleY: 0.92,
        phase: launch < 0.34 ? "compress" : "thrust",
      };
    } else {
      const recovery = Math.min(1, (elapsed - launchTime) / 0.192);
      const decay = 1 - recovery;
      const spring = Math.sin(recovery * Math.PI * 3.1) * decay;
      pose = {
        x: 18 * decay,
        y: 3 * decay + Math.abs(spring) * 1.5,
        rotation: 0.035 * decay - spring * 0.025,
        scaleX: 1 + 0.46 * decay + spring * 0.09,
        scaleY: 1 - 0.28 * decay - spring * 0.055,
        skewX: 0.14 * decay + spring * 0.04,
        skewY: 0,
        ghostAlpha: 0.13 * decay,
        ghostX: -11 * decay,
        ghostY: 0,
        ghostRotation: -0.02 * decay,
        ghostScaleX: 1 + 0.12 * decay,
        ghostScaleY: 1 - 0.08 * decay,
        phase: recovery < 0.6 ? "thrust" : "rebound",
      };
    }
  } else {
    const impactTime = 0.102;
    if (elapsed <= impactTime) {
      const chop = easeOutCubic(elapsed / impactTime);
      pose = {
        x: -4 + chop * 17,
        y: -4 + chop * 8,
        rotation: -0.15 + chop * 0.36,
        scaleX: 0.88 + chop * 0.34,
        scaleY: 1.11 - chop * 0.34,
        skewX: -0.1 + chop * 0.2,
        skewY: 0.025 - chop * 0.05,
        ghostAlpha: 0.14 * chop,
        ghostX: -6,
        ghostY: -6,
        ghostRotation: -0.16,
        ghostScaleX: 0.94,
        ghostScaleY: 1.04,
        phase: chop < 0.3 ? "coil" : "chop",
      };
    } else {
      const recovery = Math.min(1, (elapsed - impactTime) / 0.192);
      const decay = 1 - recovery;
      const spring = Math.sin(recovery * Math.PI * 2.7) * decay;
      pose = {
        x: 13 * decay,
        y: 4 * decay + Math.max(0, spring) * 2,
        rotation: 0.21 * decay + spring * 0.07,
        scaleX: 1 + 0.22 * decay + spring * 0.07,
        scaleY: 1 - 0.23 * decay - spring * 0.045,
        skewX: 0.1 * decay + spring * 0.035,
        skewY: -0.025 * decay,
        ghostAlpha: 0.1 * decay,
        ghostX: -5 * decay,
        ghostY: -4 * decay,
        ghostRotation: -0.12 * decay,
        ghostScaleX: 1,
        ghostScaleY: 1,
        phase: recovery < 0.58 ? "impact" : "rebound",
      };
    }
  }

  const motionScale = reducedMotion ? 0.35 : 1;
  return {
    ...pose,
    x: pose.x * motionScale,
    y: pose.y * motionScale,
    rotation: pose.rotation * motionScale,
    scaleX: 1 + (pose.scaleX - 1) * motionScale,
    scaleY: 1 + (pose.scaleY - 1) * motionScale,
    skewX: pose.skewX * motionScale,
    skewY: pose.skewY * motionScale,
    ghostAlpha: reducedMotion ? 0 : pose.ghostAlpha,
  };
}

function applyPlayerPose(pose) {
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.rotation);
  ctx.transform(1, pose.skewY, pose.skewX, 1, 0, 0);
  ctx.scale(pose.scaleX, pose.scaleY);
}

function drawPlayerFrame(frame, row) {
  ctx.save();
  // 素材原图的眼睛在左、青色包角在右，原先直接绘制会让向右移动时包角先行。
  // 在局部坐标中先翻转贴图，外层 facing 仍负责完整的左右朝向与攻击位移。
  ctx.scale(-1, 1);
  ctx.drawImage(
    assets.playerSheet,
    frame * 96,
    row * 96,
    96,
    96,
    -48,
    -83,
    96,
    96,
  );
  ctx.restore();
}

function drawPlayer() {
  const frame = player.animator.frame;
  const row = player.animator.row;
  const blink = player.invincible > 0 && Math.floor(player.invincible * 16) % 2 === 0;
  const baseAlpha = blink ? 0.38 : 1;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  ctx.scale(player.facing, 1);

  if (player.mode === "attack") {
    const pose = getPlayerAttackPose();
    if (pose.ghostAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * pose.ghostAlpha;
      ctx.shadowColor = COLORS.tealLight;
      ctx.shadowBlur = 4;
      applyPlayerPose({
        ...pose,
        x: pose.x + pose.ghostX,
        y: pose.y + pose.ghostY,
        rotation: pose.rotation + pose.ghostRotation,
        scaleX: pose.ghostScaleX,
        scaleY: pose.ghostScaleY,
        skewX: pose.skewX * 0.45,
        skewY: pose.skewY * 0.45,
      });
      drawPlayerFrame(frame, row);
      ctx.restore();
    }
    applyPlayerPose(pose);
  } else if (player.mode === "spell") {
    const stretch = Math.min(1, player.spellTimer / 0.24);
    ctx.scale(1 + stretch * 0.28, 1 - stretch * 0.16);
  }

  ctx.globalAlpha = baseAlpha;
  if (player.flash > 0) {
    ctx.shadowColor = COLORS.paperLight;
    ctx.shadowBlur = 18;
  }
  drawPlayerFrame(frame, row);
  ctx.restore();
}

function getHubNpcPose(npc, time = hubMotionTime) {
  if (reducedMotion) return { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
  const t = time + npc.phase;
  const pose = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
  switch (npc.motion) {
    case "pencil_nod": {
      const nod = Math.sin(t * 2.25);
      pose.y = -Math.max(0, nod) * 2;
      pose.rotation = nod * 0.022;
      break;
    }
    case "soft_breathe": {
      const breath = (Math.sin(t * 2.05) + 1) / 2;
      pose.y = breath * 1.5;
      pose.scaleX = 1 + breath * 0.045;
      pose.scaleY = 1 - breath * 0.045;
      break;
    }
    case "chipped_hop": {
      const hop = Math.pow(Math.max(0, Math.sin(t * 2.85)), 7);
      pose.y = -hop * 4;
      pose.rotation = Math.sin(t * 2.85) * 0.035;
      break;
    }
    case "corner_think":
      pose.rotation = Math.sin(t * 1.75) * 0.055;
      pose.x = Math.sin(t * 1.75) * 1.5;
      break;
    case "spring_bounce": {
      const spring = Math.sin(t * 2.65);
      pose.y = -Math.abs(spring) * 2;
      pose.scaleX = 1 - spring * 0.025;
      pose.scaleY = 1 + spring * 0.045;
      break;
    }
    case "paper_sway":
      pose.x = Math.sin(t * 1.9) * 2;
      pose.y = Math.cos(t * 1.9) * 0.75;
      pose.rotation = Math.sin(t * 1.9) * 0.045;
      break;
    case "compass_rest": {
      const settle = Math.sin(t * 1.45);
      pose.y = Math.abs(settle) * 1.2;
      pose.rotation = settle * 0.018;
      pose.scaleX = 0.92 + Math.abs(settle) * 0.018;
      pose.scaleY = 0.92 - Math.abs(settle) * 0.012;
      break;
    }
    default:
      break;
  }

  const isSpeaking = currentHubEntry()?.npcId === npc.id;
  const isNearby = !hubConversation && nearestHubTarget()?.id === npc.id;
  if (isSpeaking) {
    pose.rotation *= 0.45;
    pose.y -= 2 + Math.max(0, Math.sin(t * 3.2)) * 1.5;
  } else if (isNearby) {
    pose.y -= (Math.sin(t * 4.2) + 1) * 0.75;
    pose.scaleX *= 1.025;
    pose.scaleY *= 1.025;
  }
  return pose;
}

function drawHubNpcs() {
  activeHubNpcs().forEach((npc) => {
    const pose = getHubNpcPose(npc);
    if (npc.render === "boss_sheet") {
      const frame = Math.floor(hubMotionTime * 3) % 4;
      ctx.save();
      ctx.translate(Math.round(npc.x + pose.x), Math.round(npc.ground + pose.y));
      ctx.rotate(pose.rotation);
      ctx.scale(pose.scaleX, pose.scaleY);
      ctx.drawImage(
        assets.bossSheet,
        frame * 128,
        0,
        128,
        128,
        -72,
        -136,
        144,
        144,
      );
      ctx.restore();
      drawQuestMarker(npc, npc.ground - 151);
      return;
    }
    const { x, y, width, height } = npc.sprite;
    ctx.save();
    ctx.translate(Math.round(npc.x + pose.x), Math.round(npc.ground + pose.y));
    ctx.rotate(pose.rotation);
    ctx.scale(pose.scaleX, pose.scaleY);
    ctx.drawImage(
      assets.hubNpcs,
      x,
      y,
      width,
      height,
      x - npc.x,
      y - npc.ground,
      width,
      height,
    );
    ctx.restore();
    drawQuestMarker(npc, y - 18);
  });
}

function drawQuestMarker(npc, y) {
  if (questNpcId() !== npc.id || hubConversation) return;
  const bob = reducedMotion ? 0 : Math.sin(hubMotionTime * 4 + npc.phase) * 3;
  ctx.save();
  ctx.translate(Math.round(npc.x), Math.round(y + bob));
  ctx.fillStyle = "rgba(44, 48, 51, 0.88)";
  ctx.fillRect(-12, -13, 24, 24);
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(-11, -12, 22, 22);
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '800 16px "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 0, 0);
  ctx.restore();
}

function drawHubMemoryCircle() {
  if (!arcDefeated) return;
  const isNearby = nearestHubTarget()?.id === HUB_EXIT.id;
  const pulse = reducedMotion ? 0.5 : (Math.sin(hubMotionTime * 2.25) + 1) / 2;
  ctx.save();

  // This torn exercise-book scrap anchors the portal inside the stationery case.
  ctx.translate(HUB_EXIT.x, 466);
  ctx.rotate(-0.035);
  ctx.fillStyle = "rgba(44, 48, 51, 0.28)";
  ctx.beginPath();
  ctx.moveTo(-39, -68);
  ctx.lineTo(43, -65);
  ctx.lineTo(47, 3);
  ctx.lineTo(34, 5);
  ctx.lineTo(21, 3);
  ctx.lineTo(8, 6);
  ctx.lineTo(-7, 3);
  ctx.lineTo(-22, 6);
  ctx.lineTo(-40, 2);
  ctx.closePath();
  ctx.fill();

  ctx.translate(-4, -5);
  ctx.fillStyle = "#ead7af";
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-39, -68);
  ctx.lineTo(43, -65);
  ctx.lineTo(47, 3);
  ctx.lineTo(34, 5);
  ctx.lineTo(21, 3);
  ctx.lineTo(8, 6);
  ctx.lineTo(-7, 3);
  ctx.lineTo(-22, 6);
  ctx.lineTo(-40, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-36, -64);
  ctx.lineTo(39, -62);
  ctx.lineTo(43, 0);
  ctx.lineTo(-36, -1);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = "rgba(72, 143, 148, 0.2)";
  ctx.lineWidth = 1;
  for (let x = -28; x <= 30; x += 15) {
    ctx.beginPath();
    ctx.moveTo(x, -63);
    ctx.lineTo(x, 1);
    ctx.stroke();
  }
  for (let y = -52; y <= -7; y += 15) {
    ctx.beginPath();
    ctx.moveTo(-36, y);
    ctx.lineTo(42, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = COLORS.terracotta;
  ctx.font = '700 8px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("回忆", 2, -55);

  ctx.globalAlpha = 0.08 + pulse * (isNearby ? 0.22 : 0.1);
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.ellipse(2, -28, 29, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  const gapStart = Math.PI / 2 + 0.42;
  const gapEnd = Math.PI / 2 - 0.42 + Math.PI * 2;
  ctx.strokeStyle = isNearby ? COLORS.teal : "rgba(44, 48, 51, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(2, -28, 25, 22, 0, gapStart, gapEnd);
  ctx.stroke();

  ctx.globalAlpha = 0.58 + pulse * 0.28;
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(2, -28, 20, 17, 0, gapStart, gapEnd);
  ctx.stroke();

  ctx.globalAlpha = 0.74;
  ctx.strokeStyle = COLORS.graphite;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -6);
  ctx.lineTo(2, -1);
  ctx.lineTo(10, 1);
  ctx.stroke();
  ctx.restore();
}

function drawTrainingTarget() {
  if (!storyProgress.spellUnlocked || storyProgress.trainingComplete) return;
  const pulse = reducedMotion ? 0.5 : (Math.sin(hubMotionTime * 3.4) + 1) / 2;
  ctx.save();
  ctx.translate(238, HUB_GROUND_Y - 52);
  ctx.fillStyle = "rgba(44, 48, 51, 0.28)";
  ctx.fillRect(-38, -48, 80, 96);
  ctx.fillStyle = "#ead7af";
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 3;
  ctx.fillRect(-42, -52, 80, 96);
  ctx.strokeRect(-42, -52, 80, 96);
  ctx.strokeStyle = "rgba(72, 143, 148, 0.24)";
  ctx.lineWidth = 1;
  for (let x = -28; x <= 24; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, -50);
    ctx.lineTo(x, 42);
    ctx.stroke();
  }
  for (let y = -38; y <= 30; y += 17) {
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.lineTo(36, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.1 + pulse * 0.13;
  ctx.fillStyle = COLORS.tealLight;
  ctx.fillRect(-36, -13, 68, 24);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = COLORS.graphite;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-31, 0);
  ctx.lineTo(29, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.terracotta;
  ctx.font = '700 9px "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("练习线", -2, -36);
  ctx.restore();
}

function drawRedInkForeshadow() {
  if (redInkProgress <= 0) return;
  const reveal = Math.min(1, redInkProgress);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.clip();
  ctx.globalAlpha = 0.28 + reveal * 0.52;
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(1018, 430);
  ctx.bezierCurveTo(994, 430, 991, 446, 1008, 452);
  ctx.bezierCurveTo(1024, 460, 1010, 474, 996, 480);
  ctx.bezierCurveTo(979, 488, 989, 503, 1017, 510);
  ctx.setLineDash([Math.max(1, 125 * reveal), 200]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.18 + reveal * 0.24;
  ctx.fillStyle = COLORS.danger;
  ctx.fillRect(1005, 507, 19 * reveal, 3);
  ctx.fillRect(992, 514, 28 * reveal, 2);
  ctx.restore();
}

function drawHubChapter2Gate() {
  if (!storyProgress.redRouteOpen) return;
  const pulse = reducedMotion ? 0.5 : (Math.sin(hubMotionTime * 2.6) + 1) / 2;
  ctx.save();
  ctx.translate(980, 466);
  ctx.fillStyle = "rgba(44, 48, 51, 0.34)";
  ctx.fillRect(-28, -116, 55, 120);
  ctx.fillStyle = "#ead7af";
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-32, -120);
  ctx.lineTo(20, -116);
  ctx.lineTo(27, 3);
  ctx.lineTo(-25, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 0.72 + pulse * 0.2;
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(4, -104);
  ctx.bezierCurveTo(-11, -75, 15, -55, -4, -28);
  ctx.bezierCurveTo(-13, -15, 2, -5, 12, 1);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.terracotta;
  ctx.font = '800 10px "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("第二章", -2, -95);
  ctx.restore();
}

function drawBlankWaves() {
  blankWaves.forEach((wave) => {
    const progress = Math.min(1, wave.age / Math.max(0.01, wave.life));
    const alpha = Math.max(0, 1 - progress * progress);
    const flutter = reducedMotion ? 0 : Math.sin(wave.age * 58) * 1.5;
    ctx.save();
    ctx.translate(Math.round(wave.x), Math.round(wave.y + flutter));
    ctx.scale(wave.direction, 1);
    ctx.globalAlpha = alpha;
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";

    // Flat, broken trails read as erased paper and wrapper colour, not a magical oval.
    for (let echo = 0; echo < 3; echo += 1) {
      const offset = echo * 22 + progress * 14;
      ctx.globalAlpha = alpha * (0.42 - echo * 0.09);
      ctx.strokeStyle = echo === 0 ? COLORS.paperLight : COLORS.tealLight;
      ctx.lineWidth = Math.max(2, 7 - echo * 1.7);
      ctx.beginPath();
      ctx.moveTo(-86 - offset, -12 + echo * 11);
      ctx.lineTo(-48 - offset, -18 + echo * 9);
      ctx.lineTo(-8 - offset, -10 + echo * 7);
      ctx.stroke();
    }

    ctx.globalAlpha = alpha;

    // Irregular chipped silhouette: a compressed eraser slab with a broad, broken front edge.
    ctx.fillStyle = COLORS.charcoal;
    ctx.beginPath();
    ctx.moveTo(-39, -10);
    ctx.lineTo(-17, -32);
    ctx.lineTo(43, -30);
    ctx.lineTo(75, -22);
    ctx.lineTo(98, -14);
    ctx.lineTo(101, 10);
    ctx.lineTo(79, 15);
    ctx.lineTo(66, 27);
    ctx.lineTo(7, 30);
    ctx.lineTo(-27, 19);
    ctx.lineTo(-43, 5);
    ctx.lineTo(-29, -1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.paperLight;
    ctx.beginPath();
    ctx.moveTo(-28, -8);
    ctx.lineTo(-10, -24);
    ctx.lineTo(40, -23);
    ctx.lineTo(69, -16);
    ctx.lineTo(88, -9);
    ctx.lineTo(91, 7);
    ctx.lineTo(72, 11);
    ctx.lineTo(60, 20);
    ctx.lineTo(10, 23);
    ctx.lineTo(-20, 14);
    ctx.lineTo(-32, 5);
    ctx.lineTo(-21, 0);
    ctx.closePath();
    ctx.fill();

    // The teal sleeve is deliberately off-centre, tying the spell to Yubai's own wrapper.
    ctx.fillStyle = COLORS.tealLight;
    ctx.beginPath();
    ctx.moveTo(-20, -20);
    ctx.lineTo(2, -24);
    ctx.lineTo(22, 22);
    ctx.lineTo(3, 24);
    ctx.lineTo(-19, 15);
    ctx.lineTo(-31, 5);
    ctx.lineTo(-21, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.charcoal;
    ctx.fillRect(-4, -22, 4, 43);

    // Graphite scuffs make the white front read as rubber material rather than light or energy.
    ctx.globalAlpha = alpha * 0.42;
    ctx.strokeStyle = COLORS.graphite;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(35, -11);
    ctx.lineTo(57, -7);
    ctx.moveTo(43, 3);
    ctx.lineTo(68, 7);
    ctx.moveTo(84, -7);
    ctx.lineTo(87, 6);
    ctx.stroke();

    // Broken pencil marks and square eraser crumbs scatter from the flat leading edge.
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.graphite;
    ctx.fillRect(103, -14, 15, 2);
    ctx.fillRect(108, 12, 12, 2);
    ctx.fillStyle = COLORS.paperLight;
    ctx.fillRect(98, -23, 6, 6);
    ctx.fillRect(112, -4, 5, 5);
    ctx.fillRect(104, 20, 4, 4);
    ctx.fillStyle = COLORS.teal;
    ctx.fillRect(123, 5, 3, 3);
    ctx.fillStyle = COLORS.amber;
    ctx.fillRect(117, -18, 3, 3);

    for (let crumb = 0; crumb < 4; crumb += 1) {
      const drift = (wave.age * 760 + crumb * 29) % 92;
      const size = crumb % 2 ? 3 : 4;
      ctx.globalAlpha = alpha * (0.32 + crumb * 0.1);
      ctx.fillStyle = crumb === 2 ? COLORS.tealLight : COLORS.paperLight;
      ctx.fillRect(
        Math.round(-42 - drift),
        Math.round(-18 + ((crumb * 13 + drift * 0.22) % 38)),
        size,
        size,
      );
    }
    ctx.restore();
  });
}

function drawFocusChargeEffect() {
  if (!player || player.mode !== "focus") return;
  const progress = Math.min(1, player.focusTimer / FOCUS_HEAL_TIME);
  const centerY = player.y - 35;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(centerY));
  ctx.lineCap = "butt";
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = 52 - progress * 24 + ring * 10;
    const spin = (hubMotionTime + player.focusTimer) * (ring % 2 ? -3.1 : 3.7);
    ctx.globalAlpha = 0.24 + progress * 0.3 - ring * 0.055;
    ctx.strokeStyle = ring === 1 ? COLORS.tealLight : COLORS.paperLight;
    ctx.lineWidth = ring === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, spin, spin + 1.45 + progress * 0.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius, spin + Math.PI, spin + Math.PI + 0.82);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.5 + progress * 0.4;
  ctx.fillStyle = COLORS.paperLight;
  const moteRadius = 36 - progress * 19;
  for (let mote = 0; mote < 6; mote += 1) {
    const angle = mote * (Math.PI / 3) - player.focusTimer * 4.4;
    const size = mote % 2 ? 3 : 4;
    ctx.fillRect(
      Math.round(Math.cos(angle) * moteRadius) - size / 2,
      Math.round(Math.sin(angle) * moteRadius) - size / 2,
      size,
      size,
    );
  }
  ctx.restore();
}

function drawImpactBursts() {
  impactBursts.forEach((burst) => {
    const progress = Math.min(1, burst.age / burst.life);
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    ctx.translate(Math.round(burst.x), Math.round(burst.y));
    ctx.scale(burst.direction, 1);
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";

    if (burst.kind === "spell") {
      const radius = 26 + progress * 88;
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = COLORS.tealLight;
      ctx.save();
      ctx.rotate(Math.PI / 4);
      const diamond = 42 + progress * 56;
      ctx.fillRect(-diamond / 2, -diamond / 2, diamond, diamond);
      ctx.restore();
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = COLORS.charcoal;
      ctx.lineWidth = 13 - progress * 6;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 6 - progress * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 2, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = COLORS.tealLight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 9, 1.8, 4.5);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(-18 - progress * 24, -5, 72 + progress * 58, 10);
      ctx.fillRect(-2, -48 - progress * 26, 8, 55 + progress * 34);
      ctx.fillStyle = COLORS.charcoal;
      ctx.fillRect(-8, -8, 20, 20);
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(-3, -3, 10, 10);
      ctx.fillStyle = COLORS.amber;
      ctx.fillRect(18 + progress * 46, -20, 7, 7);
      ctx.fillRect(8 + progress * 30, 28, 5, 5);
    } else if (burst.kind === "cast") {
      const radius = 13 + progress * 35;
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 5 - progress * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -1.4, 1.4);
      ctx.stroke();
      ctx.strokeStyle = COLORS.tealLight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 8, 1.8, 4.5);
      ctx.stroke();
    } else if (burst.kind === "melee_down") {
      const radius = 8 + progress * 23;
      ctx.globalAlpha = alpha * 0.48;
      ctx.strokeStyle = "rgba(95, 98, 94, 0.82)";
      ctx.lineWidth = 6 - progress * 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -2.45, -0.22);
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 3.5 - progress * 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 3, -2.35, -0.35);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(181, 151, 107, 0.76)";
      ctx.fillRect(4 + progress * 24, 8 + progress * 7, 5, 4);
      ctx.fillStyle = "rgba(199, 192, 178, 0.86)";
      ctx.fillRect(-7 + progress * 13, 14 + progress * 9, 3, 3);
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(13 + progress * 19, 1 - progress * 9, 3, 3);
    } else if (burst.kind === "melee_thrust") {
      ctx.globalAlpha = alpha * 0.32;
      ctx.fillStyle = COLORS.tealLight;
      ctx.beginPath();
      ctx.ellipse(4 + progress * 13, 0, 23 + progress * 19, 8 + progress * 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 4 - progress * 2;
      ctx.beginPath();
      ctx.moveTo(-15 - progress * 9, 0);
      ctx.bezierCurveTo(4, -4, 20 + progress * 24, -3, 34 + progress * 31, 0);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(199, 192, 178, 0.86)";
      ctx.fillRect(17 + progress * 31, -13, 4, 4);
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(8 + progress * 25, 10, 3, 3);
      ctx.fillStyle = "rgba(118, 175, 176, 0.78)";
      ctx.fillRect(26 + progress * 34, 5, 3, 3);
    } else {
      const radius = 9 + progress * 27;
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 6 - progress * 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -1.15, 1.15);
      ctx.stroke();
      ctx.fillStyle = COLORS.amber;
      ctx.fillRect(2 + progress * 25, -15, 5, 5);
      ctx.fillRect(8 + progress * 19, 12, 4, 4);
    }
    ctx.restore();
  });
}

function drawHubPrompt() {
  if (phase !== "hub" || hubConversation) return;
  const target = nearestHubTarget();
  if (!target) return;
  const label = target.id === HUB_EXIT.id
    ? (arcDefeated ? "E  ·  进入回忆之圆" : "E  ·  翻开夕照练习册")
    : target.id === HUB_CHAPTER2_EXIT.id
      ? "E  ·  翻进夕照页边"
      : `E  ·  和${target.name}交谈`;
  ctx.save();
  ctx.font = '700 14px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = Math.ceil(ctx.measureText(label).width) + 34;
  const x = Math.max(width / 2 + 12, Math.min(CANVAS_WIDTH - width / 2 - 12, target.x));
  let y = 382;
  if (target.id === ARC_HUB_NPC.id) {
    // 弧比其他居民高得多，提示要悬在转轴上方，不能盖住角色轮廓。
    y = 300;
  } else if (target.id === HUB_EXIT.id) {
    // 解锁后的回忆入口紧挨着弧，也共用较高的位置。
    y = arcDefeated ? 300 : 400;
  } else if (target.id === HUB_CHAPTER2_EXIT.id) {
    y = 326;
  }
  ctx.fillStyle = "rgba(44, 48, 51, 0.9)";
  ctx.fillRect(Math.round(x - width / 2), y - 17, width, 34);
  ctx.strokeStyle = target.id === HUB_EXIT.id
    ? COLORS.amber
    : target.id === HUB_CHAPTER2_EXIT.id ? COLORS.danger : COLORS.paper;
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.round(x - width / 2) + 1, y - 16, width - 2, 32);
  ctx.fillStyle = COLORS.paperLight;
  ctx.fillText(label, x, y + 1);
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 17);
  ctx.lineTo(x, y + 25);
  ctx.lineTo(x + 7, y + 17);
  ctx.fillStyle = "rgba(44, 48, 51, 0.9)";
  ctx.fill();
  ctx.restore();
}

function drawExerciseGroundShadow() {
  const height = Math.max(0, EXERCISE_GROUND_Y - player.y);
  const proximity = Math.max(0.36, 1 - height / 330);
  ctx.save();
  ctx.translate(Math.round(player.x), EXERCISE_GROUND_Y + 4);
  ctx.scale(proximity, 1);
  ctx.fillStyle = `rgba(58, 43, 39, ${0.12 + proximity * 0.16})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(58, 43, 39, ${0.06 + proximity * 0.09})`;
  ctx.fillRect(-20, 6, 40, 3);
  ctx.restore();
}

function drawExerciseMarkers() {
  ctx.save();
  ctx.translate(58, EXERCISE_GROUND_Y);
  ctx.fillStyle = "rgba(48, 40, 38, 0.24)";
  ctx.beginPath();
  ctx.ellipse(0, 4, 48, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.paper;
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-40, -72);
  ctx.lineTo(15, -80);
  ctx.lineTo(39, -56);
  ctx.lineTo(37, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.teal;
  ctx.beginPath();
  ctx.moveTo(15, -80);
  ctx.lineTo(39, -56);
  ctx.lineTo(13, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(72, 143, 148, 0.42)";
  ctx.lineWidth = 2;
  [-45, -28].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(-29, y);
    ctx.lineTo(24, y);
    ctx.stroke();
  });
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-23, -17);
  ctx.lineTo(15, -17);
  ctx.moveTo(-23, -17);
  ctx.lineTo(-12, -27);
  ctx.moveTo(-23, -17);
  ctx.lineTo(-12, -7);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(EXERCISE_WORLD_WIDTH - 58, EXERCISE_GROUND_Y);
  ctx.fillStyle = "rgba(48, 40, 38, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efd7ab";
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(-35, -112);
  ctx.lineTo(28, -104);
  ctx.lineTo(42, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-19, -108);
  ctx.lineTo(-17, -5);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -82);
  ctx.lineTo(23, -54);
  ctx.moveTo(23, -82);
  ctx.lineTo(-4, -54);
  ctx.stroke();
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -24);
  ctx.lineTo(23, -24);
  ctx.moveTo(23, -24);
  ctx.lineTo(12, -34);
  ctx.moveTo(23, -24);
  ctx.lineTo(12, -14);
  ctx.stroke();
  ctx.restore();
}

function drawExercisePrompt() {
  const target = nearestExerciseTarget();
  if (!target) return;
  const label = target.id === "exercise-return"
    ? "E  ·  翻回第三排"
    : "E  ·  进入红墨走廊";
  const y = EXERCISE_GROUND_Y - 142;
  ctx.save();
  ctx.font = '700 14px "PingFang SC", "Microsoft YaHei", sans-serif';
  const width = Math.ceil(ctx.measureText(label).width) + 32;
  ctx.fillStyle = "rgba(44, 48, 51, 0.9)";
  ctx.fillRect(target.x - width / 2, y - 17, width, 34);
  ctx.strokeStyle = target.id === "exercise-return" ? COLORS.tealLight : COLORS.danger;
  ctx.lineWidth = 2;
  ctx.strokeRect(target.x - width / 2 + 1, y - 16, width - 2, 32);
  ctx.fillStyle = COLORS.paperLight;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, target.x, y);
  ctx.restore();
}

function drawExerciseHud() {
  ctx.save();
  ctx.fillStyle = "rgba(44, 48, 51, 0.84)";
  ctx.fillRect(28, 18, 246, 68);
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 15px "PingFang SC", sans-serif';
  ctx.fillText("余白", 42, 34);
  for (let index = 0; index < player.maxHp; index += 1) {
    drawEraserHealth(42 + index * 31, 48, index < player.hp);
  }
  ctx.fillStyle = "#d9c8a9";
  ctx.font = '600 12px "PingFang SC", sans-serif';
  ctx.fillText("聚集", 42, 76);
  for (let index = 0; index < player.focusNeeded; index += 1) {
    ctx.fillStyle = index < player.focusHits ? COLORS.tealLight : "rgba(217, 200, 169, 0.25)";
    ctx.fillRect(86 + index * 18, 71, 9, 9);
  }

  const mapX = 354;
  const mapWidth = 410;
  ctx.fillStyle = "rgba(44, 48, 51, 0.84)";
  ctx.fillRect(mapX - 28, 18, mapWidth + 166, 54);
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 14px "PingFang SC", sans-serif';
  ctx.fillText("夕照练习册  ·  页边回廊", mapX - 10, 35);
  ctx.fillStyle = "rgba(255, 250, 240, 0.22)";
  ctx.fillRect(mapX, 51, mapWidth, 7);
  const progress = Math.max(0, Math.min(1, player.x / EXERCISE_WORLD_WIDTH));
  ctx.fillStyle = progress > 0.78 ? "#d97a62" : COLORS.tealLight;
  ctx.fillRect(mapX, 51, mapWidth * progress, 7);
  ctx.fillStyle = COLORS.paperLight;
  ctx.fillRect(mapX - 2, 47, 4, 15);
  ctx.fillStyle = COLORS.danger;
  ctx.fillRect(mapX + mapWidth - 2, 47, 4, 15);
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 2;
  ctx.strokeRect(mapX - 1, 50, mapWidth + 2, 9);
  ctx.restore();
}

function drawChapter2Backdrop() {
  if (assets.redInkCorridorBackground) {
    ctx.drawImage(
      assets.redInkCorridorBackground,
      Math.round(-chapter2CameraX),
      0,
      CHAPTER2_WORLD_WIDTH,
      CANVAS_HEIGHT,
    );
    return;
  }
  ctx.fillStyle = "#7f4c47";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.save();
  ctx.globalAlpha = 0.56;
  ctx.filter = "saturate(0.62) brightness(0.8)";
  ctx.drawImage(assets.hubBackground, 0, 0, 1024, 300, 0, 0, CANVAS_WIDTH, 300);
  ctx.restore();
  ctx.fillStyle = "rgba(78, 53, 55, 0.5)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 324);

  const parallax = -(chapter2CameraX * 0.18) % 370;
  ctx.save();
  ctx.translate(parallax, 0);
  for (let index = -1; index < 5; index += 1) {
    const x = index * 370;
    ctx.fillStyle = "rgba(44, 48, 51, 0.36)";
    ctx.fillRect(x, 56, 12, 264);
    ctx.fillStyle = "rgba(245, 226, 189, 0.1)";
    ctx.fillRect(x + 12, 176, 358, 6);
  }
  ctx.restore();

  // 第二层远景：低对比度的课桌背板和练习册叠影，让走廊有纵深，但不抢平台轮廓。
  const deskParallax = -(chapter2CameraX * 0.08) % 520;
  ctx.save();
  ctx.translate(deskParallax, 0);
  for (let index = -1; index < 4; index += 1) {
    const x = index * 520;
    ctx.fillStyle = "rgba(52, 46, 48, 0.22)";
    ctx.fillRect(x + 44, 226, 360, 98);
    ctx.fillStyle = "rgba(235, 215, 175, 0.08)";
    ctx.fillRect(x + 62, 238, 326, 9);
    ctx.fillStyle = "rgba(72, 143, 148, 0.12)";
    ctx.fillRect(x + 126, 270, 176, 38);
  }
  ctx.restore();

  ctx.fillStyle = "rgba(44, 48, 51, 0.22)";
  ctx.fillRect(0, 320, CANVAS_WIDTH, 256);
}

function drawChapter2Platform(platform) {
  if (platform.kind === "checkpoint") return;
  ctx.save();
  if (platform.y !== CHAPTER2_GROUND_Y) {
    // 可站立物体统一使用硬边投影，与无碰撞的草稿背景拉开一个明度层级。
    ctx.fillStyle = "rgba(35, 36, 38, 0.42)";
    ctx.fillRect(platform.x + 8, platform.y + 9, platform.width, platform.height + 4);
  }
  if (platform.kind === "ruler") {
    ctx.fillStyle = "#dba14b";
    ctx.strokeStyle = COLORS.charcoal;
    ctx.lineWidth = 3;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    ctx.strokeStyle = "rgba(143, 81, 66, 0.58)";
    ctx.lineWidth = 2;
    for (let x = platform.x + 18; x < platform.x + platform.width - 8; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, platform.y + 3);
      ctx.lineTo(x, platform.y + (x % 52 === 0 ? 17 : 11));
      ctx.stroke();
    }
  } else if (platform.kind === "notebook") {
    ctx.fillStyle = COLORS.terracotta;
    ctx.strokeStyle = COLORS.charcoal;
    ctx.lineWidth = 3;
    ctx.fillRect(platform.x, platform.y + 8, platform.width, platform.height + 8);
    ctx.strokeRect(platform.x, platform.y + 8, platform.width, platform.height + 8);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(platform.x + 5, platform.y, platform.width - 10, 14);
    ctx.strokeRect(platform.x + 4, platform.y, platform.width - 8, 15);
    ctx.strokeStyle = "rgba(72, 143, 148, 0.38)";
    ctx.beginPath();
    ctx.moveTo(platform.x + 18, platform.y + 7);
    ctx.lineTo(platform.x + platform.width - 18, platform.y + 7);
    ctx.stroke();
  } else if (platform.kind === "sticky") {
    ctx.fillStyle = "#79a8a5";
    ctx.strokeStyle = COLORS.charcoal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(platform.x, platform.y);
    ctx.lineTo(platform.x + platform.width, platform.y);
    ctx.lineTo(platform.x + platform.width - 8, platform.y + platform.height);
    ctx.lineTo(platform.x + 6, platform.y + platform.height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (platform.kind === "clip") {
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.charcoal;
    ctx.lineWidth = 3;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    ctx.strokeStyle = COLORS.graphite;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(platform.x + 54, platform.y, 22, Math.PI, 0);
    ctx.arc(platform.x + platform.width - 54, platform.y, 22, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.charcoal;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    if (platform.y !== CHAPTER2_GROUND_Y) {
      ctx.lineWidth = 3;
      ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    }
    ctx.strokeStyle = "rgba(72, 143, 148, 0.24)";
    ctx.lineWidth = 1;
    for (let x = platform.x + 38; x < platform.x + platform.width; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, platform.y + 3);
      ctx.lineTo(x, platform.y + platform.height);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawChapter2Ink() {
  ctx.save();
  CHAPTER2_HAZARDS.forEach((hazard, index) => {
    const ripple = reducedMotion ? 0 : Math.sin(chapter2Time * 4.8 + index) * 4;
    const tracePool = (padding, depth, waveOffset = 0) => {
      const left = hazard.x - padding;
      const right = hazard.x + hazard.width + padding;
      ctx.beginPath();
      ctx.moveTo(left, CHAPTER2_GROUND_Y + 4);
      for (let x = left; x <= right; x += 12) {
        ctx.lineTo(
          x,
          CHAPTER2_GROUND_Y - 10 + waveOffset
            + Math.sin(x * 0.105 + chapter2Time * 4.2 + index) * 5,
        );
      }
      ctx.lineTo(right, CHAPTER2_GROUND_Y + depth + ripple * 0.25);
      ctx.lineTo(left, CHAPTER2_GROUND_Y + depth);
      ctx.closePath();
    };

    // 深色外沿与向外洇开的墨痕，先把危险区从路面阴影中切出来。
    tracePool(9, 31, 2);
    ctx.fillStyle = "rgba(67, 31, 37, 0.94)";
    ctx.fill();

    // 主液面使用更鲜艳的红色，并用粗轮廓保持像素可读性。
    tracePool(0, 25, 0);
    ctx.fillStyle = "#b63f43";
    ctx.strokeStyle = "#6e2d34";
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    // 橙红色动态液面高光，在减少动态效果时保持静止。
    ctx.strokeStyle = reducedMotion
      ? "rgba(239, 126, 96, 0.82)"
      : `rgba(239, 126, 96, ${0.72 + Math.sin(chapter2Time * 5 + index) * 0.12})`;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hazard.x + 8, CHAPTER2_GROUND_Y - 7);
    ctx.quadraticCurveTo(
      hazard.x + hazard.width * 0.48,
      CHAPTER2_GROUND_Y - 19 + ripple,
      hazard.x + hazard.width - 8,
      CHAPTER2_GROUND_Y - 7,
    );
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 229, 184, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hazard.x + 18, CHAPTER2_GROUND_Y - 10);
    ctx.lineTo(hazard.x + Math.min(48, hazard.width * 0.43), CHAPTER2_GROUND_Y - 13 + ripple * 0.3);
    ctx.stroke();

    // 循环上升的墨泡和边缘飞溅让它一眼看起来是正在活动的危险液体。
    for (let bubbleIndex = 0; bubbleIndex < 3; bubbleIndex += 1) {
      const bubbleLift = reducedMotion
        ? 6 + bubbleIndex * 5
        : (chapter2Time * 34 + bubbleIndex * 13 + index * 7) % 31;
      const bubbleX = hazard.x + 20 + bubbleIndex * ((hazard.width - 40) / 2);
      const bubbleY = CHAPTER2_GROUND_Y - 8 - bubbleLift;
      const bubbleRadius = 3 + (bubbleIndex % 2) * 2;
      ctx.globalAlpha = reducedMotion ? 0.72 : Math.max(0.18, 1 - bubbleLift / 34);
      ctx.fillStyle = "#d9564f";
      ctx.strokeStyle = "#6e2d34";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bubbleX, bubbleY, bubbleRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#d9564f";
    ctx.beginPath();
    ctx.arc(hazard.x - 8, CHAPTER2_GROUND_Y - 6, 4, 0, Math.PI * 2);
    ctx.arc(hazard.x + hazard.width + 9, CHAPTER2_GROUND_Y - 3, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 爬上草稿背景的墨痕也增加深色底边，与液面形成统一的危险语言。
  [1180, 2250, 3180].forEach((x, index) => {
    ctx.strokeStyle = "rgba(67, 31, 37, 0.72)";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.bezierCurveTo(x - 36, 458, x + 28, 426 - index * 18, x - 6, 380 - index * 22);
    ctx.stroke();
    ctx.strokeStyle = "rgba(182, 63, 67, 0.92)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.bezierCurveTo(x - 36, 458, x + 28, 426 - index * 18, x - 6, 380 - index * 22);
    ctx.stroke();
  });
  ctx.restore();
}

function drawChapter2Fragment(fragment, index) {
  if (storyProgress.chapter2Fragments.includes(fragment.id)) return;
  const bob = reducedMotion ? 0 : Math.sin(chapter2Time * 3.3 + index * 1.7) * 4;
  ctx.save();
  ctx.translate(fragment.x, fragment.y + bob);
  ctx.rotate(-0.08 + index * 0.07);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = COLORS.tealLight;
  ctx.fillRect(-23, -24, 46, 48);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.paperLight;
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -21);
  ctx.lineTo(19, -18);
  ctx.lineTo(16, 17);
  ctx.lineTo(5, 21);
  ctx.lineTo(-4, 16);
  ctx.lineTo(-17, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(11, 5);
  ctx.moveTo(-9, 7);
  ctx.lineTo(12, -4);
  ctx.stroke();
  ctx.restore();
}

function drawChapter2Rest() {
  const x = CHAPTER2_CHECKPOINT_X;
  const active = storyProgress.chapter2CheckpointActive;
  const calmPulse = reducedMotion ? 0.5 : (Math.sin(chapter2Time * 2.1) + 1) / 2;
  const saveStrength = Math.min(1, chapter2SavePulse / 1.2);
  ctx.save();
  ctx.translate(x, 0);

  // 两枚长尾夹拥有独立的接地影，桥不再像漂在背景上的装饰。
  ctx.fillStyle = "rgba(36, 36, 38, 0.34)";
  ctx.beginPath();
  ctx.ellipse(-116, CHAPTER2_GROUND_Y + 2, 43, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(116, CHAPTER2_GROUND_Y + 2, 43, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // 纸页记忆环属于场景本身，不使用对话框或模态层。
  if (active || chapter2SavePulse > 0) {
    const ringAlpha = 0.22 + calmPulse * 0.1 + saveStrength * 0.34;
    ctx.strokeStyle = `rgba(118, 175, 176, ${ringAlpha})`;
    ctx.lineWidth = saveStrength > 0 ? 5 : 3;
    ctx.setLineDash([9, 8]);
    ctx.beginPath();
    ctx.ellipse(0, CHAPTER2_CHECKPOINT_Y - 6, 78 + saveStrength * 18, 52 + saveStrength * 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.globalAlpha = active ? 1 : 0.88;
  ctx.drawImage(assets.checkpointBridge, -165, 378, 330, 124);
  ctx.globalAlpha = 1;

  // 三枚记忆刻度持续亮起，离开后仍能一眼认出这里是已激活的存档点。
  for (let index = 0; index < 3; index += 1) {
    const tickLift = reducedMotion ? 0 : Math.sin(chapter2Time * 2.6 + index * 0.8) * 2;
    ctx.fillStyle = active
      ? index === 1 ? COLORS.paperLight : COLORS.tealLight
      : "rgba(118, 175, 176, 0.38)";
    ctx.fillRect(-24 + index * 20, 356 + tickLift, 7, active ? 13 : 7);
  }

  if (chapter2SaveNotice > 0) {
    const noticeAlpha = Math.min(1, chapter2SaveNotice * 1.7);
    ctx.globalAlpha = noticeAlpha;
    ctx.fillStyle = COLORS.paperLight;
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("形状已记住", 0, 326);
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillRect(-42, 335, 84, 3);
  }
  ctx.restore();
}

function drawChapter2RestingPlayer() {
  const breathe = reducedMotion ? 0 : Math.sin(chapter2RestTime * 2.2) * 1.5;
  ctx.save();
  ctx.translate(CHAPTER2_CHECKPOINT_X, CHAPTER2_CHECKPOINT_Y - 2 + breathe);
  ctx.scale(1.2, 0.7);
  ctx.globalAlpha = 0.96;
  drawPlayerFrame(player.animator.frame, player.animator.row);
  ctx.restore();
}

function drawChapter2Markers() {
  CHAPTER2_LORE.forEach((entry, index) => {
    ctx.save();
    ctx.translate(entry.x, CHAPTER2_GROUND_Y - 24);
    ctx.rotate(index % 2 ? 0.07 : -0.06);
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.charcoal;
    ctx.lineWidth = 3;
    ctx.fillRect(-22, -38, 44, 38);
    ctx.strokeRect(-22, -38, 44, 38);
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, -25);
    ctx.lineTo(14, -15);
    ctx.stroke();
    ctx.restore();
  });
}

function drawChapter2Gate() {
  const open = chapter2FragmentCount() === CHAPTER2_FRAGMENTS.length;
  const pulse = reducedMotion ? 0 : Math.sin(chapter2Time * 3.2) * 4;
  ctx.save();
  ctx.translate(3270, CHAPTER2_GROUND_Y);
  ctx.fillStyle = COLORS.paper;
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-72, -190);
  ctx.lineTo(64, -184);
  ctx.lineTo(74, 2);
  ctx.lineTo(-66, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  for (let index = 0; index < 3; index += 1) {
    const unlocked = index < chapter2FragmentCount();
    ctx.globalAlpha = unlocked ? 0.28 : 0.9;
    const x = -34 + index * 34;
    ctx.beginPath();
    ctx.moveTo(x - 12, -145 + pulse * 0.2);
    ctx.lineTo(x + 15, -42 - pulse * 0.2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.terracotta;
  ctx.font = '800 16px "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(open ? "缺口" : "封条", 0, -158);
  ctx.restore();
}

function drawChapter2Prompt() {
  if (hubConversation || chapter2Resting) return;
  const target = nearestChapter2Target();
  if (!target) return;
  const labels = {
    "chapter2-return": "E  ·  翻回夕照练习册",
    "chapter2-rest": chapter2Resting ? "E  ·  再次记住此刻" : "E  ·  坐上夹桥休息",
    "chapter2-gate": "E  ·  检查朱批封条",
  };
  const label = labels[target.id] ?? "E  ·  调查纸上的痕迹";
  const y = target.id === "chapter2-gate"
    ? 270
    : target.id === "chapter2-rest" ? 300 : CHAPTER2_GROUND_Y - 108;
  ctx.save();
  ctx.font = '700 14px "PingFang SC", sans-serif';
  const width = Math.ceil(ctx.measureText(label).width) + 30;
  ctx.fillStyle = "rgba(44, 48, 51, 0.9)";
  ctx.fillRect(target.x - width / 2, y - 17, width, 34);
  ctx.strokeStyle = target.id === "chapter2-gate" ? COLORS.danger : COLORS.tealLight;
  ctx.lineWidth = 2;
  ctx.strokeRect(target.x - width / 2 + 1, y - 16, width - 2, 32);
  ctx.fillStyle = COLORS.paperLight;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, target.x, y);
  ctx.restore();
}

function drawChapter2DraftSheet(x, y, width, height, rotation = 0, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // 草稿层不使用角色和平台的黑色描边，保持低对比、低饱和。
  ctx.fillStyle = "rgba(36, 38, 40, 0.2)";
  ctx.fillRect(10, 12, width, height);
  ctx.fillStyle = variant % 2 ? "#b98670" : "#c49b7c";
  ctx.strokeStyle = "#795751";
  ctx.lineWidth = 3;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeRect(0, 0, width, height);

  ctx.fillStyle = "rgba(224, 196, 148, 0.72)";
  ctx.fillRect(34, -7, 54, 15);
  ctx.fillRect(width - 96, -5, 48, 13);

  ctx.strokeStyle = "rgba(87, 104, 104, 0.28)";
  ctx.lineWidth = 1;
  for (let gridX = 34; gridX < width; gridX += 52) {
    ctx.beginPath();
    ctx.moveTo(gridX, 0);
    ctx.lineTo(gridX, height);
    ctx.stroke();
  }
  for (let gridY = 28; gridY < height; gridY += 30) {
    ctx.beginPath();
    ctx.moveTo(0, gridY);
    ctx.lineTo(width, gridY);
    ctx.stroke();
  }

  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(54, 57, 59, 0.46)";
  ctx.lineWidth = 3;
  if (variant % 3 === 0) {
    ctx.beginPath();
    ctx.arc(width * 0.66, height * 0.57, Math.min(48, height * 0.31), 0.2, Math.PI * 1.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(44, 48);
    ctx.lineTo(132, 48);
    ctx.moveTo(54, 78);
    ctx.lineTo(164, 78);
    ctx.stroke();
  } else if (variant % 3 === 1) {
    ctx.beginPath();
    ctx.moveTo(50, 46);
    ctx.lineTo(width - 70, 62);
    ctx.lineTo(width * 0.55, 92);
    ctx.lineTo(82, 108);
    ctx.stroke();
    ctx.strokeStyle = "rgba(143, 61, 59, 0.62)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(58, 116);
    ctx.lineTo(width - 48, 44);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(46, 50);
    ctx.quadraticCurveTo(width * 0.38, 22, width * 0.52, 74);
    ctx.quadraticCurveTo(width * 0.72, 122, width - 48, 64);
    ctx.moveTo(72, 110);
    ctx.lineTo(width - 96, 112);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChapter2BackDraftLayer() {
  ctx.save();
  ctx.globalAlpha = 0.84;
  ctx.fillStyle = "rgba(74, 49, 50, 0.5)";
  ctx.fillRect(-40, 304, 2580, 182);

  const sheets = [
    [28, 338, 380, 136, -0.025, 0],
    [356, 314, 428, 160, 0.018, 1],
    [742, 344, 344, 132, -0.014, 2],
    [1042, 318, 452, 158, 0.012, 0],
    [1450, 340, 358, 134, -0.022, 1],
    [1760, 316, 430, 160, 0.015, 2],
    [2140, 338, 376, 138, -0.018, 0],
  ];
  sheets.forEach((sheet) => drawChapter2DraftSheet(...sheet));

  ctx.fillStyle = "rgba(53, 43, 45, 0.42)";
  for (let index = 0; index < 13; index += 1) {
    const x = 84 + index * 194;
    ctx.fillRect(x, 458 - (index % 3) * 7, 112 + (index % 2) * 36, 12);
  }
  ctx.restore();
}

function drawChapter2MidgroundProps() {
  ctx.save();
  ctx.lineCap = "round";

  // 区域一：一张贴在背景上的退回草稿，与可站立平台保持明显色差。
  ctx.fillStyle = "rgba(182, 128, 103, 0.78)";
  ctx.fillRect(118, 350, 548, 108);
  ctx.strokeStyle = "rgba(75, 57, 57, 0.5)";
  ctx.lineWidth = 3;
  ctx.strokeRect(118, 350, 548, 108);
  ctx.strokeStyle = "rgba(61, 63, 64, 0.48)";
  ctx.beginPath();
  ctx.arc(548, 406, 62, 0.18, Math.PI * 1.7);
  ctx.stroke();
  ctx.font = '700 17px "PingFang SC", sans-serif';
  ctx.fillStyle = "rgba(61, 63, 64, 0.52)";
  ctx.fillText("12 + 8 = 20", 164, 386);
  ctx.strokeStyle = "rgba(169, 76, 70, 0.78)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(150, 396);
  ctx.lineTo(306, 366);
  ctx.stroke();

  // 中段：便签棚用琥珀和青绿标记安全点，保持比背景更亮、比平台更柔和。
  ctx.fillStyle = "rgba(219, 161, 75, 0.76)";
  ctx.strokeStyle = "rgba(74, 57, 57, 0.7)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1948, 330);
  ctx.lineTo(2228, 330);
  ctx.lineTo(2198, 374);
  ctx.lineTo(1972, 372);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(72, 143, 148, 0.72)";
  ctx.fillRect(2038, 344, 98, 15);

  // 封条前页：背景批改条没有黑色轮廓，真正的门仍然最醒目。
  [2704, 2790, 2882, 3070].forEach((x, index) => {
    const top = 326 + (index % 2) * 26;
    ctx.fillStyle = index === 2 ? "rgba(169, 76, 70, 0.72)" : "rgba(143, 81, 66, 0.56)";
    ctx.fillRect(x, top, 42, 136 - (index % 2) * 20);
    ctx.fillStyle = "rgba(235, 215, 175, 0.56)";
    ctx.fillRect(x + 8, top + 14, 26, 5);
  });

  // 巨大装订环属于中景，亮边低于平台，避免被误认为可碰撞物。
  ctx.strokeStyle = "rgba(51, 53, 55, 0.5)";
  ctx.lineWidth = 10;
  [332, 1042, 1568, 2350, 3160].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, 446, 48, Math.PI, 0);
    ctx.stroke();
  });
  ctx.strokeStyle = "rgba(214, 215, 210, 0.28)";
  ctx.lineWidth = 3;
  [332, 1042, 1568, 2350, 3160].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, 446, 48, Math.PI + 0.08, -0.08);
    ctx.stroke();
  });
  ctx.restore();
}

function drawChapter2EraserCrumbs(x, y, scale = 1, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  const pieces = [
    { x: 0, y: 0, points: [[0, 0], [9, -3], [14, 4], [10, 10], [2, 8]], color: "#fffaf0" },
    { x: 19, y: 7, points: [[0, 0], [8, -2], [11, 4], [5, 9], [-2, 6]], color: "#d9c8a9" },
    { x: 35, y: -1, points: [[0, 0], [7, -4], [12, 1], [9, 7], [2, 8]], color: "#79a8a5" },
    { x: 49, y: 8, points: [[0, 0], [6, -2], [9, 3], [5, 7], [-1, 5]], color: "#fffaf0" },
  ];
  pieces.forEach((piece, index) => {
    ctx.save();
    ctx.translate(piece.x, piece.y + (index % 2) * 2);
    ctx.fillStyle = "rgba(35, 36, 38, 0.36)";
    ctx.fillRect(3, 5, 10, 6);
    ctx.fillStyle = piece.color;
    ctx.strokeStyle = "#4b4645";
    ctx.lineWidth = 2;
    ctx.beginPath();
    piece.points.forEach(([px, py], pointIndex) => {
      if (pointIndex === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function drawChapter2LooseDraft(x, y, rotation = 0, scale = 1, red = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(35, 36, 38, 0.36)";
  ctx.fillRect(5, 6, 82, 42);
  ctx.fillStyle = "#f0dfba";
  ctx.strokeStyle = "#4b4645";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(18, 0);
  ctx.lineTo(36, 4);
  ctx.lineTo(54, 0);
  ctx.lineTo(86, 5);
  ctx.lineTo(82, 44);
  ctx.lineTo(50, 40);
  ctx.lineTo(24, 45);
  ctx.lineTo(0, 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(72, 143, 148, 0.42)";
  ctx.lineWidth = 1;
  [14, 27].forEach((lineY) => {
    ctx.beginPath();
    ctx.moveTo(9, lineY);
    ctx.lineTo(72, lineY);
    ctx.stroke();
  });
  ctx.strokeStyle = red ? "#a94c46" : "rgba(62, 64, 65, 0.64)";
  ctx.lineWidth = red ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(15, 33);
  ctx.lineTo(68, 12);
  ctx.stroke();
  ctx.restore();
}

function drawChapter2ForegroundProps() {
  ctx.save();

  // 前景使用最深的底边和最亮的碎屑，形成清楚的近景剪影。
  ctx.fillStyle = "#4d3738";
  ctx.fillRect(0, 548, CHAPTER2_WORLD_WIDTH, 28);
  ctx.fillStyle = "#a15c4d";
  ctx.fillRect(0, 548, CHAPTER2_WORLD_WIDTH, 6);
  [856, 1880, 2892].forEach((x, index) => {
    ctx.fillStyle = index === 1 ? "#d6c39e" : "#ead7af";
    ctx.strokeStyle = "#4b4645";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 548);
    ctx.lineTo(x + 78, 548);
    ctx.lineTo(x + 78, 516);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  [
    [238, 526, 0.72, false], [486, 534, 0.56, true], [890, 526, 0.72, true],
    [1236, 534, 0.58, false], [1580, 526, 0.78, false], [2034, 534, 0.58, true],
    [2350, 525, 0.76, true], [2760, 534, 0.58, false], [3110, 526, 0.74, false],
  ].forEach((cluster) => drawChapter2EraserCrumbs(...cluster));

  [
    [642, 518, -0.08, 0.72, false],
    [1430, 522, 0.06, 0.64, true],
    [2190, 518, -0.05, 0.68, false],
    [2980, 520, 0.08, 0.66, true],
  ].forEach((draft) => drawChapter2LooseDraft(...draft));

  [980, 1730, 2608, 3340].forEach((x, index) => {
    ctx.fillStyle = index % 2 ? "#c88745" : "#dba14b";
    ctx.strokeStyle = "rgba(75, 57, 57, 0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 544);
    ctx.lineTo(x + 28, 524 - (index % 2) * 3);
    ctx.lineTo(x + 42, 544);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function drawChapter2GroundShadows() {
  ctx.save();

  // 纸页上沿的接触暗部使用三档硬边色块，保持像素质感。
  ctx.fillStyle = "rgba(48, 39, 41, 0.24)";
  ctx.fillRect(0, 458, CHAPTER2_WORLD_WIDTH, 8);
  ctx.fillStyle = "rgba(64, 45, 44, 0.14)";
  ctx.fillRect(0, 466, CHAPTER2_WORLD_WIDTH, 8);
  ctx.fillStyle = "rgba(92, 62, 55, 0.07)";
  ctx.fillRect(0, 474, CHAPTER2_WORLD_WIDTH, 7);

  // 夕阳来自右上方：悬空文具的投影统一向左下方延伸。
  CHAPTER2_PLATFORMS.forEach((platform) => {
    if (platform.y >= CHAPTER2_GROUND_Y) return;
    const lift = CHAPTER2_GROUND_Y - platform.y;
    const cast = Math.max(24, Math.min(92, lift * 0.28));
    const inset = Math.min(26, platform.width * 0.12);
    ctx.fillStyle = `rgba(70, 48, 47, ${0.07 + Math.min(0.045, lift / 3200)})`;
    ctx.beginPath();
    ctx.moveTo(platform.x + inset - cast * 0.16, 466);
    ctx.lineTo(platform.x + platform.width - inset - cast * 0.16, 466);
    ctx.lineTo(platform.x + platform.width - inset - cast, 542);
    ctx.lineTo(platform.x + inset - cast, 542);
    ctx.closePath();
    ctx.fill();
  });

  // 稀疏的方形暗点让大面积阴影与红墨池保持不同材质。
  ctx.fillStyle = "rgba(76, 53, 50, 0.1)";
  for (let x = 132; x < CHAPTER2_WORLD_WIDTH; x += 286) {
    ctx.fillRect(x, 486 + ((x / 286) % 2) * 22, 24, 4);
    ctx.fillRect(x + 46, 501 + ((x / 143) % 2) * 16, 9, 5);
  }
  ctx.restore();
}

function drawChapter2PlayerGroundShadow() {
  if (chapter2Resting) {
    ctx.save();
    ctx.translate(CHAPTER2_CHECKPOINT_X, CHAPTER2_CHECKPOINT_Y + 3);
    ctx.fillStyle = "rgba(39, 38, 39, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const height = Math.max(0, CHAPTER2_GROUND_Y - player.y);
  const proximity = Math.max(0.36, 1 - height / 330);
  ctx.save();
  ctx.translate(Math.round(player.x), CHAPTER2_GROUND_Y + 4);
  ctx.scale(proximity, 1);
  ctx.fillStyle = `rgba(39, 38, 39, ${0.12 + proximity * 0.16})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(39, 38, 39, ${0.08 + proximity * 0.1})`;
  ctx.fillRect(-20, 6, 40, 3);
  ctx.restore();
}

function drawChapter2ReturnPageTab() {
  ctx.save();
  ctx.translate(48, CHAPTER2_GROUND_Y);
  ctx.rotate(-0.035);

  // 接触影把入口固定在纸面上，不再像两根悬空的门柱。
  ctx.fillStyle = "rgba(39, 38, 39, 0.26)";
  ctx.beginPath();
  ctx.ellipse(-5, 4, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 后层是被翻起的旧页，参差页边强调它是一张纸而不是门框。
  ctx.fillStyle = "#a66555";
  ctx.strokeStyle = "#4b4645";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.lineTo(-53, -75);
  ctx.lineTo(-39, -84);
  ctx.lineTo(-22, -79);
  ctx.lineTo(-7, -87);
  ctx.lineTo(32, -79);
  ctx.lineTo(46, -61);
  ctx.lineTo(43, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 前层练习纸带方格线、红色页边线和青绿色折角。
  ctx.fillStyle = "#f0dfba";
  ctx.beginPath();
  ctx.moveTo(-45, -4);
  ctx.lineTo(-44, -70);
  ctx.lineTo(-31, -76);
  ctx.lineTo(10, -78);
  ctx.lineTo(33, -59);
  ctx.lineTo(32, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(72, 143, 148, 0.34)";
  ctx.lineWidth = 1;
  [-55, -40, -25].forEach((lineY) => {
    ctx.beginPath();
    ctx.moveTo(-37, lineY);
    ctx.lineTo(24, lineY);
    ctx.stroke();
  });
  ctx.strokeStyle = "rgba(169, 76, 70, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-27, -72);
  ctx.lineTo(-27, -8);
  ctx.stroke();

  ctx.fillStyle = "#79a8a5";
  ctx.strokeStyle = "#4b4645";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.lineTo(33, -59);
  ctx.lineTo(8, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 小页签是交互提示的视觉锚点，箭头指向第三排。
  ctx.fillStyle = "#488f94";
  ctx.fillRect(-42, -47, 44, 18);
  ctx.strokeStyle = "#4b4645";
  ctx.lineWidth = 3;
  ctx.strokeRect(-42, -47, 44, 18);
  ctx.strokeStyle = "#fffaf0";
  ctx.lineWidth = 3;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(-31, -38);
  ctx.lineTo(-9, -38);
  ctx.moveTo(-31, -38);
  ctx.lineTo(-22, -44);
  ctx.moveTo(-31, -38);
  ctx.lineTo(-22, -32);
  ctx.stroke();
  ctx.restore();
}

function drawChapter2World() {
  drawChapter2MidgroundProps();

  ctx.fillStyle = "rgba(36, 38, 40, 0.48)";
  ctx.fillRect(0, 448, CHAPTER2_WORLD_WIDTH, 14);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 458, CHAPTER2_WORLD_WIDTH, 118);
  ctx.strokeStyle = "rgba(72, 143, 148, 0.22)";
  ctx.lineWidth = 1;
  for (let x = 42; x < CHAPTER2_WORLD_WIDTH; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 458);
    ctx.lineTo(x, 576);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(207, 89, 73, 0.22)";
  for (let x = 260; x < CHAPTER2_WORLD_WIDTH; x += 1024) {
    ctx.beginPath();
    ctx.moveTo(x, 448);
    ctx.lineTo(x, 576);
    ctx.stroke();
  }

  drawChapter2GroundShadows();

  CHAPTER2_PLATFORMS.forEach(drawChapter2Platform);
  drawChapter2Ink();
  drawChapter2Rest();
  drawChapter2Markers();
  CHAPTER2_FRAGMENTS.forEach(drawChapter2Fragment);
  drawChapter2Gate();

  drawChapter2ReturnPageTab();

  drawChapter2Prompt();
}

function drawChapter2Hud() {
  ctx.save();
  ctx.fillStyle = "rgba(44, 48, 51, 0.86)";
  ctx.fillRect(28, 18, 246, 68);
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 15px "PingFang SC", sans-serif';
  ctx.fillText("余白", 42, 34);
  for (let index = 0; index < player.maxHp; index += 1) {
    drawEraserHealth(42 + index * 31, 48, index < player.hp);
  }
  ctx.fillStyle = "#d9c8a9";
  ctx.font = '600 12px "PingFang SC", sans-serif';
  ctx.fillText("聚集", 42, 76);
  for (let index = 0; index < player.focusNeeded; index += 1) {
    ctx.fillStyle = index < player.focusHits ? COLORS.tealLight : "rgba(217, 200, 169, 0.25)";
    ctx.fillRect(86 + index * 18, 71, 9, 9);
  }

  const mapX = 328;
  const mapWidth = 420;
  ctx.fillStyle = "rgba(44, 48, 51, 0.86)";
  ctx.fillRect(mapX - 26, 18, mapWidth + 164, 54);
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 14px "PingFang SC", sans-serif';
  ctx.fillText(`红墨走廊  ·  页角 ${chapter2FragmentCount()} / 3`, mapX - 10, 35);
  ctx.fillStyle = "rgba(255, 250, 240, 0.22)";
  ctx.fillRect(mapX, 51, mapWidth, 7);
  ctx.fillStyle = COLORS.tealLight;
  ctx.fillRect(mapX, 51, mapWidth * (player.x / CHAPTER2_WORLD_WIDTH), 7);
  CHAPTER2_FRAGMENTS.forEach((fragment) => {
    ctx.fillStyle = storyProgress.chapter2Fragments.includes(fragment.id) ? COLORS.paperLight : COLORS.danger;
    const x = mapX + mapWidth * (fragment.x / CHAPTER2_WORLD_WIDTH);
    ctx.fillRect(x - 2, 47, 4, 15);
  });
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 2;
  ctx.strokeRect(mapX - 1, 50, mapWidth + 2, 9);
  ctx.restore();
}

function drawAttackEffectLegacy() {
  if (player.mode !== "attack") return;
  const elapsed = player.attackTimer;
  const thrust = player.attackStep === 2;
  const duration = thrust ? ATTACK_THRUST_DURATION : ATTACK_SLASH_DURATION;
  if (elapsed > duration) return;

  if (thrust) {
    const sweep = Math.min(1, elapsed / 0.055);
    const easedSweep = 1 - Math.pow(1 - sweep, 4);
    const fade = elapsed <= 0.09
      ? 1
      : Math.max(0, 1 - (elapsed - 0.09) / (duration - 0.09));
    const reach = Math.round(32 + (ATTACK_REACH - 32) * easedSweep);

    ctx.save();
    ctx.translate(Math.round(player.x + player.facing * 5), Math.round(player.y - 44));
    ctx.scale(player.facing, 1);
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";

    // Second hit: a compressed eraser body suddenly extends into a broad, sharp thrust.
    ctx.globalAlpha = fade * 0.36;
    ctx.fillStyle = COLORS.amber;
    ctx.fillRect(-18, -17, Math.max(18, reach - 17), 4);
    ctx.fillRect(-8, 17, Math.max(14, reach - 38), 3);

    ctx.globalAlpha = fade;
    ctx.fillStyle = COLORS.charcoal;
    ctx.beginPath();
    ctx.moveTo(8, -17);
    ctx.lineTo(reach - 21, -15);
    ctx.lineTo(reach + 3, 0);
    ctx.lineTo(reach - 21, 16);
    ctx.lineTo(8, 11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.paperLight;
    ctx.beginPath();
    ctx.moveTo(16, -10);
    ctx.lineTo(reach - 23, -9);
    ctx.lineTo(reach - 7, 0);
    ctx.lineTo(reach - 23, 10);
    ctx.lineTo(16, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.amber;
    ctx.fillRect(17, 8, Math.max(10, reach - 49), 3);
    ctx.globalAlpha = fade * 0.72;
    ctx.fillStyle = COLORS.paperLight;
    ctx.fillRect(-24, -8, Math.max(18, reach * 0.55), 4);
    ctx.fillRect(-11, 7, Math.max(12, reach * 0.38), 3);

    if (elapsed <= 0.1) {
      ctx.globalAlpha = fade;
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(reach + 5, -4, 6, 6);
      ctx.fillRect(reach - 3, -20, 4, 4);
      ctx.fillStyle = COLORS.amber;
      ctx.fillRect(reach + 5, 10, 4, 4);
    }
    ctx.restore();
    return;
  }

  const sweep = Math.min(1, elapsed / 0.09);
  const easedSweep = 1 - Math.pow(1 - sweep, 3);
  const fade = elapsed <= 0.125
    ? 1
    : Math.max(0, 1 - (elapsed - 0.125) / (duration - 0.125));
  const solidFade = elapsed <= 0.115
    ? 1
    : Math.max(0, 1 - (elapsed - 0.115) / 0.055);
  const reach = Math.round(34 + (ATTACK_REACH - 34) * easedSweep);
  const tipY = -54 + easedSweep * 82;

  ctx.save();
  ctx.translate(Math.round(player.x + player.facing * 2), Math.round(player.y - 40));
  ctx.scale(player.facing, 1);
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";

  // First hit: the mark begins above the eraser and crashes diagonally into the paper.
  ctx.globalAlpha = solidFade;
  ctx.fillStyle = COLORS.charcoal;
  ctx.beginPath();
  ctx.moveTo(12, -78);
  ctx.bezierCurveTo(reach * 0.34, -82, reach * 0.75, -34, reach, tipY);
  ctx.lineTo(reach - 14, tipY + 18);
  ctx.bezierCurveTo(reach * 0.66, -10, reach * 0.34, -48, 25, -54);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.paperLight;
  ctx.beginPath();
  ctx.moveTo(21, -70);
  ctx.bezierCurveTo(reach * 0.36, -72, reach * 0.74, -30, reach - 8, tipY + 1);
  ctx.lineTo(reach - 17, tipY + 10);
  ctx.bezierCurveTo(reach * 0.64, -15, reach * 0.37, -43, 31, -50);
  ctx.closePath();
  ctx.fill();

  // The offset amber edge reads as eraser friction where the blow meets the paper.
  ctx.globalAlpha = fade;
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, -49);
  ctx.bezierCurveTo(reach * 0.38, -42, reach * 0.72, -7, reach - 13, tipY + 13);
  ctx.stroke();

  ctx.globalAlpha = fade * 0.52;
  ctx.strokeStyle = COLORS.paperLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -91);
  ctx.bezierCurveTo(reach * 0.4, -91, reach * 0.8, -46, reach - 7, tipY - 10);
  ctx.stroke();
  ctx.globalAlpha = fade * 0.3;
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -101);
  ctx.bezierCurveTo(reach * 0.42, -98, reach * 0.78, -58, reach - 23, tipY - 18);
  ctx.stroke();

  if (elapsed <= 0.13) {
    ctx.globalAlpha = fade;
    ctx.fillStyle = COLORS.paperLight;
    ctx.fillRect(reach - 2, tipY + 22, 6, 5);
    ctx.fillRect(reach + 5, tipY + 9, 4, 4);
    ctx.fillStyle = COLORS.amber;
    ctx.fillRect(reach - 11, tipY + 29, 5, 4);
  }
  ctx.restore();
}

function drawAttackEffect() {
  if (player.mode !== "attack") return;
  const elapsed = player.attackTimer;
  const thrust = player.attackStep === 2;
  const duration = thrust ? ATTACK_THRUST_DURATION : ATTACK_SLASH_DURATION;
  if (elapsed > duration) return;
  const bodyPose = getPlayerAttackPose();

  if (thrust) {
    const sweep = Math.min(1, elapsed / 0.062);
    const easedSweep = 1 - Math.pow(1 - sweep, 4);
    const fade = elapsed <= 0.1
      ? 1
      : Math.max(0, 1 - (elapsed - 0.1) / (duration - 0.1));
    const reach = Math.round(28 + (ATTACK_REACH - 28) * easedSweep);

    ctx.save();
    ctx.translate(
      Math.round(player.x + player.facing * (4 + bodyPose.x * 0.42)),
      Math.round(player.y - 26 + bodyPose.y * 0.22),
    );
    ctx.scale(player.facing, 1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tealEcho = ctx.createLinearGradient(-18, 0, reach, 0);
    tealEcho.addColorStop(0, "rgba(118, 175, 176, 0)");
    tealEcho.addColorStop(0.26, "rgba(118, 175, 176, 0.42)");
    tealEcho.addColorStop(0.72, "rgba(72, 143, 148, 0.18)");
    tealEcho.addColorStop(1, "rgba(72, 143, 148, 0)");
    ctx.globalAlpha = fade * 0.62;
    ctx.fillStyle = tealEcho;
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.bezierCurveTo(reach * 0.25, -19, reach * 0.68, -13, reach - 5, -3);
    ctx.bezierCurveTo(reach - 2, 0, reach - 4, 4, reach - 10, 7);
    ctx.bezierCurveTo(reach * 0.63, 12, reach * 0.2, 13, -12, 9);
    ctx.closePath();
    ctx.fill();

    const graphiteEdge = ctx.createLinearGradient(2, 0, reach, 0);
    graphiteEdge.addColorStop(0, "rgba(44, 48, 51, 0.35)");
    graphiteEdge.addColorStop(0.45, "rgba(44, 48, 51, 0.92)");
    graphiteEdge.addColorStop(1, "rgba(44, 48, 51, 0.18)");
    ctx.globalAlpha = fade;
    ctx.fillStyle = graphiteEdge;
    ctx.beginPath();
    ctx.moveTo(7, -12);
    ctx.bezierCurveTo(reach * 0.31, -16, reach * 0.72, -11, reach + 2, -2);
    ctx.bezierCurveTo(reach + 5, 0, reach + 1, 4, reach - 7, 7);
    ctx.bezierCurveTo(reach * 0.67, 12, reach * 0.28, 11, 8, 8);
    ctx.closePath();
    ctx.fill();

    const paperCore = ctx.createLinearGradient(8, 0, reach, 0);
    paperCore.addColorStop(0, "rgba(245, 226, 189, 0.16)");
    paperCore.addColorStop(0.3, "rgba(245, 226, 189, 0.76)");
    paperCore.addColorStop(0.72, "rgba(255, 250, 240, 0.98)");
    paperCore.addColorStop(1, "rgba(255, 250, 240, 0.25)");
    ctx.fillStyle = paperCore;
    ctx.beginPath();
    ctx.moveTo(12, -6);
    ctx.bezierCurveTo(reach * 0.36, -8, reach * 0.76, -6, reach - 5, -1);
    ctx.bezierCurveTo(reach - 2, 0, reach - 5, 2, reach - 11, 4);
    ctx.bezierCurveTo(reach * 0.69, 6, reach * 0.34, 6, 13, 4);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = fade * 0.64;
    ctx.strokeStyle = "rgba(181, 151, 107, 0.72)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(19, 7);
    ctx.bezierCurveTo(reach * 0.4, 9, reach * 0.73, 8, reach - 11, 5);
    ctx.stroke();

    ctx.globalAlpha = fade * 0.28;
    ctx.strokeStyle = COLORS.paperLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -16);
    ctx.bezierCurveTo(reach * 0.18, -19, reach * 0.44, -16, reach * 0.61, -11);
    ctx.stroke();

    const thrustCrumbs = [
      [4, -13, 4], [12, 10, 3], [19, -7, 2], [25, 14, 3], [33, -3, 2], [40, 7, 2],
    ];
    const crumbFade = Math.max(0, 1 - elapsed / 0.145);
    thrustCrumbs.forEach(([offsetX, offsetY, size], index) => {
      ctx.globalAlpha = fade * crumbFade * (0.86 - index * 0.09);
      ctx.fillStyle = index === 1
        ? "rgba(118, 175, 176, 0.72)"
        : index % 2 ? "rgba(199, 192, 178, 0.8)" : COLORS.paperLight;
      ctx.fillRect(
        Math.round(reach + offsetX + elapsed * (28 + index * 5)),
        Math.round(offsetY + elapsed * (index % 2 ? 20 : -18)),
        size,
        size,
      );
    });
    ctx.restore();
    return;
  }

  const sweep = Math.min(1, elapsed / 0.096);
  const easedSweep = 1 - Math.pow(1 - sweep, 3);
  const fade = elapsed <= 0.13
    ? 1
    : Math.max(0, 1 - (elapsed - 0.13) / (duration - 0.13));
  const solidFade = elapsed <= 0.118
    ? 1
    : Math.max(0, 1 - (elapsed - 0.118) / 0.058);
  const reach = Math.round(30 + (ATTACK_REACH - 30) * easedSweep);
  const tipY = -36 + easedSweep * 55;

  ctx.save();
  ctx.translate(
    Math.round(player.x + player.facing * (1 + bodyPose.x * 0.25)),
    Math.round(player.y - 31 + bodyPose.y * 0.2),
  );
  ctx.scale(player.facing, 1);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const tealArc = ctx.createLinearGradient(12, -48, reach, tipY);
  tealArc.addColorStop(0, "rgba(118, 175, 176, 0.34)");
  tealArc.addColorStop(0.64, "rgba(72, 143, 148, 0.15)");
  tealArc.addColorStop(1, "rgba(72, 143, 148, 0)");
  ctx.globalAlpha = solidFade * 0.78;
  ctx.fillStyle = tealArc;
  ctx.beginPath();
  ctx.moveTo(8, -45);
  ctx.bezierCurveTo(reach * 0.28, -58, reach * 0.7, -25, reach - 3, tipY - 3);
  ctx.lineTo(reach - 14, tipY + 12);
  ctx.bezierCurveTo(reach * 0.61, -3, reach * 0.3, -36, 16, -32);
  ctx.closePath();
  ctx.fill();

  const graphiteArc = ctx.createLinearGradient(14, -48, reach, tipY);
  graphiteArc.addColorStop(0, "rgba(44, 48, 51, 0.45)");
  graphiteArc.addColorStop(0.52, "rgba(44, 48, 51, 0.94)");
  graphiteArc.addColorStop(1, "rgba(44, 48, 51, 0.32)");
  ctx.globalAlpha = solidFade;
  ctx.fillStyle = graphiteArc;
  ctx.beginPath();
  ctx.moveTo(13, -48);
  ctx.bezierCurveTo(reach * 0.3, -59, reach * 0.72, -24, reach, tipY);
  ctx.lineTo(reach - 12, tipY + 14);
  ctx.bezierCurveTo(reach * 0.62, -1, reach * 0.32, -35, 22, -31);
  ctx.closePath();
  ctx.fill();

  const paperArc = ctx.createLinearGradient(18, -44, reach, tipY);
  paperArc.addColorStop(0, "rgba(245, 226, 189, 0.34)");
  paperArc.addColorStop(0.38, "rgba(255, 250, 240, 0.98)");
  paperArc.addColorStop(0.78, "rgba(240, 234, 220, 0.9)");
  paperArc.addColorStop(1, "rgba(255, 250, 240, 0.38)");
  ctx.fillStyle = paperArc;
  ctx.beginPath();
  ctx.moveTo(21, -42);
  ctx.bezierCurveTo(reach * 0.33, -49, reach * 0.7, -19, reach - 8, tipY + 1);
  ctx.lineTo(reach - 16, tipY + 8);
  ctx.bezierCurveTo(reach * 0.6, -5, reach * 0.36, -29, 29, -28);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = fade * 0.7;
  ctx.strokeStyle = "rgba(181, 151, 107, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(29, -27);
  ctx.bezierCurveTo(reach * 0.41, -27, reach * 0.72, 1, reach - 13, tipY + 10);
  ctx.stroke();

  ctx.globalAlpha = fade * 0.34;
  ctx.strokeStyle = COLORS.paperLight;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(7, -57);
  ctx.bezierCurveTo(reach * 0.38, -66, reach * 0.75, -34, reach - 8, tipY - 9);
  ctx.stroke();
  ctx.globalAlpha = fade * 0.2;
  ctx.strokeStyle = "rgba(199, 192, 178, 0.86)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, -65);
  ctx.bezierCurveTo(reach * 0.4, -72, reach * 0.72, -46, reach - 22, tipY - 16);
  ctx.stroke();

  const slashCrumbs = [
    [-5, 12, 5], [4, 18, 4], [11, 8, 3], [18, 22, 3], [24, 13, 2], [31, 25, 2],
  ];
  const crumbFade = Math.max(0, 1 - elapsed / 0.16);
  slashCrumbs.forEach(([offsetX, offsetY, size], index) => {
    ctx.globalAlpha = fade * crumbFade * (0.9 - index * 0.1);
    ctx.fillStyle = index === 2
      ? "rgba(118, 175, 176, 0.65)"
      : index % 2 ? "rgba(199, 192, 178, 0.82)" : COLORS.paperLight;
    ctx.fillRect(
      Math.round(reach + offsetX + elapsed * (18 + index * 4)),
      Math.round(tipY + offsetY + elapsed * (index % 2 ? 24 : -12)),
      size,
      size,
    );
  });
  ctx.restore();
}

function bossVerticalOffset() {
  if (boss.attack !== "needle_thrust") return 0;
  const offsets = [0, 0, 0, 4, 16, 44, 46, 38, 18, 7, 0, 0];
  return offsets[boss.animator.frame] ?? 0;
}

function bossLeapScale() {
  if (boss.attack !== "page_leap") return { x: 1, y: 1 };
  if (boss.leapTimer < LEAP_TELL) {
    const progress = boss.leapTimer / LEAP_TELL;
    return { x: 1 + progress * 0.13, y: 1 - progress * 0.14 };
  }
  if (boss.leapTimer < LEAP_TELL + LEAP_FLIGHT) {
    const progress = (boss.leapTimer - LEAP_TELL) / LEAP_FLIGHT;
    return { x: 0.92 + Math.sin(progress * Math.PI) * 0.04, y: 1.1 };
  }
  if (boss.leapTimer < LEAP_TELL + LEAP_FLIGHT + LEAP_IMPACT) {
    return { x: 1.16, y: 0.86 };
  }
  return { x: 1, y: 1 };
}

function drawBoss() {
  const frame = boss.animator.frame;
  const row = boss.animator.row;
  ctx.save();
  ctx.translate(Math.round(boss.x), Math.round(boss.y + bossVerticalOffset()));
  const leapScale = bossLeapScale();
  ctx.scale(boss.facing * leapScale.x, leapScale.y);
  if (boss.flash > 0) {
    ctx.globalAlpha = Math.floor(boss.flash * 60) % 2 ? 0.42 : 1;
    ctx.shadowColor = COLORS.paperLight;
    ctx.shadowBlur = 10;
  }
  ctx.drawImage(
    assets.bossSheet,
    frame * 128,
    row * 128,
    128,
    128,
    -128,
    -256,
    256,
    256,
  );
  ctx.restore();
}

function drawBossOutroCircle() {
  const gap = 0.12 + outroGapProgress * 0.5;
  ctx.save();
  ctx.strokeStyle = "rgba(69, 67, 64, 0.7)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(512, GROUND_Y - 7, 290, 51, 0, -Math.PI + gap, Math.PI - gap);
  ctx.stroke();
  ctx.strokeStyle = "rgba(213, 137, 49, 0.46)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(512, GROUND_Y - 9, 286, 46, 0, -Math.PI + gap, Math.PI - gap);
  ctx.stroke();

  if (outroGapProgress > 0) {
    const alpha = Math.min(1, outroGapProgress * 1.8);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(216, 209, 176, 0.86)";
    ctx.fillRect(207, GROUND_Y - 15, 10 * outroGapProgress, 3);
    ctx.fillRect(221, GROUND_Y - 9, 14 * outroGapProgress, 2);
    ctx.fillRect(214, GROUND_Y - 3, 7 * outroGapProgress, 2);
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillRect(211, GROUND_Y - 18, 25 * outroGapProgress, 2);
    ctx.fillRect(218, GROUND_Y - 1, 16 * outroGapProgress, 2);
  }
  ctx.restore();
}

function drawDefeatedBoss() {
  const settle = reducedMotion ? 0 : Math.sin(performance.now() / 620) * 0.012;
  ctx.save();
  ctx.translate(Math.round(boss.x), Math.round(GROUND_Y + 5));
  ctx.rotate(-0.19 + settle);
  ctx.scale(-1.02, 0.84);
  ctx.globalAlpha = 0.88;
  ctx.drawImage(
    assets.bossSheet,
    2 * 128,
    0,
    128,
    128,
    -118,
    -242,
    236,
    236,
  );
  ctx.restore();
}

function drawLeapTelegraph() {
  if (boss.attack !== "page_leap") return;
  const flightStart = LEAP_TELL;
  const flightEnd = LEAP_TELL + LEAP_FLIGHT;
  ctx.save();
  if (boss.leapTimer < flightStart) {
    const pulse = 0.45 + Math.sin(boss.leapTimer * 28) * 0.2;
    ctx.strokeStyle = `rgba(213, 137, 49, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y - 5, 54, 13, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else if (boss.leapTimer < flightEnd) {
    const alpha = 0.48 + Math.sin(boss.leapTimer * 22) * 0.22;
    ctx.strokeStyle = `rgba(213, 137, 49, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(boss.leapTargetX, GROUND_Y - 5, 66, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(boss.leapTargetX - 9, GROUND_Y - 14);
    ctx.lineTo(boss.leapTargetX + 9, GROUND_Y + 4);
    ctx.moveTo(boss.leapTargetX + 9, GROUND_Y - 14);
    ctx.lineTo(boss.leapTargetX - 9, GROUND_Y + 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCircleTrails() {
  ctx.save();
  drawLeapTelegraph();
  circleTrails.forEach((trail) => {
    const alpha = Math.max(0, 1 - trail.age / trail.life) * 0.34;
    ctx.strokeStyle = `rgba(72, 70, 68, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(trail.x, GROUND_Y - 5, trail.radius, 30, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  });

  const liveRadius = currentRingRadius();
  if (liveRadius > 0) {
    ctx.strokeStyle = "rgba(44, 48, 51, 0.84)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y - 5, liveRadius, 22, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(213, 137, 49, 0.74)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y - 7, liveRadius - 4, 18, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  const leapRadius = currentLeapRadius();
  if (leapRadius > 0) {
    ctx.strokeStyle = "rgba(44, 48, 51, 0.88)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y - 5, leapRadius, 24, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(213, 137, 49, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y - 8, Math.max(4, leapRadius - 5), 18, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles() {
  ctx.save();
  particles.forEach((particle) => {
    ctx.globalAlpha = Math.min(1, particle.life * 2.5);
    ctx.fillStyle = particle.color;
    ctx.fillRect(Math.round(particle.x), Math.round(particle.y), particle.size, particle.size);
  });
  ctx.restore();
}

function drawEraserHealth(x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = filled ? 1 : 0.23;
  ctx.fillStyle = COLORS.charcoal;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(4, 1);
  ctx.lineTo(15, 1);
  ctx.lineTo(22, 6);
  ctx.lineTo(20, 11);
  ctx.lineTo(3, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.paperLight;
  ctx.fillRect(4, 3, 11, 6);
  ctx.fillStyle = COLORS.teal;
  ctx.beginPath();
  ctx.moveTo(13, 2);
  ctx.lineTo(18, 4);
  ctx.lineTo(21, 7);
  ctx.lineTo(19, 9);
  ctx.lineTo(15, 9);
  ctx.lineTo(10, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHud() {
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';

  ctx.fillStyle = "rgba(44, 48, 51, 0.84)";
  ctx.fillRect(28, 18, 246, 68);
  ctx.fillStyle = COLORS.paperLight;
  ctx.fillText("余白", 42, 34);
  for (let index = 0; index < player.maxHp; index += 1) {
    drawEraserHealth(42 + index * 31, 48, index < player.hp);
  }
  ctx.fillStyle = "#d9c8a9";
  ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("聚集", 42, 76);
  for (let index = 0; index < player.focusNeeded; index += 1) {
    ctx.fillStyle = index < player.focusHits ? COLORS.tealLight : "rgba(217, 200, 169, 0.25)";
    ctx.fillRect(86 + index * 18, 71, 9, 9);
  }

  const barWidth = 420;
  const barX = (CANVAS_WIDTH - barWidth) / 2;
  ctx.fillStyle = "rgba(44, 48, 51, 0.88)";
  ctx.fillRect(barX - 74, 18, barWidth + 148, 48);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`弧  ${boss.hp} / ${boss.maxHp}`, CANVAS_WIDTH / 2, 32);
  ctx.fillStyle = "rgba(255, 250, 240, 0.2)";
  ctx.fillRect(barX, 45, barWidth, 10);
  ctx.fillStyle = boss.hp > 25 ? COLORS.amber : COLORS.danger;
  ctx.fillRect(barX, 45, barWidth * (boss.hp / boss.maxHp), 10);
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 2;
  ctx.strokeRect(barX - 1, 44, barWidth + 2, 12);
  ctx.restore();
}

function drawCorrectionMarks() {
  ctx.save();
  correctionMarks.forEach((mark) => {
    const fade = Math.max(0, 1 - mark.age / mark.life);
    ctx.globalAlpha = fade * 0.44;
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 5;
    ctx.lineCap = "square";
    if (mark.type === "line") {
      ctx.beginPath();
      ctx.moveTo(mark.x1, mark.y);
      ctx.lineTo(mark.x2, mark.y);
      ctx.stroke();
    } else if (mark.type === "check") {
      const direction = mark.facing || 1;
      ctx.beginPath();
      ctx.moveTo(mark.x - direction * 72, mark.y - 32);
      ctx.lineTo(mark.x - direction * 18, mark.y + 3);
      ctx.lineTo(mark.x + direction * 88, mark.y - 76);
      ctx.stroke();
    } else if (mark.type === "circle") {
      ctx.beginPath();
      ctx.ellipse(mark.x, mark.y, mark.radius, 24, 0, 0.12, Math.PI * 1.88);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawCorrectionPhasePressure() {
  if (!correctionBoss) return;
  ctx.save();
  if (correctionBoss.phase === 2 || correctionBoss.mode === "phase_shift") {
    const pulse = reducedMotion ? 0.5 : 0.42 + Math.sin(correctionTime * 5.2) * 0.08;
    const leftShade = ctx.createLinearGradient(0, 0, 150, 0);
    leftShade.addColorStop(0, `rgba(84, 31, 43, ${pulse})`);
    leftShade.addColorStop(1, "rgba(84, 31, 43, 0)");
    ctx.fillStyle = leftShade;
    ctx.fillRect(0, 0, 150, CANVAS_HEIGHT);
    const rightShade = ctx.createLinearGradient(CANVAS_WIDTH, 0, CANVAS_WIDTH - 150, 0);
    rightShade.addColorStop(0, `rgba(84, 31, 43, ${pulse})`);
    rightShade.addColorStop(1, "rgba(84, 31, 43, 0)");
    ctx.fillStyle = rightShade;
    ctx.fillRect(CANVAS_WIDTH - 150, 0, 150, CANVAS_HEIGHT);
  }
  if (correctionBoss.mode === "phase_shift") {
    const time = correctionBoss.timer;
    const gather = Math.min(1, time / 0.98);
    ctx.fillStyle = `rgba(72, 23, 34, ${0.08 + gather * 0.24})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.globalAlpha = 0.45 + Math.sin(correctionTime * 26) * 0.18;
    ctx.strokeStyle = COLORS.paperLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(CANVAS_WIDTH / 2, GROUND_Y - 8, 82 + gather * 28, 19 + gather * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (time >= 0.98 && time < 1.3) {
      const radius = 32 + ((time - 0.98) / 0.32) * 286;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = COLORS.danger;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(CANVAS_WIDTH / 2, GROUND_Y - 8, radius, Math.max(16, radius * 0.14), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (time >= 0.82 && time < 1.46) {
      ctx.globalAlpha = Math.min(1, (time - 0.82) * 5) * Math.min(1, (1.46 - time) * 3.5);
      ctx.fillStyle = COLORS.paperLight;
      ctx.textAlign = "center";
      ctx.font = '900 28px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText("朱批", CANVAS_WIDTH / 2, 132);
      ctx.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText("第二阶段", CANVAS_WIDTH / 2, 160);
    }
  }
  ctx.restore();
}

function drawCorrectionTelegraph() {
  if (!correctionBoss || correctionBoss.mode !== "attack") return;
  const pulse = reducedMotion ? 0.78 : 0.62 + Math.sin(correctionTime * 27) * 0.2;
  ctx.save();
  if (correctionBoss.attack === "grading_thrust" && ["tell", "rebound"].includes(correctionBoss.stage)) {
    const fromX = correctionBoss.x;
    const toX = correctionBoss.targetX;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = COLORS.paperLight;
    ctx.lineWidth = 7;
    ctx.setLineDash([20, 13]);
    ctx.beginPath();
    ctx.moveTo(fromX, GROUND_Y - 48);
    ctx.lineTo(toX, GROUND_Y - 48);
    ctx.stroke();
    ctx.globalAlpha = 0.74;
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fromX, GROUND_Y - 48);
    ctx.lineTo(toX, GROUND_Y - 48);
    ctx.stroke();
  } else if (correctionBoss.attack === "hook_check" && correctionBoss.stage === "tell") {
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = COLORS.paperLight;
    ctx.lineWidth = 5;
    ctx.setLineDash([11, 12]);
    ctx.beginPath();
    const middleX = (correctionBoss.x + correctionBoss.targetX) / 2;
    ctx.moveTo(correctionBoss.x, GROUND_Y - 18);
    ctx.quadraticCurveTo(middleX, GROUND_Y - 280, correctionBoss.targetX, GROUND_Y - 14);
    ctx.stroke();
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.ellipse(correctionBoss.targetX, GROUND_Y - 5, 82, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (correctionBoss.attack === "ink_spray" && correctionBoss.stage === "tell") {
    correctionBoss.sprayTargets.forEach((targetX, index) => {
      const reveal = Math.max(0, Math.min(1, correctionBoss.timer * 6 - index * 0.55));
      ctx.globalAlpha = reveal * pulse;
      ctx.strokeStyle = COLORS.paperLight;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(targetX, GROUND_Y - 7, 50, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = reveal * 0.72;
      ctx.strokeStyle = COLORS.danger;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(targetX - 2, GROUND_Y - 46 - index * 5, 4, 14);
    });
  } else if (correctionBoss.attack === "circle_mark") {
    const impactProgress = correctionBoss.stage === "impact"
      ? Math.min(1, correctionBoss.timer / 0.26)
      : 0;
    const radius = correctionBoss.stage === "impact" ? 24 + impactProgress * 92 : 112;
    ctx.globalAlpha = correctionBoss.stage === "impact" ? 0.24 : pulse * 0.62;
    ctx.fillStyle = COLORS.danger;
    ctx.beginPath();
    ctx.ellipse(correctionBoss.targetMarkX, GROUND_Y - 8, radius, 25, 0, 0, Math.PI * 2);
    if (correctionBoss.stage === "impact") ctx.fill();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = correctionBoss.stage === "impact" ? COLORS.paperLight : COLORS.danger;
    ctx.lineWidth = correctionBoss.stage === "impact" ? 6 : 4;
    ctx.stroke();
    if (correctionBoss.stage === "tell") {
      ctx.fillStyle = COLORS.paperLight;
      ctx.globalAlpha = pulse;
      ctx.fillRect(correctionBoss.targetMarkX - 3, GROUND_Y - 54, 6, 18);
    }
  }
  ctx.restore();
}

function drawCorrectionInkSpills() {
  ctx.save();
  correctionInkSpills.forEach((spill, index) => {
    if (!spill.landed) {
      if (spill.age < spill.delay) return;
      ctx.fillStyle = index % 2 ? "#a93f43" : COLORS.danger;
      ctx.strokeStyle = "#5d3038";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(spill.x, spill.y, 9, 15, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = COLORS.paperLight;
      ctx.fillRect(spill.x - 2, spill.y - 7, 3, 5);
      ctx.globalAlpha = 1;
      return;
    }
    const fade = Math.min(1, spill.poolAge * 7) * Math.min(1, (spill.poolLife - spill.poolAge) * 2.2);
    const ripple = reducedMotion ? 0 : Math.sin(correctionTime * 5.4 + index) * 3;
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#913a40";
    ctx.beginPath();
    ctx.ellipse(spill.x, GROUND_Y - 5, spill.radius + ripple, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = fade * 0.72;
    ctx.strokeStyle = COLORS.paperLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(spill.x - 8, GROUND_Y - 9, Math.max(10, spill.radius * 0.52), 5, 0, Math.PI * 1.15, Math.PI * 1.9);
    ctx.stroke();
  });
  ctx.restore();
}

function drawCorrectionBoss() {
  if (!correctionBoss || !assets.correctionBossSheet) return;
  const pose = Math.max(0, Math.min(41, correctionBoss.pose || 0));
  const sourceX = (pose % 6) * 128;
  const sourceY = Math.floor(pose / 6) * 128;
  const bob = correctionBoss.mode === "idle" && !reducedMotion
    ? Math.sin(correctionTime * 3.5) * 2
    : 0;
  const recovering = correctionBoss.stage === "recover";
  const recoveryDrop = recovering ? 9 : 0;
  const recoveryTilt = recovering ? -correctionBoss.facing * 0.07 : 0;
  let stretchX = 1;
  let stretchY = 1;
  if (pose === 3) {
    stretchX = 1.3;
    stretchY = 0.74;
  } else if (pose === 19) {
    stretchX = 1.16;
    stretchY = 0.86;
  } else if (pose === 4 || pose === 5) {
    stretchX = 1.06;
    stretchY = 1.12;
  } else if (pose === 15) {
    stretchX = 0.82;
    stretchY = 1.26;
  } else if (pose === 22) {
    stretchX = 1.08;
    stretchY = 0.92;
  }
  const idleSway = correctionBoss.mode === "idle" && !reducedMotion
    ? Math.sin(correctionTime * 2.5) * 0.035
    : 0;
  const drawInstance = (x, y, alpha = 1, main = false) => {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob + recoveryDrop));
    ctx.rotate(idleSway + recoveryTilt);
    if (correctionBoss.facing < 0) ctx.scale(-1, 1);
    ctx.scale(stretchX, stretchY);
    ctx.globalAlpha = alpha * (recovering ? 0.86 : 1);
    if (main && correctionBoss.flash > 0) {
      ctx.globalAlpha *= Math.floor(correctionBoss.flash * 70) % 2 ? 0.4 : 1;
      ctx.shadowColor = COLORS.paperLight;
      ctx.shadowBlur = 12;
    }
    ctx.drawImage(
      assets.correctionBossSheet,
      sourceX,
      sourceY,
      128,
      128,
      -112,
      -224,
      224,
      224,
    );
    ctx.restore();
  };
  if (!reducedMotion && correctionBoss.attack === "grading_thrust" && correctionBoss.stage === "dash") {
    drawInstance(correctionBoss.x - correctionBoss.facing * 58, correctionBoss.y, 0.11);
    drawInstance(correctionBoss.x - correctionBoss.facing * 30, correctionBoss.y, 0.22);
  } else if (!reducedMotion && correctionBoss.attack === "hook_check" && correctionBoss.stage === "flight") {
    drawInstance(correctionBoss.x - correctionBoss.facing * 22, correctionBoss.y + 18, 0.15);
  } else if (!reducedMotion && correctionBoss.attack === "ink_spray" && correctionBoss.stage === "spray") {
    drawInstance(correctionBoss.x - correctionBoss.facing * 18, correctionBoss.y + 8, 0.13);
  }
  drawInstance(correctionBoss.x, correctionBoss.y, 1, true);
  if (recovering) {
    const pulse = reducedMotion ? 1 : 0.78 + Math.sin(correctionTime * 7) * 0.18;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(44, 48, 51, 0.78)";
    ctx.fillRect(correctionBoss.x - 32, correctionBoss.y - 218, 64, 25);
    ctx.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillText("停笔", correctionBoss.x, correctionBoss.y - 205);
    ctx.strokeStyle = COLORS.tealLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(correctionBoss.x - 30, correctionBoss.y - 190);
    ctx.lineTo(correctionBoss.x - 16, correctionBoss.y - 190);
    ctx.moveTo(correctionBoss.x + 16, correctionBoss.y - 190);
    ctx.lineTo(correctionBoss.x + 30, correctionBoss.y - 190);
    ctx.stroke();
    ctx.fillStyle = COLORS.paperLight;
    ctx.fillRect(correctionBoss.x - 2, correctionBoss.y - 194, 4, 4);
    ctx.restore();
  }
}

function drawCorrectionHud() {
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "rgba(44, 48, 51, 0.86)";
  ctx.fillRect(28, 18, 246, 68);
  ctx.fillStyle = COLORS.paperLight;
  ctx.fillText("余白", 42, 34);
  for (let index = 0; index < player.maxHp; index += 1) {
    drawEraserHealth(42 + index * 31, 48, index < player.hp);
  }
  ctx.fillStyle = "#d9c8a9";
  ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("聚集", 42, 76);
  for (let index = 0; index < player.focusNeeded; index += 1) {
    ctx.fillStyle = index < player.focusHits ? COLORS.tealLight : "rgba(217, 200, 169, 0.25)";
    ctx.fillRect(86 + index * 18, 71, 9, 9);
  }

  const barWidth = 420;
  const barX = (CANVAS_WIDTH - barWidth) / 2;
  ctx.fillStyle = "rgba(44, 48, 51, 0.9)";
  ctx.fillRect(barX - 74, 18, barWidth + 148, 48);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.paperLight;
  ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
  const bossName = correctionBoss?.phase === 2 || correctionBoss?.mode === "phase_shift" ? "改 · 朱批" : "改";
  ctx.fillText(`${bossName}  ${correctionBoss?.hp ?? 0} / ${correctionBoss?.maxHp ?? CORRECTION_BOSS_MAX_HP}`, CANVAS_WIDTH / 2, 32);
  ctx.fillStyle = "rgba(255, 250, 240, 0.2)";
  ctx.fillRect(barX, 45, barWidth, 10);
  ctx.fillStyle = (correctionBoss?.hp ?? 0) > CORRECTION_BOSS_MAX_HP / 2 ? COLORS.danger : "#7f3940";
  ctx.fillRect(barX, 45, barWidth * ((correctionBoss?.hp ?? 0) / CORRECTION_BOSS_MAX_HP), 10);
  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 2;
  ctx.strokeRect(barX - 1, 44, barWidth + 2, 12);
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (!assets.background || !assets.exerciseCorridorBackground || !assets.redInkCorridorBackground || !assets.hubBackground || !assets.hubNpcs || !assets.hubNpcForeground || !assets.checkpointBridge || !assets.correctionBossSheet || !assets.correctionArena) {
    ctx.fillStyle = COLORS.charcoal;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = COLORS.paperLight;
    ctx.font = '18px "PingFang SC", sans-serif';
    ctx.fillText("正在载入夕照练习册……", 390, 286);
    return;
  }

  if (phase === "hub") {
    ctx.drawImage(assets.hubBackground, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawTrainingTarget();
    drawRedInkForeshadow();
    drawHubChapter2Gate();
    drawHubMemoryCircle();
    drawHubNpcs();
    ctx.drawImage(assets.hubNpcForeground, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawFocusChargeEffect();
    drawPlayer();
    drawBlankWaves();
    drawImpactBursts();
    drawParticles();
    drawHubPrompt();
    return;
  }

  if (phase === "exercise") {
    ctx.drawImage(
      assets.exerciseCorridorBackground,
      0,
      96,
      EXERCISE_WORLD_WIDTH,
      CANVAS_HEIGHT,
      Math.round(-exerciseCameraX),
      0,
      EXERCISE_WORLD_WIDTH,
      CANVAS_HEIGHT,
    );
    const shakeStrength = cameraShake > 0.18 ? 10 : cameraShake > 0 ? 5 : 0;
    const shakeX = shakeStrength ? (Math.random() - 0.5) * shakeStrength : 0;
    const shakeY = shakeStrength ? (Math.random() - 0.5) * shakeStrength * 0.6 : 0;
    ctx.save();
    ctx.translate(Math.round(shakeX - exerciseCameraX), Math.round(shakeY));
    drawExerciseMarkers();
    drawExerciseGroundShadow();
    drawFocusChargeEffect();
    drawPlayer();
    drawAttackEffect();
    drawBlankWaves();
    drawImpactBursts();
    drawParticles();
    drawExercisePrompt();
    ctx.restore();
    drawExerciseHud();
    return;
  }

  if (phase === "chapter2") {
    drawChapter2Backdrop();
    const shakeStrength = cameraShake > 0.18 ? 12 : cameraShake > 0 ? 6 : 0;
    const shakeX = shakeStrength ? (Math.random() - 0.5) * shakeStrength : 0;
    const shakeY = shakeStrength ? (Math.random() - 0.5) * shakeStrength * 0.65 : 0;
    ctx.save();
    ctx.translate(Math.round(shakeX - chapter2CameraX), Math.round(shakeY));
    drawChapter2World();
    drawChapter2PlayerGroundShadow();
    if (chapter2Resting) {
      drawChapter2RestingPlayer();
    } else {
      drawFocusChargeEffect();
      drawPlayer();
    }
    drawAttackEffect();
    drawBlankWaves();
    drawImpactBursts();
    drawParticles();
    drawChapter2ForegroundProps();
    ctx.restore();
    drawChapter2Hud();
    return;
  }

  if (["correction_intro", "correction_fight", "correction_outro"].includes(phase) || (phase === "defeat" && lastDefeatWasCorrection)) {
    const shakeStrength = cameraShake > 0.18 ? 14 : cameraShake > 0 ? 7 : 0;
    const shakeX = shakeStrength ? (Math.random() - 0.5) * shakeStrength : 0;
    const shakeY = shakeStrength ? (Math.random() - 0.5) * shakeStrength * 0.65 : 0;
    ctx.save();
    ctx.translate(Math.round(shakeX), Math.round(shakeY));
    ctx.drawImage(assets.correctionArena, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawCorrectionPhasePressure();
    ctx.fillStyle = "rgba(76, 47, 47, 0.3)";
    ctx.beginPath();
    ctx.ellipse(player.x, GROUND_Y + 3, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCorrectionMarks();
    drawCorrectionTelegraph();
    drawCorrectionInkSpills();
    drawCorrectionBoss();
    drawFocusChargeEffect();
    drawPlayer();
    drawAttackEffect();
    drawBlankWaves();
    drawImpactBursts();
    drawParticles();
    ctx.restore();
    drawCorrectionHud();
    drawOverlayPortrait();
    return;
  }

  const shakeStrength = cameraShake > 0.18 ? 14 : cameraShake > 0 ? 7 : 0;
  const shakeX = shakeStrength ? (Math.random() - 0.5) * shakeStrength : 0;
  const shakeY = shakeStrength ? (Math.random() - 0.5) * shakeStrength * 0.7 : 0;
  ctx.save();
  ctx.translate(Math.round(shakeX), Math.round(shakeY));
  ctx.drawImage(assets.background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (phase === "boss_outro") {
    drawBossOutroCircle();
    drawDefeatedBoss();
    drawPlayer();
    drawImpactBursts();
    drawParticles();
    ctx.restore();
    drawOverlayPortrait();
    return;
  }
  drawCircleTrails();
  drawBoss();
  drawFocusChargeEffect();
  drawPlayer();
  drawAttackEffect();
  drawBlankWaves();
  drawImpactBursts();
  drawParticles();
  ctx.restore();
  drawHud();
  drawOverlayPortrait();
}

function loop(timestamp) {
  const elapsed = Math.min(0.033, Math.max(0, (timestamp - lastTimestamp) / 1000 || 0));
  lastTimestamp = timestamp;
  if (hitStop > 0) {
    hitStop -= elapsed;
    updateEffects(elapsed, true);
  } else {
    update(elapsed);
  }
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("pointerdown", ensureAudio, { capture: true, once: true });
window.addEventListener("keydown", ensureAudio, { capture: true, once: true });

window.addEventListener("keydown", (event) => {
  if (event.code === "Enter") {
    event.preventDefault();
    if (!overlay.hidden) overlayAction?.();
    else if (phase === "hub") interactInHub();
    else if (phase === "exercise") interactInExerciseCorridor();
    else if (phase === "chapter2") interactInChapter2();
    return;
  }
  if (event.code === "KeyR") {
    event.preventDefault();
    if (phase === "hub") enterHub();
    else if (phase === "exercise") enterExerciseCorridor();
    else if (phase === "chapter2") respawnChapter2();
    else if (phase.startsWith("correction_") || (phase === "defeat" && lastDefeatWasCorrection)) startCorrectionFight();
    else startBossFight();
    return;
  }
  const action = keyMap[event.code];
  if (!action) return;
  event.preventDefault();
  if (event.repeat && !["left", "right"].includes(action)) return;
  handleAction(action, true);
});

window.addEventListener("keyup", (event) => {
  const action = keyMap[event.code];
  if (!action) return;
  event.preventDefault();
  handleAction(action, false);
});

window.addEventListener("blur", () => {
  input.left = false;
  input.right = false;
  input.focus = false;
  cancelFocus();
});

overlayButton.addEventListener("click", () => overlayAction?.());
restartButton.addEventListener("click", () => {
  if (phase === "hub") enterHub();
  else if (phase === "exercise") enterExerciseCorridor();
  else if (phase === "chapter2") respawnChapter2();
  else if (phase.startsWith("correction_") || (phase === "defeat" && lastDefeatWasCorrection)) startCorrectionFight();
  else startBossFight();
});
returnHubButton.addEventListener("click", enterHub);
dialogueNext.addEventListener("click", advanceHubDialogue);

document.querySelectorAll("[data-action]").forEach((button) => {
  const action = button.dataset.action;
  const press = (event) => {
    event.preventDefault();
    button.classList.add("is-active");
    handleAction(action, true);
  };
  const release = (event) => {
    event.preventDefault();
    button.classList.remove("is-active");
    handleAction(action, false);
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("pointerleave", (event) => {
    if (event.buttons) release(event);
  });
});

window.__bossGame = {
  getState() {
    return {
      phase,
      player: {
        x: Math.round(player?.x ?? 0),
        y: Math.round(player?.y ?? 0),
        facing: player?.facing ?? 1,
        hp: player?.hp ?? 0,
        focusHits: player?.focusHits ?? 0,
        mode: player?.mode ?? "loading",
        attackFrame: player?.mode === "attack" ? player.animator.frame : -1,
        attackTimer: Number((player?.attackTimer ?? 0).toFixed(3)),
        attackStep: player?.mode === "attack" ? player.attackStep : 0,
        attackQueued: player?.attackQueued ?? false,
        comboWindow: Number((player?.comboWindow ?? 0).toFixed(3)),
        attackPose: player?.mode === "attack" ? { ...getPlayerAttackPose() } : null,
        lastAttackHitDelayMs: player?.lastAttackHitDelayMs ?? null,
        spellTimer: Number((player?.spellTimer ?? 0).toFixed(2)),
      },
      boss: {
        x: Math.round((phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.x ?? 0) : (boss?.x ?? 0)),
        y: Math.round((phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.y ?? 0) : (boss?.y ?? 0)),
        hp: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.hp ?? 0) : (boss?.hp ?? 0),
        mode: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.mode ?? "loading") : (boss?.mode ?? "loading"),
        attack: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.attack ?? null) : (boss?.attack ?? null),
        stage: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.stage ?? "") : "",
        phase: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.phase ?? 0) : 1,
        frame: (phase.startsWith("correction_") || lastDefeatWasCorrection) ? (correctionBoss?.pose ?? 0) : (boss?.animator.frame ?? 0),
        timer: (phase.startsWith("correction_") || lastDefeatWasCorrection)
          ? Number((correctionBoss?.timer ?? 0).toFixed(3))
          : 0,
        vulnerable: Boolean(
          (phase.startsWith("correction_") || lastDefeatWasCorrection)
          && correctionBoss?.stage === "recover"
        ),
      },
      hubMotionTime: Number(hubMotionTime.toFixed(2)),
      storyProgress: { ...storyProgress },
      chapter2: {
        cameraX: Math.round(chapter2CameraX),
        checkpointX: Math.round(chapter2CheckpointX),
        checkpointActive: Boolean(storyProgress.chapter2CheckpointActive),
        resting: chapter2Resting,
        savePulse: Number(chapter2SavePulse.toFixed(2)),
        fragments: chapter2FragmentCount(),
        nearby: phase === "chapter2" ? (nearestChapter2Target()?.id ?? "") : "",
      },
      exercise: {
        cameraX: Math.round(exerciseCameraX),
        nearby: phase === "exercise" ? (nearestExerciseTarget()?.id ?? "") : "",
      },
      bossFightWasRematch,
      blankWaves: blankWaves.length,
      impactBursts: impactBursts.length,
      audio: audioContext?.state ?? "waiting-for-input",
      redInkProgress: Number(redInkProgress.toFixed(2)),
      correctionInkSpills: correctionInkSpills.map((spill) => ({
        x: Math.round(spill.x),
        y: Math.round(spill.y),
        landed: Boolean(spill.landed),
        poolAge: Number((spill.poolAge ?? 0).toFixed(2)),
      })),
      debugGodMode,
      npcPoses: activeHubNpcs().map((npc) => ({
        id: npc.id,
        ...getHubNpcPose(npc),
      })),
    };
  },
  start: startBossFight,
  restart: startBossFight,
  attack: beginAttack,
  enterHub,
  enterExerciseCorridor,
  enterChapter2,
  startCorrectionFight,
  prepareCorrectionFight,
  triggerCorrectionAttack(name = "grading_thrust") {
    if (phase !== "correction_fight") startCorrectionFight();
    correctionBossFrozen = false;
    startCorrectionAttack(name);
  },
  interact: () => {
    if (phase === "hub") interactInHub();
    else if (phase === "exercise") interactInExerciseCorridor();
    else if (phase === "chapter2") interactInChapter2();
  },
  teleportPlayer(x) {
    if (phase === "chapter2") leaveChapter2Checkpoint();
    const rightEdge = phase === "chapter2"
      ? CHAPTER2_WORLD_WIDTH - 38
      : phase === "exercise" ? EXERCISE_WORLD_WIDTH - 38 : RIGHT_BOUND - 34;
    player.x = Math.max(LEFT_BOUND + 34, Math.min(rightEdge, x));
    player.y = phase === "hub"
      ? HUB_GROUND_Y
      : phase === "exercise" ? EXERCISE_GROUND_Y : phase === "chapter2" ? CHAPTER2_GROUND_Y : GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
  },
  freezeBoss(value = true) {
    if (phase === "correction_fight") {
      correctionBossFrozen = value;
      correctionBoss.attack = null;
      correctionBoss.mode = "idle";
      correctionBoss.stage = "idle";
      correctionBoss.pose = 0;
      return;
    }
    bossFrozen = value;
    boss.attack = null;
    boss.mode = "idle";
    boss.animator.set("idle", true);
  },
  primeFocus() {
    player.focusHits = player.focusNeeded;
    updateStatus(true);
  },
  castSpell() {
    player.focusHits = player.focusNeeded;
    castBlankWave();
  },
  damagePlayer: () => hurtPlayer(phase === "correction_fight" ? correctionBoss.x : boss.x),
  damageBoss,
  damageCorrectionBoss,
  talkTo(id) {
    const npc = activeHubNpcs().find((entry) => entry.id === id);
    if (npc && phase === "hub") openHubDialogue(npc);
  },
  defeatBoss() {
    if (phase === "correction_fight") {
      damageCorrectionBoss(correctionBoss.maxHp);
      return;
    }
    if (phase !== "playing") startBossFight();
    damageBoss(boss.maxHp);
  },
  triggerCorrectionPhase2() {
    if (phase !== "correction_fight") startCorrectionFight();
    correctionBoss.hp = Math.min(correctionBoss.hp, correctionBoss.maxHp / 2 + 2);
    damageCorrectionBoss(2, false, "melee", 1);
  },
  setArcDefeated(value = true) {
    setArcDefeated(Boolean(value));
    enterHub();
  },
  setLessonStage(stage = 0) {
    setArcDefeated(true);
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: Math.max(0, Math.min(3, Number(stage) || 0)),
    };
    enterHub();
  },
  startSpellTraining() {
    setArcDefeated(true);
    storyProgress = {
      ...DEFAULT_STORY_PROGRESS,
      postArcWelcomed: true,
      lessonStage: 3,
      spellUnlocked: true,
    };
    enterHub();
    beginSpellTraining();
  },
  collectChapter2Fragments() {
    saveStoryProgress({ chapter2Fragments: CHAPTER2_FRAGMENTS.map((fragment) => fragment.id) });
  },
};

loadAssets().catch((error) => {
  console.error("Failed to load game assets", error);
  gameStatus.textContent = "素材载入失败，请通过本地服务器打开游戏。";
  showOverlay(
    "载入失败",
    "练习册没有展开",
    "请检查 assets 文件夹是否完整。",
    "重试",
    () => window.location.reload(),
  );
});

requestAnimationFrame(loop);
