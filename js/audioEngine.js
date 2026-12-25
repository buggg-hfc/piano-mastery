/**
 * Web Audio API 钢琴音色与节拍器合成引擎（零外部音频文件依赖，低延迟瞬时发声）
 * 使用基频 + 2/3/4 次泛音 + 轻柔击弦瞬态滤波模拟温暖原声钢琴衰减包络
 */

let audioCtx = null;

function ensureContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 演奏单个钢琴音符
 * @param {number} midi - MIDI 音高编号（如中央 C4 = 60）
 * @param {number} duration - 持续时长（秒）
 * @param {number} velocity - 力度 0.1..1.0
 * @param {number} startOffset - 延迟播放秒数
 */
export function playPianoNote(midi, duration = 1.25, velocity = 0.65, startOffset = 0) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const freq = midiToFreq(midi);

  // Warm lowpass filter mimicking piano hammer felt & string brightness decay
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(5800, freq * 8), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 2.1), now + duration * 0.75);

  const masterGain = ctx.createGain();
  const peak = Math.min(0.28, velocity * 0.28);
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(peak, now + 0.012);
  masterGain.gain.exponentialRampToValueAtTime(peak * 0.36, now + 0.28);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Fundamental + subtle overtones for realistic acoustic piano warmth
  const partials = [
    { mult: 1, type: 'triangle', gain: 0.72 },
    { mult: 2, type: 'sine', gain: 0.22 },
    { mult: 3, type: 'sine', gain: 0.08 },
    { mult: 4, type: 'sine', gain: 0.03 }
  ];

  partials.forEach((p) => {
    if (freq * p.mult > 11000) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(freq * p.mult, now);
    g.gain.setValueAtTime(p.gain, now);
    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  });
}

/**
 * 演奏柱式或微琶音和弦
 */
export function playChord(midiList, duration = 1.4, velocity = 0.52, arpeggiateSec = 0) {
  midiList.forEach((m, i) => {
    playPianoNote(m, duration, velocity, i * arpeggiateSec);
  });
}

/**
 * 演奏木质节拍器节拍声
 */
export function playMetronomeClick(accent = false) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1280 : 880, now);
  osc.frequency.exponentialRampToValueAtTime(accent ? 620 : 440, now + 0.045);

  gain.gain.setValueAtTime(accent ? 0.3 : 0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}
