// ERZEUGT von tools/inhalte.mjs. Nicht von Hand ändern: npm run inhalte
import arenen_fabrik from "../arenen/fabrik/ton.js";
import arenen_kinderzimmer from "../arenen/kinderzimmer/ton.js";
import arenen_schiff from "../arenen/schiff/ton.js";
import arenen_schloss from "../arenen/schloss/ton.js";
import arenen_station from "../arenen/station/ton.js";
import arenen_winterdorf from "../arenen/winterdorf/ton.js";
import arenen_wolkenreich from "../arenen/wolkenreich/ton.js";
import arenen_zauberlabor from "../arenen/zauberlabor/ton.js";
import koepfe_biene from "../koepfe/biene/ton.js";
import koepfe_detektivin from "../koepfe/detektivin/ton.js";
import koepfe_drache from "../koepfe/drache/ton.js";
import koepfe_opa from "../koepfe/opa/ton.js";
import koepfe_schneemann from "../koepfe/schneemann/ton.js";
import koepfe_vampir from "../koepfe/vampir/ton.js";
import tore_67 from "../tore/67/ton.js";
import tore_crash from "../tore/crash/ton.js";
import tore_peak from "../tore/peak/ton.js";
import tore_brainrot from "../tore/brainrot/ton.js";
import tore_dank from "../tore/dank/ton.js";
import tore_ko from "../tore/ko/ton.js";
import tore_aura from "../tore/aura/ton.js";
import tore_glitch from "../tore/glitch/ton.js";
import tore_ente from "../tore/ente/ton.js";
import tore_katze from "../tore/katze/ton.js";
import tore_netz from "../tore/netz/ton.js";
import tore_achterbahn from "../tore/achterbahn/ton.js";
import tore_welle from "../tore/welle/ton.js";
import tore_drache from "../tore/drache/ton.js";
import tore_choreo from "../tore/choreo/ton.js";
import tore_tresor from "../tore/tresor/ton.js";
import tore_denkmal from "../tore/denkmal/ton.js";
import tore_ufo from "../tore/ufo/ton.js";
import tore_biene_meister from "../tore/biene-meister/ton.js";
import tore_detektivin_meister from "../tore/detektivin-meister/ton.js";
import tore_dino from "../tore/dino/ton.js";
import tore_domino from "../tore/domino/ton.js";
import tore_drache_meister from "../tore/drache-meister/ton.js";
import tore_einkaufswagen from "../tore/einkaufswagen/ton.js";
import tore_eisberg from "../tore/eisberg/ton.js";
import tore_feuerwerk from "../tore/feuerwerk/ton.js";
import tore_hamster from "../tore/hamster/ton.js";
import tore_hungertor from "../tore/hungertor/ton.js";
import tore_kanone from "../tore/kanone/ton.js";
import tore_klo from "../tore/klo/ton.js";
import tore_krake from "../tore/krake/ton.js";
import tore_kuh from "../tore/kuh/ton.js";
import tore_maschine from "../tore/maschine/ton.js";
import tore_maulwurf from "../tore/maulwurf/ton.js";
import tore_meteor from "../tore/meteor/ton.js";
import tore_oma from "../tore/oma/ton.js";
import tore_opa_meister from "../tore/opa-meister/ton.js";
import tore_phoenix from "../tore/phoenix/ton.js";
import tore_pinguine from "../tore/pinguine/ton.js";
import tore_popcorn from "../tore/popcorn/ton.js";
import tore_rakete from "../tore/rakete/ton.js";
import tore_schneemann_meister from "../tore/schneemann-meister/ton.js";
import tore_tauben from "../tore/tauben/ton.js";
import tore_tornado from "../tore/tornado/ton.js";
import tore_torte from "../tore/torte/ton.js";
import tore_vampir_meister from "../tore/vampir-meister/ton.js";
import tore_vulkan from "../tore/vulkan/ton.js";
import tore_waschmaschine from "../tore/waschmaschine/ton.js";
import emotes_blase from "../emotes/blase/ton.js";
import emotes_gitarre from "../emotes/gitarre/ton.js";
import emotes_highfive from "../emotes/highfive/ton.js";
import emotes_idee from "../emotes/idee/ton.js";
import emotes_kiste from "../emotes/kiste/ton.js";
import emotes_lupe from "../emotes/lupe/ton.js";
import emotes_pokal from "../emotes/pokal/ton.js";
import emotes_popcorn from "../emotes/popcorn/ton.js";
import emotes_schlaf from "../emotes/schlaf/ton.js";
import emotes_tanz from "../emotes/tanz/ton.js";
import emotes_trampolin from "../emotes/trampolin/ton.js";
import emotes_vorhang from "../emotes/vorhang/ton.js";
import modi_brauserausch from "../modi/brauserausch/ton.js";
import modi_gewitterschaf from "../modi/gewitterschaf/ton.js";
import modi_hatschi from "../modi/hatschi/ton.js";
import modi_hof from "../modi/hof/ton.js";
import modi_kerzenknall from "../modi/kerzenknall/ton.js";
import modi_kopfueber from "../modi/kopfueber/ton.js";
import modi_ringelschlange from "../modi/ringelschlange/ton.js";
import modi_schnarchriese from "../modi/schnarchriese/ton.js";
import modi_schrottkran from "../modi/schrottkran/ton.js";
import modi_teppich from "../modi/teppich/ton.js";
import modi_tresorknacker from "../modi/tresorknacker/ton.js";
import modi_weckdashaus from "../modi/weckdashaus/ton.js";
import toene_stadion from "../toene/stadion/ton.js";
import toene_fabrik from "../toene/fabrik/ton.js";
import toene_kinderzimmer from "../toene/kinderzimmer/ton.js";
import toene_nachtstrasse from "../toene/nachtstrasse/ton.js";
import toene_schiff from "../toene/schiff/ton.js";
import toene_schloss from "../toene/schloss/ton.js";
import toene_station from "../toene/station/ton.js";
import toene_winterdorf from "../toene/winterdorf/ton.js";
import toene_wolkenreich from "../toene/wolkenreich/ton.js";
import toene_zauberlabor from "../toene/zauberlabor/ton.js";
/** Klang je Art und id, nur für js/adapters/audio */
export const TOENE = {
  arenen: {
    "fabrik": arenen_fabrik,
    "kinderzimmer": arenen_kinderzimmer,
    "schiff": arenen_schiff,
    "schloss": arenen_schloss,
    "station": arenen_station,
    "winterdorf": arenen_winterdorf,
    "wolkenreich": arenen_wolkenreich,
    "zauberlabor": arenen_zauberlabor,
  },
  koepfe: {
    "biene": koepfe_biene,
    "detektivin": koepfe_detektivin,
    "drache": koepfe_drache,
    "opa": koepfe_opa,
    "schneemann": koepfe_schneemann,
    "vampir": koepfe_vampir,
  },
  tore: {
    "67": tore_67,
    "crash": tore_crash,
    "peak": tore_peak,
    "brainrot": tore_brainrot,
    "dank": tore_dank,
    "ko": tore_ko,
    "aura": tore_aura,
    "glitch": tore_glitch,
    "ente": tore_ente,
    "katze": tore_katze,
    "netz": tore_netz,
    "achterbahn": tore_achterbahn,
    "welle": tore_welle,
    "drache": tore_drache,
    "choreo": tore_choreo,
    "tresor": tore_tresor,
    "denkmal": tore_denkmal,
    "ufo": tore_ufo,
    "biene-meister": tore_biene_meister,
    "detektivin-meister": tore_detektivin_meister,
    "dino": tore_dino,
    "domino": tore_domino,
    "drache-meister": tore_drache_meister,
    "einkaufswagen": tore_einkaufswagen,
    "eisberg": tore_eisberg,
    "feuerwerk": tore_feuerwerk,
    "hamster": tore_hamster,
    "hungertor": tore_hungertor,
    "kanone": tore_kanone,
    "klo": tore_klo,
    "krake": tore_krake,
    "kuh": tore_kuh,
    "maschine": tore_maschine,
    "maulwurf": tore_maulwurf,
    "meteor": tore_meteor,
    "oma": tore_oma,
    "opa-meister": tore_opa_meister,
    "phoenix": tore_phoenix,
    "pinguine": tore_pinguine,
    "popcorn": tore_popcorn,
    "rakete": tore_rakete,
    "schneemann-meister": tore_schneemann_meister,
    "tauben": tore_tauben,
    "tornado": tore_tornado,
    "torte": tore_torte,
    "vampir-meister": tore_vampir_meister,
    "vulkan": tore_vulkan,
    "waschmaschine": tore_waschmaschine,
  },
  schuhe: {
  },
  baelle: {
  },
  rahmen: {
  },
  emotes: {
    "blase": emotes_blase,
    "gitarre": emotes_gitarre,
    "highfive": emotes_highfive,
    "idee": emotes_idee,
    "kiste": emotes_kiste,
    "lupe": emotes_lupe,
    "pokal": emotes_pokal,
    "popcorn": emotes_popcorn,
    "schlaf": emotes_schlaf,
    "tanz": emotes_tanz,
    "trampolin": emotes_trampolin,
    "vorhang": emotes_vorhang,
  },
  emojis: {
  },
  modi: {
    "brauserausch": modi_brauserausch,
    "gewitterschaf": modi_gewitterschaf,
    "hatschi": modi_hatschi,
    "hof": modi_hof,
    "kerzenknall": modi_kerzenknall,
    "kopfueber": modi_kopfueber,
    "ringelschlange": modi_ringelschlange,
    "schnarchriese": modi_schnarchriese,
    "schrottkran": modi_schrottkran,
    "teppich": modi_teppich,
    "tresorknacker": modi_tresorknacker,
    "weckdashaus": modi_weckdashaus,
  },
  toene: {
    "stadion": toene_stadion,
    "fabrik": toene_fabrik,
    "kinderzimmer": toene_kinderzimmer,
    "nachtstrasse": toene_nachtstrasse,
    "schiff": toene_schiff,
    "schloss": toene_schloss,
    "station": toene_station,
    "winterdorf": toene_winterdorf,
    "wolkenreich": toene_wolkenreich,
    "zauberlabor": toene_zauberlabor,
  },
};
