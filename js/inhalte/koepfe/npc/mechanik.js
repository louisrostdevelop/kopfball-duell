// Super Copy-Paste: der Ball kopiert sich, drei fliegen aufs Tor, nur einer ist echt
import { dreifach } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { dreifach.start(st, p, b, ziel); },
    flug: (st, b, dt) => dreifach.flug(b, dt),
    ende(st, b) { dreifach.ende(b); },
  },
};
