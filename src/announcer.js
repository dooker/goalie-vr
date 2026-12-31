// Plays the commentator's recordings (assets/voice.bin, made by tools/bake-voice.mjs). caller.js decides what he says.
// The pieces stay packed and are opened one by one, just before they are said: all of them opened at once would take 60 MB of the headset's memory.
const KEEP = 40, GAP = 0.09, NEAR = 0.012, BYTES = 6000, LOUD = 1.35; // pieces kept open; seconds after a sentence, and between two pieces of one; bytes for a second of sound
// ac(): the sound system, or null while it sleeps; out(): where the voice goes; duck(on): make room for it
export function buildAnnouncer({ url, ac, out, duck = () => {} }) {
  let bank = null, loading = null, playing = [], turn = 0; const open = new Map(), A = { rank: 0, until: 0, failed: false, said: [] };
  A.load = () => (loading ??= (async () => { try {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true); bank = { list: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, from: 4 + n }; A.failed = false;
  } catch (e) { console.warn('commentator:', e.message); A.failed = true; loading = null; } })());
  const piece = t => { const had = open.get(t); if (had) { open.delete(t); open.set(t, had); return had; } const [at, n] = bank.list[t], p = ac().decodeAudioData(bank.b.slice(bank.from + at, bank.from + at + n)); open.set(t, p); p.catch(() => open.delete(t)); if (open.size > KEEP) open.delete(open.keys().next().value); return p; };
  const stop = () => { turn++; for (const { n, g } of playing) try { g.gain.setTargetAtTime(0, ac().currentTime, 0.02); n.stop(ac().currentTime + 0.12); } catch {} playing = []; };
  A.hush = () => { stop(); A.rank = A.until = 0; if (ac()) duck(false); };
  A.speak = async line => { // { bits, rank, wait }: see caller.js
    const c = ac(); if (!line?.bits.length || !c || c.state !== 'running') return; if (!bank) return void A.load(); const now = c.currentTime, busy = now < A.until; if (busy && !line.wait && line.rank <= A.rank) return;
    if (busy && !line.wait) stop(); const mine = turn, bits = line.bits.filter(t => bank.list[t]), from = busy && line.wait ? A.until + 0.25 : now; A.rank = line.rank; A.until = from + bits.reduce((s, t) => s + bank.list[t][1] / BYTES, 0) + bits.length * GAP; A.said.push(line.text); A.said.splice(0, A.said.length - 12);
    try {
      const bufs = await Promise.all(bits.map(piece)); if (mine !== turn) return; let at = Math.max(from, c.currentTime + 0.01); duck(true, at);
      bufs.forEach((b, i) => { const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; g.gain.value = LOUD; n.connect(g).connect(out()); n.start(at); const e = { n, g }; playing.push(e); n.onended = () => { playing = playing.filter(x => x !== e); if (!playing.length && mine === turn) duck(false); }; at += b.duration + (/[!.:]$/.test(bits[i]) ? GAP : NEAR); }); A.until = Math.max(at, from);
    } catch (e) { console.warn('commentator:', e.message); }
  };
  return A;
}
