// Zeitgeber im Hintergrund (app/ticker.js): meldet sich nach ms mit derselben Nummer. ms null: absagen
const running = new Map();
self.onmessage = ({ data: [id, ms] }) => {
  clearTimeout(running.get(id)); running.delete(id);
  if (ms !== null) running.set(id, setTimeout(() => { running.delete(id); self.postMessage(id); }, ms));
};
