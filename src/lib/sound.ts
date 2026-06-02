import type { SoundKey } from '../types/pomodoro';

const soundFrequencies: Record<SoundKey, number[]> = {
  softBell: [660, 880],
  digitalChime: [523, 659, 784],
  woodBlock: [330, 247],
};

export function playAlertSound(sound: SoundKey): void {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const context = new AudioContextClass();
  const frequencies = soundFrequencies[sound];
  const now = context.currentTime;

  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = now + index * 0.14;
    const stop = start + 0.12;

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, stop);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(stop);
  });
}
