import { CAROLS, CAROL_GAP_BEATS, type Carol } from "./carols";

const SECONDS_PER_MINUTE = 60;
const A4_FREQUENCY = 440;
const A4_MIDI = 69;
const SEMITONES_PER_OCTAVE = 12;
const NOTE_OFFSETS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PITCH_PATTERN = /^([A-G])(#|b)?(-?\d)$/;

const SCHEDULER_INTERVAL_MS = 25;
const LOOKAHEAD_SECONDS = 0.12;
const START_DELAY_SECONDS = 0.05;

const MASTER_VOLUME = 0.16;
const FADE_SECONDS = 0.4;
const ATTACK_SECONDS = 0.005;
const MIN_RING_SECONDS = 0.9;
const RING_PER_NOTE_LENGTH = 1.6;
const SILENCE = 0.0001;

/** Music-box timbre: fundamental plus softer, slightly inharmonic overtones. */
const PARTIALS = [
  { ratio: 1, gain: 1 },
  { ratio: 2, gain: 0.32 },
  { ratio: 3.01, gain: 0.1 },
  { ratio: 4.2, gain: 0.04 },
];

const ECHO = { delaySeconds: 0.27, feedback: 0.28, wet: 0.35, lowpassHz: 3200 };

export function pitchToFrequency(pitch: string): number {
  const match = PITCH_PATTERN.exec(pitch);
  if (!match) throw new Error(`Invalid pitch "${pitch}"`);
  const [, letter, accidental, octave] = match;
  const accidentalOffset = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  const midi = (Number(octave) + 1) * SEMITONES_PER_OCTAVE + NOTE_OFFSETS[letter] + accidentalOffset;
  return A4_FREQUENCY * 2 ** ((midi - A4_MIDI) / SEMITONES_PER_OCTAVE);
}

/** Loops public-domain carols with a synthesized music-box sound. No audio files needed. */
export class MusicBox {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private echoInput: GainNode | null = null;
  private timer: number | undefined;
  private carolIndex = 0;
  private noteIndex = 0;
  private nextNoteTime = 0;

  get isPlaying(): boolean {
    return this.timer !== undefined;
  }

  async start(): Promise<void> {
    if (this.isPlaying) return;
    const context = this.ensureContext();
    await context.resume();
    const master = this.master;
    if (!master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setValueAtTime(MASTER_VOLUME, context.currentTime);
    this.nextNoteTime = context.currentTime + START_DELAY_SECONDS;
    this.timer = window.setInterval(() => this.schedule(), SCHEDULER_INTERVAL_MS);
    this.schedule();
  }

  stop(): void {
    window.clearInterval(this.timer);
    this.timer = undefined;
    const { context, master } = this;
    if (!context || !master) return;
    master.gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS / 3);
  }

  dispose(): void {
    this.stop();
    void this.context?.close();
    this.context = null;
    this.master = null;
    this.echoInput = null;
  }

  private ensureContext(): AudioContext {
    if (this.context) return this.context;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(context.destination);

    const echoInput = context.createGain();
    echoInput.gain.value = ECHO.wet;
    const delay = context.createDelay();
    delay.delayTime.value = ECHO.delaySeconds;
    const feedback = context.createGain();
    feedback.gain.value = ECHO.feedback;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = ECHO.lowpassHz;
    echoInput.connect(delay);
    delay.connect(lowpass);
    lowpass.connect(feedback);
    feedback.connect(delay);
    lowpass.connect(master);

    this.context = context;
    this.master = master;
    this.echoInput = echoInput;
    return context;
  }

  private get carol(): Carol {
    return CAROLS[this.carolIndex];
  }

  private schedule(): void {
    const context = this.context;
    if (!context) return;
    while (this.nextNoteTime < context.currentTime + LOOKAHEAD_SECONDS) {
      const secondsPerBeat = SECONDS_PER_MINUTE / this.carol.bpm;
      const [pitch, beats] = this.carol.melody[this.noteIndex];
      const duration = beats * secondsPerBeat;
      if (pitch) this.playBell(pitchToFrequency(pitch), this.nextNoteTime, duration);
      this.nextNoteTime += duration;
      this.advance(secondsPerBeat);
    }
  }

  private advance(secondsPerBeat: number): void {
    this.noteIndex++;
    if (this.noteIndex < this.carol.melody.length) return;
    this.noteIndex = 0;
    this.carolIndex = (this.carolIndex + 1) % CAROLS.length;
    this.nextNoteTime += CAROL_GAP_BEATS * secondsPerBeat;
  }

  private playBell(frequency: number, time: number, noteLength: number): void {
    const { context, master, echoInput } = this;
    if (!context || !master || !echoInput) return;
    const ring = Math.max(MIN_RING_SECONDS, noteLength * RING_PER_NOTE_LENGTH);

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(SILENCE, time);
    envelope.gain.exponentialRampToValueAtTime(1, time + ATTACK_SECONDS);
    envelope.gain.exponentialRampToValueAtTime(SILENCE, time + ring);
    envelope.connect(master);
    envelope.connect(echoInput);

    for (const partial of PARTIALS) {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency * partial.ratio;
      const gain = context.createGain();
      gain.gain.value = partial.gain;
      oscillator.connect(gain);
      gain.connect(envelope);
      oscillator.start(time);
      oscillator.stop(time + ring);
    }
  }
}
