// Zwei Töne im Wechsel, wie die wippenden Hände
export default {
  laut: 8.5,
  spiel({ osc }) {
    [0, 0.22, 0.44, 0.66, 0.88].forEach((t, i) => { const f = i % 2 ? 659 : 523; osc("square", f, f, 0.12, 0.09, t); osc("sine", f / 2, f / 4, 0.12, 0.2, t); });
  },
};
