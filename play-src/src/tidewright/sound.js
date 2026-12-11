// Every sound in the game, made in the browser from sine waves and filtered
// noise. There are no audio files. The plan for each sound (its notes, how
// loud, how long) is plain data, so it can be tested without a speaker.

export const SOUND_KEY = 'tidewright.sound.v1';

const NOTE = { c4: 261.6, d4: 293.7, e4: 329.6, g4: 392, a4: 440, c5: 523.3, e5: 659.3, g5: 784, c6: 1046.5, e6: 1318.5, g6: 1568 };

// How loud the whole game is, and how loud each family sits inside it.
export const MIX = { master: 0.8, ambience: 1, ceiling: 0.95 };

// Layers that run all the time and are faded up and down: each is noise
// through one filter. `level` is the most it is ever turned up to.
export const LAYERS = {
  tide: { filter: 'lowpass', freq: 320, q: 0.6, level: 0.09 },
  fire: { filter: 'bandpass', freq: 240, q: 0.7, level: 0.14 },
  pour: { filter: 'bandpass', freq: 950, q: 0.9, level: 0.18 },
  sizzle: { filter: 'highpass', freq: 4200, q: 0.5, level: 0.12 },
  grind: { filter: 'bandpass', freq: 2600, q: 2.4, level: 0.2 },
  rain: { filter: 'highpass', freq: 5200, q: 0.4, level: 0.12 },
  wind: { filter: 'bandpass', freq: 460, q: 1.6, level: 0.13 },
  sea: { filter: 'lowpass', freq: 210, q: 0.8, level: 0.15 },
};

// What plays in the background of each place.
export const SCENES = {
  quiet: {},
  forge: { tide: 0.55, fire: 0.3 },
  storm: { rain: 0.4, wind: 0.35, sea: 0.45 },
};

const tone = (freq, at, decay, gain, more = {}) => ({ kind: 'tone', freq, at, decay, gain, ...more });
const noise = (filter, freq, at, decay, gain, more = {}) => ({ kind: 'noise', filter, freq, at, decay, gain, ...more });

// A struck bar: a few partials that are not whole multiples of each other.
function bar(base, at, decay, gain) {
  return [1, 2.76, 5.4, 8.93].map((ratio, i) => tone(base * ratio, at, decay / (1 + i * 0.9), gain / (1 + i * 1.3)));
}

// Quality is heard as well as seen: better work climbs higher and rings
// longer. `tier` is rough, fair, fine or perfect.
function verdict(tier) {
  if (tier === 'perfect') return [tone(NOTE.c5, 0, 0.5, 0.16), tone(NOTE.e5, 0.09, 0.5, 0.16), tone(NOTE.g5, 0.18, 0.6, 0.16), tone(NOTE.c6, 0.27, 0.9, 0.14)];
  if (tier === 'fine') return [tone(NOTE.c5, 0, 0.45, 0.16), tone(NOTE.e5, 0.1, 0.6, 0.16)];
  if (tier === 'fair') return [tone(NOTE.a4, 0, 0.4, 0.15, { type: 'triangle' })];
  return [tone(NOTE.d4, 0, 0.3, 0.15, { type: 'triangle' }), tone(NOTE.c4, 0.12, 0.4, 0.15, { type: 'triangle' })];
}

// Every one-off sound, as a list of parts. `at`, `decay` are seconds.
export const SOUNDS = {
  click: () => [tone(520, 0, 0.05, 0.07, { type: 'triangle' })],
  pick: () => [tone(NOTE.g4, 0, 0.09, 0.1, { type: 'triangle' }), tone(NOTE.c5, 0.05, 0.12, 0.09, { type: 'triangle' })],
  // One squeeze of the bellows. `level` is the heat, 0 to 1.
  puff: ({ level = 0.5 } = {}) => [noise('lowpass', 420 + level * 500, 0, 0.24, 0.13 + level * 0.06, { to: 180, attack: 0.05 })],
  slip: () => [noise('bandpass', 1700, 0, 0.26, 0.1), tone(150, 0, 0.22, 0.08, { type: 'sawtooth', to: 95 })],
  verdict: ({ tier = 'fair' } = {}) => verdict(tier),
  // The hammer. `kind` is perfect, good, weak or miss; cold metal is duller.
  clang: ({ kind = 'good', level = 1 } = {}) => {
    if (kind === 'miss') return [tone(120, 0, 0.14, 0.3, { to: 70 }), noise('lowpass', 700, 0, 0.06, 0.2)];
    const base = { perfect: 640, good: 540, weak: 430 }[kind] || 540;
    const ring = ({ perfect: 0.75, good: 0.5, weak: 0.28 }[kind] || 0.5) * (0.55 + 0.45 * level);
    return [noise('highpass', 2800, 0, 0.035, 0.22), tone(95, 0, 0.1, 0.22, { to: 60 }), ...bar(base, 0, ring, 0.2)];
  },
  whoosh: () => [noise('bandpass', 320, 0, 0.7, 0.2, { to: 1300, attack: 0.2, q: 1.2 })],
  spill: () => [noise('highpass', 3600, 0, 0.3, 0.12)],
  set: () => [noise('highpass', 3000, 0, 0.9, 0.1, { attack: 0.03 }), tone(210, 0, 0.3, 0.1, { to: 150 })],
  fit: () => [noise('bandpass', 1300, 0, 0.045, 0.2), tone(NOTE.e4, 0.01, 0.1, 0.13, { type: 'triangle' })],
  nope: () => [tone(196, 0, 0.16, 0.12, { type: 'triangle', to: 165 })],
  peek: () => [noise('highpass', 2400, 0, 0.12, 0.08, { attack: 0.03 })],
  card: () => [tone(96, 0, 0.16, 0.26, { to: 62 }), noise('lowpass', 900, 0, 0.05, 0.16)],
  coin: () => [tone(NOTE.g6, 0, 0.12, 0.08), tone(2093, 0.07, 0.22, 0.08)],
  pay: () => [0, 0.13, 0.26].flatMap((at) => [tone(NOTE.g6, at, 0.12, 0.07), tone(2093, at + 0.06, 0.2, 0.07)]),
  buy: () => [tone(NOTE.g6, 0, 0.12, 0.07), tone(NOTE.g5, 0.08, 0.2, 0.12), tone(NOTE.c6, 0.17, 0.2, 0.12), tone(NOTE.e6, 0.26, 0.5, 0.12)],
  // The storm.
  thunder: ({ level = 1 } = {}) => [
    noise('lowpass', 190, 0, 1.7, 0.4 * level, { attack: 0.02 }),
    noise('lowpass', 95, 0.14, 2.6, 0.34 * level, { attack: 0.1 }),
    noise('bandpass', 900, 0, 0.12, 0.1 * level),
  ],
  splash: () => [noise('lowpass', 2600, 0, 0.5, 0.26, { to: 380, attack: 0.01 })],
  thud: () => [tone(82, 0, 0.3, 0.3, { to: 48 }), noise('lowpass', 420, 0, 0.12, 0.16)],
  bite: ({ level = 1 } = {}) => [...bar(310, 0, 0.3 + 0.3 * level, 0.16), noise('lowpass', 600, 0, 0.18, 0.2)],
  strain: () => [tone(118, 0, 0.5, 0.14, { type: 'sawtooth', to: 172, attack: 0.08 }), noise('bandpass', 700, 0, 0.4, 0.07, { attack: 0.1 })],
  snap: () => [noise('highpass', 1800, 0, 0.07, 0.26), tone(260, 0, 0.2, 0.16, { type: 'sawtooth', to: 110 })],
  rattle: () => [0, 0.07, 0.15, 0.24].map((at) => noise('bandpass', 2100, at, 0.035, 0.14)),
  boost: ({ grade = 'good' } = {}) => {
    if (grade === 'perfect') return [tone(NOTE.e5, 0, 0.25, 0.14), tone(NOTE.c6, 0.06, 0.4, 0.14), tone(NOTE.e6, 0.06, 0.4, 0.07)];
    if (grade === 'good') return [tone(NOTE.e5, 0, 0.25, 0.14), tone(NOTE.g5, 0.07, 0.3, 0.12)];
    return [tone(208, 0, 0.16, 0.13, { type: 'triangle', to: 180 })];
  },
  // The harbor bell that rings the skiff home.
  bell: () => [...bar(520, 0, 1.6, 0.16), ...bar(520, 0.55, 1.8, 0.13)],
  // The fire spitting. Never the same twice.
  crackle: ({ level = 0.5 } = {}) => [noise('highpass', 2200 + Math.random() * 1800, 0, 0.012 + Math.random() * 0.02, 0.03 + 0.06 * level * Math.random())],
};

// Filtering noise throws most of it away: a rumble under 200 Hz keeps less
// than a hundredth of the power. This is how much to turn a filtered noise
// back up so that its `gain` means about the same loudness as a tone's.
// `nyquist` is half the sample rate.
export function makeup(filter, freq, q = 0.8, nyquist = 24000) {
  const kept = filter === 'lowpass' ? freq / nyquist : filter === 'highpass' ? 1 - freq / nyquist : freq / Math.max(0.3, q) / nyquist;
  return Math.min(8, 0.57 / Math.sqrt(Math.max(0.004, Math.min(1, kept))));
}

// The loudest a sound can get if all its parts peak together. Kept under
// the ceiling so a stack of them does not crackle.
export function loudest(parts) {
  return parts.reduce((sum, part) => sum + part.gain, 0);
}

// `storage` remembers the mute. `make` builds the audio context, for tests.
export function createSound({ storage = null, make = null } = {}) {
  const Maker = make || (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
  const counts = {};
  const layers = {};
  const levels = {};
  let audio = null;
  let master = null;
  let grain = null;
  let meter = null;
  let scene = 'quiet';
  let hidden = false;
  let crackle = 0;
  let fireHeat = 0;
  let muted = false;
  try {
    muted = Boolean(storage) && storage.getItem(SOUND_KEY) === 'off';
  } catch {
    muted = false;
  }
  const listeners = [];

  function build() {
    audio = new Maker();
    master = audio.createGain();
    master.gain.value = muted ? 0 : MIX.master;
    const squash = audio.createDynamicsCompressor();
    squash.threshold.value = -14;
    squash.ratio.value = 6;
    meter = audio.createAnalyser();
    meter.fftSize = 2048;
    master.connect(squash);
    squash.connect(meter);
    meter.connect(audio.destination);

    // Two seconds of noise, shared by everything that hisses or rumbles.
    grain = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = grain.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

    for (const [name, spec] of Object.entries(LAYERS)) {
      const source = audio.createBufferSource();
      source.buffer = grain;
      source.loop = true;
      // Offsets keep the layers from being copies of one another.
      source.loopStart = 0;
      const filter = audio.createBiquadFilter();
      filter.type = spec.filter;
      filter.frequency.value = spec.freq;
      filter.Q.value = spec.q;
      const gain = audio.createGain();
      gain.gain.value = 0;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(0, Math.random() * 1.5);
      layers[name] = { filter, gain, spec, lift: makeup(spec.filter, spec.freq, spec.q, audio.sampleRate / 2) };
    }
    // Whatever was asked for before the first tap starts now.
    for (const [name, asked] of Object.entries(levels)) set(name, asked.amount, asked.pitch);
  }

  // Browsers only allow sound after a tap or a key. The first one wakes it.
  function wake() {
    if (!Maker) return;
    try {
      if (!audio) build();
      if (audio.state === 'suspended' && !muted && !hidden) audio.resume();
    } catch {
      audio = null;
    }
  }

  function rest() {
    if (!audio) return;
    try {
      if (muted || hidden) audio.suspend();
      else audio.resume();
    } catch {
      // A context that will not pause just keeps playing silence.
    }
  }

  function applyScene() {
    for (const name of ['tide', 'fire', 'rain', 'wind', 'sea']) hold(name, (SCENES[scene][name] || 0) * MIX.ambience);
  }

  function set(name, amount, pitch) {
    const layer = layers[name];
    if (!layer || !audio) return;
    const now = audio.currentTime;
    layer.gain.gain.setTargetAtTime(amount * layer.spec.level * layer.lift, now, 0.06);
    layer.filter.frequency.setTargetAtTime(layer.spec.freq * pitch, now, 0.06);
  }

  // Turns a running layer up or down. `level` is 0 to 1 of its loudest;
  // `tone` shifts its filter, 1 being where it normally sits.
  function hold(name, level, pitch = 1) {
    const amount = Math.max(0, Math.min(1, level));
    const asked = levels[name];
    if (asked && Math.abs(asked.amount - amount) < 0.01 && Math.abs(asked.pitch - pitch) < 0.01) return;
    levels[name] = { amount, pitch };
    set(name, amount, pitch);
  }

  function voice(part, start) {
    const at = start + part.at;
    const gain = audio.createGain();
    const attack = part.attack || 0.004;
    // A swept filter is judged at the middle of its sweep.
    const peak = part.kind === 'noise'
      ? part.gain * makeup(part.filter, part.to ? Math.sqrt(part.freq * part.to) : part.freq, part.q || 0.8, audio.sampleRate / 2)
      : part.gain;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + part.decay);
    gain.connect(master);
    let source;
    if (part.kind === 'tone') {
      source = audio.createOscillator();
      source.type = part.type || 'sine';
      source.frequency.setValueAtTime(part.freq, at);
      if (part.to) source.frequency.exponentialRampToValueAtTime(part.to, at + attack + part.decay);
      source.connect(gain);
    } else {
      source = audio.createBufferSource();
      source.buffer = grain;
      source.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = part.filter;
      filter.Q.value = part.q || 0.8;
      filter.frequency.setValueAtTime(part.freq, at);
      if (part.to) filter.frequency.exponentialRampToValueAtTime(part.to, at + attack + part.decay);
      source.connect(filter);
      filter.connect(gain);
    }
    const end = at + attack + part.decay + 0.03;
    if (part.kind === 'tone') source.start(at);
    else source.start(at, Math.random() * 1.5);
    source.stop(end);
    source.onended = () => gain.disconnect();
  }

  const sound = {
    get muted() { return muted; },
    get ready() { return Boolean(audio); },
    // Whether this browser can make sound at all.
    able: Boolean(Maker),
    wake,
    // Plays a one-off sound by name. Counted even when silent, for tests.
    play(name, options) {
      counts[name] = (counts[name] || 0) + 1;
      if (!audio || muted || hidden || audio.state !== 'running' || !SOUNDS[name]) return;
      try {
        const start = audio.currentTime + 0.005;
        for (const part of SOUNDS[name](options)) voice(part, start);
      } catch {
        // A sound that will not play is never worth stopping the game for.
      }
    },
    hold,
    // The background for a place: 'forge', 'storm' or 'quiet'.
    scene(next) {
      scene = SCENES[next] ? next : 'quiet';
      fireHeat = 0;
      applyScene();
    },
    setMuted(next) {
      muted = Boolean(next);
      try {
        if (storage) storage.setItem(SOUND_KEY, muted ? 'off' : 'on');
      } catch {
        // The choice then lasts only for this visit.
      }
      if (audio) master.gain.setTargetAtTime(muted ? 0 : MIX.master, audio.currentTime, 0.02);
      if (!muted) wake();
      // Give the fade a moment before the context is put to sleep.
      if (typeof window !== 'undefined') window.setTimeout(rest, muted ? 120 : 0);
      for (const listener of listeners) listener(muted);
    },
    toggle() { sound.setMuted(!muted); },
    onChange(listener) { listeners.push(listener); },
    // The page was hidden or shown again.
    setHidden(next) {
      hidden = Boolean(next);
      rest();
    },
    // How hard the furnace is burning, 0 to 1. The forge always has a low
    // fire going; the bellows bring it up.
    fire(heat) {
      fireHeat = Math.max(0, Math.min(1, heat));
      if (scene === 'forge') hold('fire', SCENES.forge.fire + (1 - SCENES.forge.fire) * fireHeat);
    },
    // Called once a frame: the fire spits now and then on its own.
    frame(dt) {
      if (!audio || muted || hidden || scene !== 'forge') return;
      crackle -= dt * (0.6 + fireHeat * 3);
      if (crackle > 0) return;
      crackle = 0.25 + Math.random() * 0.9;
      sound.play('crackle', { level: 0.3 + fireHeat * 0.7 });
      counts.crackle -= 1;
    },
    // For tests and the debug readout.
    state() {
      let peak = 0;
      let rms = 0;
      if (meter) {
        const wave = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(wave);
        for (const sample of wave) { peak = Math.max(peak, Math.abs(sample)); rms += sample * sample; }
        rms = Math.sqrt(rms / wave.length);
      }
      return { able: sound.able, ready: Boolean(audio), running: audio ? audio.state : 'none', muted, scene, counts: { ...counts }, levels: Object.fromEntries(Object.entries(levels).map(([name, asked]) => [name, asked.amount])), peak, rms };
    },
  };
  return sound;
}
