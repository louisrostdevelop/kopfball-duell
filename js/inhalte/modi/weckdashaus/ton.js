// Klang je Ereignis (Name wie k in mechanik.js). takt: Achtelnoten einer kleinen Hausmusik, die mit jeder wachen Etage ein
// Instrument dazubekommt; v = Note (0 bis 31) + 32 mal Stufe (0 schläft noch, 4 Fest)
const hz = m => 440 * 2 ** ((m - 69) / 12);
const LEITER = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 88];              // zwölf Fenster, Tonhöhe steigt
const BASS = [36, 33, 29, 31], AKKORD = [[60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 62, 67]];
const LIED = [76, 0, 79, 76, 72, 0, 74, 76, 72, 0, 76, 72, 69, 0, 72, 69, 77, 0, 81, 77, 74, 0, 72, 74, 79, 0, 74, 79, 83, 0, 79, 74];
const glocke = (K, t, m, vol, d = 0.35) => K.fm(t, { f: hz(m), ratio: 4, index: 1.6, vol, d, send: 0.25 });

export default {
  "weckdashaus-auf": (K, v) => {
    K.hiss(0, { type: "bandpass", f0: 900, f1: 300, q: 2, d: 0.07, vol: 0.34 });           // Holz klappt auf
    K.tone(0, { type: "triangle", f0: 230, f1: 120, glide: 0.06, d: 0.09, vol: 0.27 });
    glocke(K, 0.05, LEITER[v - 1], 0.2); glocke(K, 0.12, LEITER[v - 1] + 12, 0.095, 0.25);
  },
  "weckdashaus-gold": (K, v) => {
    K.hiss(0, { type: "bandpass", f0: 900, f1: 300, q: 2, d: 0.07, vol: 0.23 });
    [0, 4, 7, 12, 16].forEach((d, i) => glocke(K, i * 0.055, LEITER[v - 1] + d, 0.12, 0.5));
    K.hiss(0.08, { type: "highpass", f0: 6000, d: 0.5, vol: 0.041 });
  },
  "weckdashaus-etage": K => { [72, 76, 79, 84].forEach((m, i) => { glocke(K, 0.16 + i * 0.08, m, 0.12, 0.5); K.tone(0.16 + i * 0.08, { type: "triangle", f0: hz(m - 12), d: 0.18, vol: 0.067 }); }); },
  "weckdashaus-haus": K => {
    [[0.1, 60], [0.22, 64], [0.34, 67], [0.46, 72]].forEach(([t, m]) => K.tone(t, { type: "sawtooth", f0: hz(m), d: 0.2, vol: 0.14, lp: 2600, voices: 2 }));
    for (const m of [60, 64, 67, 72, 76]) K.tone(0.62, { type: "sawtooth", f0: hz(m), h: 0.25, d: 0.7, vol: 0.094, lp: 3200, lp1: 900, voices: 2, send: 0.4 });
    for (let i = 0; i < 16; i++) K.hiss(0.1 + i * 0.09, { type: "bandpass", f0: 1500 + (i % 5) * 260, q: 1.6, d: 0.05, vol: 0.14, pan: (i % 3 - 1) * 0.6 });   // Klatschen aus allen Fenstern
    for (const [t, m] of [[0.7, 88], [0.86, 91], [1.02, 96]]) glocke(K, t, m, 0.1, 0.6);
  },
  "weckdashaus-umzug": K => {
    K.hiss(0, { type: "bandpass", f0: 400, f1: 1800, q: 1.2, a: 0.2, d: 0.4, vol: 0.18 });
    K.tone(0.52, { type: "sine", f0: 130, f1: 48, glide: 0.12, d: 0.22, vol: 0.36 });
    for (let i = 0; i < 4; i++) K.hiss(0.5 + i * 0.06, { type: "bandpass", f0: 700, q: 3, d: 0.04, vol: 0.21 });                                          // Läden klappen zu
  },
  "weckdashaus-tick": K => { K.tone(0, { type: "square", f0: 990, d: 0.05, vol: 0.19, lp: 3000 }); K.tone(0.1, { type: "square", f0: 740, d: 0.05, vol: 0.13, lp: 3000 }); },
  "weckdashaus-takt": (K, v) => {
    const n = v % 32, stufe = v >> 5, t = n >> 3, q = n % 8;
    if (q % 2 === 0) K.tone(0, { type: "triangle", f0: hz(BASS[t] + (q === 4 ? 7 : q === 6 ? 12 : 0)), d: 0.2, vol: 0.17, lp: 500 });                       // Kontrabass, auf Zehenspitzen
    if (q % 2) K.hiss(0, { type: "highpass", f0: 8000, d: 0.025, vol: 0.03 });
    if (stufe > 0) { if (q === 0 || q === 4) K.tone(0, { type: "sine", f0: 120, f1: 45, glide: 0.07, d: 0.13, vol: 0.21 }); if (q === 2 || q === 6) K.hiss(0, { type: "bandpass", f0: 1900, q: 0.9, d: 0.08, vol: 0.11 }); }
    if (stufe > 1 && q % 2) for (const m of AKKORD[t]) K.fm(0, { f: hz(m), ratio: 3, index: 1, vol: 0.09, d: 0.14 });
    if (stufe > 2 && LIED[n]) glocke(K, 0, LIED[n], 0.1, 0.25);
  },
};
