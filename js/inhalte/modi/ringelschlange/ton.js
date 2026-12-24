// Klang je Ereignis (Name wie k in mechanik.js). takt: Achtelnoten einer Strandmusik mit Steeldrum, die mit jedem goldenen Ring
// voller wird; v = Note (0 bis 31) + 32 mal Stufe (0 bis 3)
const hz = m => 440 * 2 ** ((m - 69) / 12);
const LEITER = [67, 69, 72, 74, 76, 79, 81, 84, 86, 88];
const BASS = [48, 53, 50, 55], AKKORD = [[64, 67, 72], [65, 69, 72], [65, 69, 74], [65, 67, 71]];
const LIED = [76, 0, 72, 76, 0, 79, 76, 0, 77, 0, 81, 0, 77, 0, 72, 0, 74, 0, 77, 81, 0, 79, 77, 0, 79, 0, 74, 0, 71, 74, 79, 0];
const pfanne = (K, t, m, vol, d = 0.32) => { K.fm(t, { f: hz(m), ratio: 2, index: 1.3, vol, d, send: 0.22 }); K.tone(t, { type: "sine", f0: hz(m + 12), d: d * 0.5, vol: vol * 0.3 }); };
const blubb = (K, t, f, vol) => K.tone(t, { type: "sine", f0: f, f1: f * 2.4, glide: 0.07, d: 0.09, vol });

export default {
  "ringelschlange-gold": (K, v) => {   // steigt mit jedem Ring, mehrere in einem Flug klingen als Akkord
    const n = v % 10 - 1 + (v >= 20 ? 1 : 0);
    [0, 2, 4].forEach((d, i) => pfanne(K, i * 0.055, LEITER[Math.min(9, n + d)], 0.17 - i * 0.03, 0.42));
    if (v >= 20) for (const d of [12, 16, 19]) pfanne(K, 0.18, 60 + d + n, 0.08, 0.6);
    K.hiss(0, { type: "highpass", f0: 6500, d: 0.25, vol: 0.035 });
  },
  "ringelschlange-voll": K => { [72, 76, 79, 84, 88].forEach((m, i) => pfanne(K, 0.12 + i * 0.07, m, 0.15, 0.5)); for (const m of [60, 67, 76]) K.tone(0.5, { type: "sawtooth", f0: hz(m), d: 0.5, vol: 0.08, lp: 2400, voices: 2, send: 0.3 }); },
  "ringelschlange-schnapp": K => { K.tone(0, { type: "sine", f0: 620, f1: 130, glide: 0.09, d: 0.13, vol: 0.4 }); K.hiss(0, { type: "bandpass", f0: 1500, f1: 500, q: 2, d: 0.06, vol: 0.25 }); },
  "ringelschlange-tauch": K => { K.hiss(0, { type: "bandpass", f0: 700, f1: 2400, q: 0.8, a: 0.12, d: 0.55, vol: 0.26 }); K.hiss(0.26, { type: "lowpass", f0: 1600, f1: 300, d: 0.4, vol: 0.36 }); for (let i = 0; i < 6; i++) blubb(K, 0.36 + i * 0.07, 230 + (i * 97) % 260, 0.13); },
  "ringelschlange-auf": (K, v) => { K.hiss(0, { type: "lowpass", f0: 500, f1: 2600, a: 0.05, d: 0.45, vol: 0.32 }); for (let i = 0; i < v; i++) pfanne(K, 0.12 + i * 0.085, LEITER[i], 0.12, 0.3); },
  "ringelschlange-spuck": K => { K.tone(0, { type: "sine", f0: 170, f1: 640, glide: 0.08, d: 0.12, vol: 0.38 }); K.hiss(0, { type: "bandpass", f0: 900, f1: 2200, q: 1.4, d: 0.09, vol: 0.2 }); },
  "ringelschlange-boden": (K, v) => { K.tone(0, { type: "triangle", f0: 190, f1: 90, glide: 0.07, d: 0.12, vol: 0.36 }); K.hiss(0, { type: "bandpass", f0: 500, q: 1.5, d: 0.06, vol: 0.2 }); if (v) [67, 63].forEach((m, i) => K.tone(0.1 + i * 0.12, { type: "triangle", f0: hz(m), f1: hz(m - 1), glide: 0.1, d: 0.14, vol: 0.2 })); },
  "ringelschlange-kopf": (K, v) => { K.tone(0, { type: "triangle", f0: v ? 330 : 250, f1: v ? 200 : 150, glide: 0.05, d: 0.08, vol: 0.26 }); },
  "ringelschlange-tick": K => { K.tone(0, { type: "square", f0: 1050, d: 0.05, vol: 0.16, lp: 3000 }); K.tone(0.1, { type: "square", f0: 790, d: 0.05, vol: 0.11, lp: 3000 }); },
  "ringelschlange-takt": (K, v) => {
    const n = v % 32, stufe = v >> 5, t = n >> 3, q = n % 8;
    if (q === 0 || q === 3 || q === 6) K.tone(0, { type: "triangle", f0: hz(BASS[t] - 12 + (q === 6 ? 7 : 0)), d: 0.22, vol: 0.18, lp: 520 });
    K.hiss(0, { type: "highpass", f0: 7500, d: q % 2 ? 0.045 : 0.02, vol: q % 2 ? 0.034 : 0.018 });              // Rassel
    if (stufe > 0 && (q === 2 || q === 5 || q === 7)) for (const m of AKKORD[t]) K.fm(0, { f: hz(m), ratio: 3, index: 0.9, vol: 0.05, d: 0.12 });
    if (stufe > 1) { if (q === 0 || q === 4) K.tone(0, { type: "sine", f0: 125, f1: 48, glide: 0.07, d: 0.12, vol: 0.2 }); if (q === 3 || q === 6) K.tone(0, { type: "triangle", f0: 420, f1: 300, glide: 0.03, d: 0.06, vol: 0.08 }); }
    if (stufe > 2 && LIED[n]) pfanne(K, 0, LIED[n], 0.075, 0.24);
  },
};
