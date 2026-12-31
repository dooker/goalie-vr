// Records the commentator: every piece in BITS (src/caller.js), into assets/voice.bin. Run it again after changing a piece.
//   node tools/bake-voice.mjs <folder>
// The folder is outside the project and holds what makes the sound; nothing of it goes into the game:
//   node_modules/   npm install kokoro-js@1.2.1
//   models/onnx-community/Kokoro-82M-v1.0-ONNX/   config.json, tokenizer.json, tokenizer_config.json and onnx/model.onnx from Hugging Face
// Also needs ffmpeg. The voice is Kokoro's "Michael" (Apache 2.0). He is a calm man: the sound stays his, the rhythm and the melody come from livelier voices.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { resolve } from 'node:path';
import { BITS } from '../src/caller.js'; import { CLUBS, MEN, TOP } from '../src/clubs.js';
const at = resolve(process.argv[2] ?? '.') + '/', only = process.argv[3], from = createRequire(at + 'x.js'), run = promisify(execFile), RATE = 24000;
const { KokoroTTS } = from('kokoro-js'), { env, Tensor } = from('@huggingface/transformers'), { phonemize } = from('phonemizer');
env.localModelPath = at + 'models/'; env.allowRemoteModels = false; const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const styles = Object.fromEntries(['michael', 'fenrir', 'santa'].map(n => { const b = readFileSync(`${at}node_modules/kokoro-js/voices/am_${n}.bin`); return [n, new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))]; }));
// How loud and how fast each mood is, and whose melody it has.
const MOODS = { 1: { melody: { michael: 0.1, fenrir: 0.7, santa: 0.2 }, speed: 1.14, rms: 0.13 }, 2: { melody: { michael: -0.1, fenrir: 0.8, santa: 0.3 }, speed: 1.06, rms: 0.17 } };
// Finnish is written as it is said: one letter a sound, the same letter twice a long one, the first syllable the strong one. English rules would make Tunchuri of Tunturi.
const SOUNDS = { a: 'ɑ', y: 'y', ä: 'æ', ö: 'ø', r: 'ɾ', v: 'ʋ', g: 'ɡ' }, names = new Set([...CLUBS, ...MEN, ...TOP].map(c => c.name.toLowerCase()));
const finnish = w => { let out = ''; const l = [...w.toLowerCase()]; for (let i = 0; i < l.length; i++) { const long = l[i + 1] === l[i]; out += (l[i] === 'n' && l[i + 1] === 'k' ? 'ŋ' : SOUNDS[l[i]] ?? l[i]) + (long ? 'ː' : ''); if (long) i++; } return out.replace(/[ɑeiouyæø]/, 'ˈ$&'); };
const LONG = [[/skˈoːɹz/g, 'skˈoːːːɹz'], [/mˈeɪdeɪ/g, 'mˈeɪːdeɪ']]; // the vowels he hangs on to
async function sounds(text, mood) {
  let out = ''; for (const p of text.split(/([!?,.:])/)) out += /^[!?,.:]$/.test(p) ? (p === ':' ? ',' : p) : !p.trim() ? p : (p.startsWith(' ') ? ' ' : '') + (names.has(p.trim().toLowerCase()) ? finnish(p.trim()) : (await phonemize(p.trim(), 'en-us')).join(' '));
  if (mood > 1) for (const [a, b] of LONG) out = out.replace(a, b); return /[!?,.]$/.test(out) ? out : out + ','; // no end yet: the next piece follows
}
async function say(text, mood) {
  const { melody, speed, rms } = MOODS[mood], { input_ids } = tts.tokenizer(await sounds(text, mood), { truncation: true }), row = Math.min(Math.max(input_ids.dims.at(-1) - 2, 0), 509) * 256, style = new Float32Array(256);
  for (let i = 0; i < 256; i++) style[i] = i < 128 ? styles.michael[row + i] : Object.entries(melody).reduce((s, [n, k]) => s + k * styles[n][row + i], 0); // the first half is the sound of the voice, the second how it moves
  const a = (await tts.model({ input_ids, style: new Tensor('float32', style, [1, 256]), speed: new Tensor('float32', [speed], [1]) })).waveform.data;
  let i = 0, j = a.length - 1; while (i < j && Math.abs(a[i]) < 0.012) i++; while (j > i && Math.abs(a[j]) < 0.012) j--; const cut = a.slice(Math.max(0, i - 300), Math.min(a.length, j + 900)), loud = [...cut].filter(v => Math.abs(v) > 0.02), now = Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / loud.length);
  return cut.map((v, k) => v * rms / now * Math.min(1, k / 100, (cut.length - 1 - k) / 300));
}
const dir = at + 'pieces/'; mkdirSync(dir, { recursive: true }); const made = [];
for (const [i, [text, mood]] of BITS.entries()) { if (only && !text.includes(only)) continue; const a = await say(text, mood); writeFileSync(`${dir}${i}.f32`, Buffer.from(a.buffer, a.byteOffset, a.byteLength)); made.push(i); }
// Like a microphone close to a loud man: no rumble, more bite, and evened out.
const TV = 'highpass=f=110,equalizer=f=2800:t=q:w=1:g=3.5,equalizer=f=5200:t=q:w=1.2:g=2,acompressor=threshold=0.12:ratio=3.5:attack=4:release=90:makeup=1.8,alimiter=limit=0.93:level=false';
for (let k = 0; k < made.length; k += 8) await Promise.all(made.slice(k, k + 8).map(i => run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', RATE, '-ac', '1', '-i', `${dir}${i}.f32`, '-af', TV, '-b:a', '48k', '-map_metadata', '-1', '-id3v2_version', '0', `${dir}${i}.mp3`])));
if (only) process.exit(console.log(made.length, 'pieces, for listening only'));
// The file: how long the list is (4 bytes), the list { piece: [start, bytes] }, then the recordings one after the other.
const list = {}, all = []; let n = 0; for (const [i, [text]] of BITS.entries()) { const b = readFileSync(`${dir}${i}.mp3`); list[text] = [n, b.length]; all.push(b); n += b.length; }
const head = Buffer.from(JSON.stringify(list)), size = Buffer.alloc(4); size.writeUInt32LE(head.length); writeFileSync(new URL('../assets/voice.bin', import.meta.url), Buffer.concat([size, head, ...all])); console.log(`${BITS.length} pieces, ${((n + head.length) / 1e6).toFixed(2)} MB`);
