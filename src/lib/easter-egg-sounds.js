// The sounds of the easter eggs, made on the spot. They stay silent where there is no Web Audio.
const SCRATCHES = [0, 0.16, 0.34, 0.46];
const BOOM_AT = 0.85;

const noise = (audio, seconds) => {
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  return source;
};

const fade = (audio, at, level, seconds) => {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  gain.connect(audio.destination);
  return gain;
};

const openAudio = () => {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  return AudioContext ? new AudioContext() : null;
};

/** Stitches letting go one after another, faster and higher, for `seconds`. */
export const playUnravel = (seconds) => {
  const audio = openAudio();
  if (!audio) return;
  const start = audio.currentTime + 0.02;
  const stitches = 34;
  for (let i = 0; i < stitches; i++) {
    const at = start + seconds * (i / stitches) ** 0.6;
    const pop = audio.createOscillator();
    pop.type = "triangle";
    pop.frequency.setValueAtTime(220 + i * 22, at);
    pop.frequency.exponentialRampToValueAtTime(110 + i * 11, at + 0.06);
    pop.connect(fade(audio, at, 0.22, 0.07));
    pop.start(at);
    pop.stop(at + 0.08);
  }
};

/** The jump to the first version: a needle scratch and a deep boom. */
export const playTimeJump = () => {
  const audio = openAudio();
  if (!audio) return;
  const start = audio.currentTime + 0.02;

  SCRATCHES.forEach((offset, i) => {
    const at = start + offset;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 3;
    filter.frequency.setValueAtTime(i % 2 ? 2600 : 700, at);
    filter.frequency.exponentialRampToValueAtTime(i % 2 ? 600 : 2800, at + 0.13);
    const source = noise(audio, 0.15);
    source.connect(filter).connect(fade(audio, at, 0.5, 0.15));
    source.start(at);
  });

  const at = start + BOOM_AT;
  const boom = audio.createOscillator();
  boom.frequency.setValueAtTime(130, at);
  boom.frequency.exponentialRampToValueAtTime(32, at + 0.8);
  boom.connect(fade(audio, at, 0.8, 1));
  boom.start(at);
  boom.stop(at + 1);
  const crash = noise(audio, 0.5);
  crash.connect(fade(audio, at, 0.25, 0.5));
  crash.start(at);
};
