// Plays the recordings of the announcers (assets/voices, made by tools/bake-voice.mjs). caller.js decides what is said. Only the one of tonight is in memory.
// The pieces stay packed and are opened one by one, just before they are said: all of them opened at once would take 60 MB of the headset's memory.
const KEEP = 40, GAP = 0.09, NEAR = 0.012, BYTES = 6000, LOUD = [1, 1.15, 1.3, 1.45, 1.6], PAUSE = 0.85; // LOUD by the size of the play, on top of how loud it was recorded; PAUSE: a breath, the crowd has the word
const NEVER = 3; // seconds a line may come late because the recordings were still loading
// KEEP: pieces kept open; GAP, NEAR: seconds after a sentence, and between two pieces of one; BYTES for a second of sound
// url(id): where the recordings of an announcer are; ac(): the sound system, or null while it sleeps; out(): where the voice goes; duck(on, when, size): make room for it
export function buildAnnouncer({ url, ac, out, duck = () => {} }) {
  let bank = null, loading = null, playing = [], turn = 0, who = null, edge = null; const open = new Map(), A = { rank: 0, until: 0, failed: false, said: [] };
  A.use = id => { if (id === who) return; A.hush(); who = id; bank = loading = null; open.clear(); };
  const hard = () => { if (!edge || edge.context !== ac()) { edge = ac().createDynamicsCompressor(); edge.threshold.value = -5; edge.knee.value = 4; edge.ratio.value = 16; edge.attack.value = 0.002; edge.release.value = 0.12; edge.connect(out()); } return edge; }; // a scream may be loud, but not crackle
  A.load = () => (loading ??= (async () => { const id = who; try {
    const r = await fetch(url(id)); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true); if (id !== who) return; bank = { list: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, from: 4 + n }; A.failed = false;
  } catch (e) { if (id !== who) return; console.warn('commentator:', e.message); A.failed = true; loading = null; } })());
  const piece = t => { const had = open.get(t); if (had) { open.delete(t); open.set(t, had); return had; } const [at, n] = bank.list[t], p = ac().decodeAudioData(bank.b.slice(bank.from + at, bank.from + at + n)); open.set(t, p); p.catch(() => open.delete(t)); if (open.size > KEEP) open.delete(open.keys().next().value); return p; };
  const stop = () => { turn++; for (const { n, g } of playing) try { g.gain.setTargetAtTime(0, ac().currentTime, 0.02); n.stop(ac().currentTime + 0.12); } catch {} playing = []; };
  A.busy = () => ac()?.state === 'running' && ac().currentTime < A.until; // somebody is speaking
  A.hush = () => { stop(); A.rank = A.until = 0; if (ac()) duck(false); };
  A.speak = async line => { // { bits, rank, wait, size }: see caller.js
    const c = ac(); if (!line?.bits.length || !c || c.state !== 'running') return; if (!bank) { const id = who, asked = c.currentTime; return void A.load().then(() => { if (bank && id === who && ac() && c.currentTime - asked < NEVER) A.speak(line); }); } const now = c.currentTime, busy = now < A.until; if (busy && !line.wait && line.rank <= A.rank) return;
    if (busy && !line.wait) stop(); const mine = turn, loud = LOUD[line.size ?? 1], bits = line.bits.filter(t => t === '...' || bank.list[t]), from = busy && line.wait ? A.until + 0.25 : now; A.rank = line.rank; A.until = from + bits.reduce((s, t) => s + (t === '...' ? PAUSE : bank.list[t][1] / BYTES), 0) + bits.length * GAP; A.said.push(line.text); A.said.splice(0, A.said.length - 12);
    try {
      const bufs = await Promise.all(bits.map(t => (t === '...' ? null : piece(t)))); if (mine !== turn) return; let at = Math.max(from, c.currentTime + 0.01); duck(true, at, line.size ?? 1);
      bufs.forEach((b, i) => { if (!b) { duck(false, at); at += PAUSE; duck(true, at - 0.1, line.size ?? 1); return; } const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; g.gain.value = loud; n.connect(g).connect(hard()); n.start(at); const e = { n, g }; playing.push(e); n.onended = () => { playing = playing.filter(x => x !== e); if (!playing.length && mine === turn) duck(false); }; at += b.duration + (/[!.:]$/.test(bits[i]) ? GAP : NEAR); }); A.until = Math.max(at, from);
    } catch (e) { console.warn('commentator:', e.message); }
  };
  return A;
}
