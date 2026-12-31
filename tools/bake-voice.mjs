// Records the announcers: every piece in bitsOf (src/caller.js) for everybody in ANNOUNCERS (src/announcers.js), into assets/voices/<id>.bin. Run it again after changing a line.
// The goalie coach (src/lesson.js) is recorded here too, as `coach`.
//   node tools/bake-voice.mjs <folder> [id,id...] [only pieces with this text: for listening, nothing is written to the project]
// The folder is outside the project and holds what makes the sound; nothing of it goes into the game:
//   node_modules/   npm install kokoro-js@1.2.1
//   models/onnx-community/Kokoro-82M-v1.0-ONNX/   config.json, tokenizer.json, tokenizer_config.json and onnx/model.onnx from Hugging Face
// Also needs ffmpeg. The voices are Kokoro's (Apache 2.0). They are calm people: shout.mjs makes them loud. What was recorded before with the same settings is not made again.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { resolve } from 'node:path'; import { createHash } from 'node:crypto';
import { bitsOf } from '../src/caller.js'; import { ANNOUNCERS } from '../src/announcers.js'; import { COACH, lessonBits } from '../src/lesson.js'; import { CLUBS, MEN, TOP } from '../src/clubs.js'; import { shout, bite } from './shout.mjs';
const at = resolve(process.argv[2] ?? '.') + '/', who = process.argv[3]?.split(',') ?? [...Object.keys(ANNOUNCERS), 'coach'], only = process.argv[4], from = createRequire(at + 'x.js'), run = promisify(execFile), RATE = 24000;
const { KokoroTTS } = from('kokoro-js'), { env, Tensor } = from('@huggingface/transformers'), { phonemize } = from('phonemizer');
env.localModelPath = at + 'models/'; env.allowRemoteModels = false; const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const loaded = {}, styleOf = n => (loaded[n] ??= (b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)))(readFileSync(`${at}node_modules/kokoro-js/voices/${n}.bin`)));
// The five sizes of a play, as on television: in passing, short and low; then higher, louder and with a wider melody; at the top the vowels are drawn out instead of being said faster. up, range, long, rasp: see shout.mjs.
const SIZES = [
  { pace: 0.95, up: 0.97, range: 0.95, drive: 0, rms: 0.075 }, { pace: 1.02, up: 1.09, range: 1.15, drive: 0.2, rms: 0.115 }, { pace: 0.98, up: 1.3, range: 1.3, long: 1.15, rasp: 0.07, drive: 0.6, rms: 0.165 },
  { pace: 0.92, up: 1.52, range: 1.35, long: 1.6, rasp: 0.13, drive: 1.1, rms: 0.21 }, { pace: 0.85, up: 1.75, range: 1.4, long: 2.3, rasp: 0.17, drive: 1.6, rms: 0.25 },
];
// What the voice is heard through. No rumble and more bite near a microphone; an old radio has neither lows nor highs; loudspeakers under the open sky answer late.
const AIR = { tv: 'highpass=f=110,equalizer=f=2800:t=q:w=1:g=3.5,equalizer=f=5200:t=q:w=1.2:g=2', radio: 'highpass=f=280,highpass=f=280,lowpass=f=3900,equalizer=f=1700:t=q:w=0.9:g=5', open: 'highpass=f=130,equalizer=f=2600:t=q:w=1:g=3', stadium: 'highpass=f=150,equalizer=f=2300:t=q:w=0.9:g=4,aecho=0.9:0.9:95|170:0.2|0.1' };
// Finnish is written as it is said: one letter a sound, the same letter twice a long one, the first syllable the strong one. English rules would make Tunchuri of Tunturi.
const SOUNDS = { a: 'ɑ', y: 'y', ä: 'æ', ö: 'ø', r: 'ɾ', v: 'ʋ', g: 'ɡ' }, names = new Set([...CLUBS, ...MEN, ...TOP].map(c => c.name.toLowerCase()));
const finnish = w => { let out = ''; const l = [...w.toLowerCase()]; for (let i = 0; i < l.length; i++) { const long = l[i + 1] === l[i]; out += (l[i] === 'n' && l[i + 1] === 'k' ? 'ŋ' : SOUNDS[l[i]] ?? l[i]) + (long ? 'ː' : ''); if (long) i++; } return out.replace(/[ɑeiouyæø]/, 'ˈ$&'); };
async function sounds(text, tongue) {
  let out = ''; for (const p of text.split(/([!?,.:])/)) out += /^[!?,.:]$/.test(p) ? (p === ':' ? ',' : p) : !p.trim() ? p : (p.startsWith(' ') ? ' ' : '') + (names.has(p.trim().toLowerCase()) ? finnish(p.trim()) : (await phonemize(p.trim(), tongue)).join(' '));
  return /[!?,.]$/.test(out) ? out : out + ','; // no end yet: the next piece follows
}
const mix = (shares, i) => Object.entries(shares).reduce((s, [n, k]) => s + k * styleOf(n)[i], 0);
async function say(A, text, size) {
  const Z = SIZES[size], { input_ids } = tts.tokenizer(await sounds(text, Object.keys(A.voice)[0].startsWith('b') ? 'en' : 'en-us'), { truncation: true }), row = Math.min(Math.max(input_ids.dims.at(-1) - 2, 0), 509) * 256, style = new Float32Array(256);
  for (let i = 0; i < 256; i++) style[i] = i < 128 || !size ? mix(A.voice, row + i) : mix(A.melody, row + i); // the first half is the sound of the voice, the second how it moves
  const a = (await tts.model({ input_ids, style: new Tensor('float32', style, [1, 256]), speed: new Tensor('float32', [A.pace * Z.pace], [1]) })).waveform.data, high = 1 + (Z.up - 1) * A.lift, b = bite(shout(a, RATE, { ...Z, up: high }), Z.drive);
  let i = 0, j = b.length - 1, top = 0; for (const v of b) top = Math.max(top, Math.abs(v)); while (i < j && Math.abs(b[i]) < 0.006 * top) i++; while (j > i && Math.abs(b[j]) < 0.02 * top) j--; const cut = b.slice(Math.max(0, i - 500), Math.min(b.length, j + 900)); return cut.map((v, k) => v / top * 0.8 * Math.min(1, k / 100, (cut.length - 1 - k) / 300));
}
const raw = async (file, filter) => { const { stdout } = await run('ffmpeg', ['-loglevel', 'error', '-f', 'f32le', '-ar', RATE, '-ac', '1', '-i', file, '-af', filter + ',acompressor=threshold=0.12:ratio=3.5:attack=4:release=90', '-f', 'f32le', '-ac', '1', '-ar', RATE, '-'], { encoding: 'buffer', maxBuffer: 1e8 }); return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length)); };
// As loud as its size asks for; the highest peaks are rounded off, not cut.
const level = (a, rms) => { let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); const l = a.filter(v => Math.abs(v) > 0.06 * top), k = rms / Math.sqrt(l.reduce((s, v) => s + v * v, 0) / l.length); return a.map(v => { const x = v * k; return Math.abs(x) < 0.7 ? x : Math.sign(x) * (0.7 + 0.24 * Math.tanh((Math.abs(x) - 0.7) / 0.24)); }); };
const dir = at + 'takes/'; mkdirSync(dir, { recursive: true });
for (const id of who) {
  const A = id === 'coach' ? COACH : ANNOUNCERS[id], bits = (id === 'coach' ? lessonBits() : bitsOf(id)).filter(b => !only || b[0].includes(only)), files = {}, t0 = Date.now(), air = AIR[id] ?? AIR[A.air]; let fresh = 0;
  for (const [text, size] of bits) {
    const f = files[text] = `${dir}${id}-${createHash('sha1').update(JSON.stringify([text, size, SIZES[size], A.voice, A.melody, A.pace, A.lift, air, 1])).digest('hex').slice(0, 16)}`; if (existsSync(f + '.mp3')) continue; fresh++;
    const a = await say(A, text, size); writeFileSync(f + '.f32', Buffer.from(a.buffer, a.byteOffset, a.byteLength)); const b = level(await raw(f + '.f32', air), SIZES[size].rms); writeFileSync(f + '.f32', Buffer.from(b.buffer, b.byteOffset, b.byteLength));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', RATE, '-ac', '1', '-i', f + '.f32', '-b:a', '48k', '-map_metadata', '-1', '-id3v2_version', '0', f + '.mp3']);
  }
  writeFileSync(`${at}takes-${id}.json`, JSON.stringify(Object.fromEntries(bits.map(([t, size]) => [t, { size, file: files[t] + '.mp3' }])))); if (only) { console.log(id, bits.length, 'pieces, for listening only'); continue; }
  // The file: how long the list is (4 bytes), the list { piece: [start, bytes] }, then the recordings one after the other.
  const list = {}, all = []; let n = 0; for (const [text] of bits) { const b = readFileSync(files[text] + '.mp3'); list[text] = [n, b.length]; all.push(b); n += b.length; }
  const head = Buffer.from(JSON.stringify(list)), len = Buffer.alloc(4); len.writeUInt32LE(head.length); mkdirSync(new URL('../assets/voices/', import.meta.url), { recursive: true }); writeFileSync(new URL(`../assets/voices/${id}.bin`, import.meta.url), Buffer.concat([len, head, ...all])); console.log(`${A.name}: ${bits.length} pieces (${fresh} new), ${((n + head.length) / 1e6).toFixed(2)} MB, ${Math.round((Date.now() - t0) / 1000)} s`);
}
