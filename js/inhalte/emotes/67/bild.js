// 6-7: der Kopf wippt im Takt hin und her
export default (_c, p, r, k, e) => { const w = Math.sin(k * 9); return { rot: w * 0.22 * e, dx: w * 7 * e, dy: -Math.abs(Math.cos(k * 9)) * 6 * e }; };
