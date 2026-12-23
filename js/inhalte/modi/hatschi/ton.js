// Klänge des Schnupfendrachen: Luftholen steigt mit jedem HA, der Nieser zischt und wummt, Gehaltenes klingt mit der Serie heller
const stimme = (K, wann, f0, f1, d, vol) => {
  K.tone(wann, { type: "sawtooth", f0, f1, glide: d * 0.7, voices: 3, det: 14, vol, a: d * 0.25, d: d * 0.75, lp: 700, lp1: 1500, q: 2.4, send: 0.12 });
  K.tone(wann, { type: "triangle", f0: f0 * 2, f1: f1 * 2, glide: d * 0.7, vol: vol * 0.5, a: d * 0.25, d: d * 0.7, lp: 2200 });
};
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], ton = n => 523.25 * 2 ** (PENTA[Math.min(9, n)] / 12);
const niesen = (K, k) => {
  stimme(K, 0, 330, 190, 0.14, 0.3 * k);
  K.hiss(0.07, { type: "highpass", f0: 5200, f1: 1800, q: 0.8, vol: 0.42 * k, a: 0.012, d: 0.3, send: 0.2 });
  K.tone(0.09, { type: "sine", f0: 170, f1: 44, glide: 0.2, vol: 0.62 * k, d: 0.3 });
  stimme(K, 0.13, 520, 250, 0.26, 0.24 * k);
};
export default {
  "hatschi-ha": (K, v) => { const h = 1 + 0.16 * (v - 1); K.hiss(0, { type: "bandpass", f0: 700 * h, f1: 1700 * h, q: 1.1, vol: 0.2, a: 0.07, d: 0.16 }); stimme(K, 0.02, 190 * h, 265 * h, 0.2, 0.26); },
  "hatschi-niesen": K => niesen(K, 1),
  "hatschi-gross": K => { niesen(K, 1.25); K.tone(0.1, { type: "sine", f0: 74, f1: 28, glide: 0.8, vol: 0.7, d: 0.9 }); K.hiss(0.1, { type: "lowpass", f0: 600, f1: 70, vol: 0.4, d: 0.8, send: 0.3 }); },
  "hatschi-schuss": (K, v) => { K.hiss(0, { type: "bandpass", f0: v ? 2600 : 900, f1: v ? 5200 : 2400, q: 0.8, vol: 0.24, a: 0.01, d: 0.28 }); if (v) for (const [i, f] of [[0, 1568], [0.05, 2093]]) K.fm(i, { f, ratio: 3.5, index: 1.4, vol: 0.05, d: 0.3 }); else K.tone(0, { type: "sawtooth", f0: 180, f1: 420, glide: 0.2, vol: 0.07, d: 0.2, lp: 1200 }); },
  "hatschi-halt": (K, v) => { K.tone(0, { type: "sine", f0: 210, f1: 80, glide: 0.08, vol: 0.5, d: 0.12 }); K.fm(0.01, { f: ton(v % 10), ratio: 4, index: 1.4, idxD: 0.05, vol: 0.16, d: 0.3, send: 0.12 }); },
  "hatschi-voll": (K, v) => { K.tone(0, { type: "sine", f0: 170, f1: 42, glide: 0.16, vol: 0.8, d: 0.26 }); K.hiss(0, { type: "bandpass", f0: 600, f1: 3800, q: 0.8, vol: 0.34, d: 0.24 }); for (const i of [0, 2, 4]) K.fm(0.03 + i * 0.03, { f: ton(v % 6 + i), ratio: 4, index: 1.6, idxD: 0.05, vol: 0.13, d: 0.36, send: 0.15 }); },
  "hatschi-serie": K => { for (const [i, n] of [0, 2, 4, 5, 7].entries()) K.fm(0.1 + i * 0.07, { f: ton(n), ratio: 2, index: 1.1, vol: 0.13, d: i === 4 ? 0.6 : 0.2, send: 0.2 }); },
  "hatschi-nase": (K, v) => { const f = v ? 210 : 300; K.osc("triangle", f, f * 2.2, 0.12, v ? 0.2 : 0.09, 0); K.osc("triangle", f * 2.1, f * 1.2, 0.16, v ? 0.16 : 0.06, 0.1); },
  "hatschi-netz": K => { K.hiss(0, { type: "highpass", f0: 2400, vol: 0.24, d: 0.2 }); K.tone(0.05, { type: "triangle", f0: 294, f1: 262, vol: 0.2, d: 0.2 }); K.tone(0.24, { type: "triangle", f0: 220, f1: 175, glide: 0.3, vol: 0.22, d: 0.36 }); },
  "hatschi-alarm": K => { stimme(K, 0, 420, 170, 0.5, 0.2); for (const i of [0, 1, 2]) K.tone(0.55 + i * 0.13, { type: "sine", f0: 500 - i * 60, vol: 0.12, d: 0.07 }); },
  "hatschi-ende": K => { for (const [i, f] of [[0, 784], [0.14, 659], [0.28, 523], [0.46, 392]]) K.fm(i, { f, ratio: 4, index: 1.2, vol: 0.14, d: 0.7, send: 0.25 }); for (const w of [0.9, 1.9]) { K.hiss(w, { type: "lowpass", f0: 260, f1: 520, q: 3, vol: 0.2, a: 0.35, d: 0.3 }); K.tone(w + 0.6, { type: "sine", f0: 900, f1: 560, glide: 0.4, vol: 0.03, a: 0.1, d: 0.35 }); } },
};
