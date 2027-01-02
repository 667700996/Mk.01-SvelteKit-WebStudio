/** A sound file that any other program can open: one channel of whole numbers of 16 bits. */

const HEAD = 44;
/** Just below the largest number of 16 bits, so that no program has to clip it. */
const FULL = 32000;

export function wavOf(samples: Float32Array, rate: number): ArrayBuffer {
  const peak = samples.reduce((most, s) => Math.max(most, Math.abs(s)), 0) || 1;
  const bytes = 2 * samples.length;
  const file = new DataView(new ArrayBuffer(HEAD + bytes));
  const text = (at: number, letters: string) =>
    [...letters].forEach((letter, i) => file.setUint8(at + i, letter.charCodeAt(0)));
  text(0, "RIFF");
  file.setUint32(4, HEAD - 8 + bytes, true);
  text(8, "WAVEfmt ");
  file.setUint32(16, 16, true);
  file.setUint16(20, 1, true); // plain numbers
  file.setUint16(22, 1, true); // one channel
  file.setUint32(24, rate, true);
  file.setUint32(28, 2 * rate, true);
  file.setUint16(32, 2, true);
  file.setUint16(34, 16, true);
  text(36, "data");
  file.setUint32(40, bytes, true);
  samples.forEach((s, i) => file.setInt16(HEAD + 2 * i, Math.round((s / peak) * FULL), true));
  return file.buffer as ArrayBuffer;
}
