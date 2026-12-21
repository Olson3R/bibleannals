// Where each event's location sits on the story's maps. Positions are approximate, and the
// note says how sure the site is. Places missing here, or without a view, get no pin.

import shapes from './story-maps.json';

export type StoryView = keyof typeof shapes;
export interface StoryPlace { name?: string; view?: StoryView; lat?: number; lon?: number; note: string }

const KNOWN = 'Known site';
const TRADITIONAL = 'Traditional site';
const PROBABLE = 'Probable site';
const AREA = 'Approximate area';
const at = (view: StoryView, lat: number, lon: number, note: string, name?: string): StoryPlace => ({ view, lat, lon, note, name });
const nowhere = (note: string, name?: string): StoryPlace => ({ note, name });

export const STORY_PLACES: Record<string, StoryPlace> = {
  // Egypt to Canaan
  EGYPT: at('sinai', 30.8, 31.9, 'Shown at Goshen, where Israel lived'),
  RED_SEA: at('sinai', 29.95, 32.55, 'Traditional site. The exact place is debated.', 'Red Sea crossing'),
  MARAH: at('sinai', 29.37, 32.95, TRADITIONAL),
  ELIM: at('sinai', 29.2, 33.02, TRADITIONAL),
  WILDERNESS_OF_SIN: at('sinai', 28.9, 33.2, AREA),
  REPHIDIM: at('sinai', 28.72, 33.65, TRADITIONAL),
  MOUNT_SINAI: at('sinai', 28.54, 33.975, 'Traditional site. Also called Horeb.'),
  MOUNT_HOREB: at('sinai', 28.54, 33.975, 'Traditional site. Also called Sinai.'),
  MIDIAN: at('sinai', 28.3, 35.6, AREA),
  KADESH_BARNEA: at('sinai', 30.65, 34.42, PROBABLE),
  MOUNT_HOR: at('sinai', 30.32, 35.41, TRADITIONAL),
  WILDERNESS: at('sinai', 29.8, 34.1, AREA),
  WILDERNESS_OF_SHUR: at('sinai', 30.45, 33.6, 'Approximate area, on the way to Shur (Genesis 16:7)', 'Wilderness near Shur'),
  WILDERNESS_OF_BEERSHEBA: at('sinai', 31.1, 34.8, 'Approximate area (Genesis 21:14)', 'Wilderness of Beersheba'),

  // Judah, Samaria and the Jordan
  JERUSALEM: at('judah', 31.778, 35.235, KNOWN),
  BETHLEHEM: at('judah', 31.705, 35.2, KNOWN),
  HEBRON: at('judah', 31.53, 35.1, KNOWN),
  BEERSHEBA: at('judah', 31.245, 34.84, KNOWN),
  GERAR: at('judah', 31.4, 34.6, AREA),
  GAZA: at('judah', 31.505, 34.46, KNOWN),
  PHILISTINE_TERRITORY: at('judah', 31.72, 34.7, AREA),
  VALLEY_OF_ELAH: at('judah', 31.69, 34.96, KNOWN),
  VALLEY_OF_SOREK: at('judah', 31.77, 34.9, KNOWN),
  ZORAH: at('judah', 31.785, 34.985, KNOWN),
  BETH_SHEMESH: at('judah', 31.745, 34.98, KNOWN),
  APHEK: at('judah', 32.105, 34.93, PROBABLE),
  JOPPA: at('judah', 32.053, 34.75, KNOWN),
  EMMAUS: at('judah', 31.84, 34.99, 'The site is debated'),
  JERICHO: at('judah', 31.87, 35.444, KNOWN),
  GILGAL: at('judah', 31.86, 35.49, 'Approximate place, east of Jericho'),
  JORDAN_RIVER: at('judah', 31.84, 35.545, 'Approximate place, near Jericho'),
  PLAINS_OF_MOAB: at('judah', 31.85, 35.64, AREA),
  MOUNT_NEBO: at('judah', 31.768, 35.725, TRADITIONAL),
  MOAB: at('judah', 31.5, 35.75, AREA),
  PEREA: at('judah', 31.95, 35.75, AREA),
  SODOM_AND_GOMORRAH: at('judah', 31.2, 35.5, 'The site is unknown. This is one suggested area.'),
  AI: at('judah', 31.917, 35.262, 'Approximate place, east of Bethel'),
  BETHEL: at('judah', 31.93, 35.22, PROBABLE),
  RAMAH: at('judah', 31.854, 35.23, PROBABLE),
  MIZPAH: at('judah', 31.885, 35.217, PROBABLE),
  GIBEON: at('judah', 31.847, 35.185, KNOWN),
  GIBEAH: at('judah', 31.823, 35.231, PROBABLE),
  SHILOH: at('judah', 32.055, 35.29, KNOWN),
  SHECHEM: at('judah', 32.213, 35.282, KNOWN),
  SAMARIA: at('judah', 32.276, 35.19, KNOWN),
  DOTHAN: at('judah', 32.413, 35.24, KNOWN),
  PENIEL: at('judah', 32.19, 35.7, PROBABLE),
  MOUNT_MORIAH: at('judah', 31.778, 35.235, 'At Jerusalem (2 Chronicles 3:1)'),
  GETHSEMANE: at('judah', 31.779, 35.24, 'Traditional site, just east of Jerusalem'),
  GOLGOTHA: at('judah', 31.778, 35.23, 'Traditional site, in Jerusalem'),
  MOUNT_OF_OLIVES: at('judah', 31.779, 35.245, 'Known site, just east of Jerusalem'),
  BETHANY: at('judah', 31.771, 35.256, 'Known site, about two miles from Jerusalem'),
  JUDAH: at('judah', 31.62, 35.1, AREA),
  JUDEA: at('judah', 31.62, 35.1, AREA),
  WILDERNESS_OF_JUDAH: at('judah', 31.55, 35.32, AREA, 'Wilderness of Judah'),
  LAND_OF_CANAAN: at('judah', 32, 35.2, 'The land as a whole', 'Canaan'),

  // Galilee and the north
  GALILEE: at('galilee', 32.8, 35.4, AREA),
  CAPERNAUM: at('galilee', 32.881, 35.575, KNOWN),
  SEA_OF_GALILEE: at('galilee', 32.81, 35.6, KNOWN),
  BETHSAIDA: at('galilee', 32.91, 35.63, PROBABLE),
  CANA: at('galilee', 32.822, 35.302, PROBABLE),
  NAIN: at('galilee', 32.63, 35.35, KNOWN),
  GADARA: at('galilee', 32.655, 35.68, KNOWN),
  DECAPOLIS: at('galilee', 32.6, 35.85, AREA),
  TYRE_AND_SIDON: at('galilee', 33.42, 35.27, AREA),
  DAMASCUS_ROAD: at('galilee', 33.4, 36.2, 'Approximate place, near Damascus'),
  CAESAREA: at('galilee', 32.5, 34.892, KNOWN),
  MOUNT_OF_TRANSFIGURATION: at('galilee', 32.687, 35.39, 'The Bible does not name it. Mount Tabor is the traditional site.'),
  MOUNT_TABOR: at('galilee', 32.687, 35.39, KNOWN),
  MOUNT_CARMEL: at('galilee', 32.73, 35.05, KNOWN),
  MOUNT_GILBOA: at('galilee', 32.45, 35.42, KNOWN),
  VALLEY_OF_JEZREEL: at('galilee', 32.55, 35.36, KNOWN),
  OPHRAH: at('galilee', 32.61, 35.29, 'The site is uncertain'),
  ABEL_MEHOLAH: at('galilee', 32.35, 35.55, PROBABLE),
  JABESH_GILEAD: at('galilee', 32.39, 35.62, PROBABLE),
  GILEAD: at('galilee', 32.3, 35.8, AREA),
  ISRAEL: at('galilee', 32.35, 35.25, AREA),

  // Mesopotamia to Egypt
  CANAAN: at('near-east', 32, 35.2, 'The land as a whole'),
  UR_OF_CHALDEES: at('near-east', 30.963, 46.103, PROBABLE),
  HARAN: at('near-east', 36.865, 39.03, KNOWN),
  BABYLON: at('near-east', 32.54, 44.42, KNOWN),
  SUSA: at('near-east', 32.19, 48.25, KNOWN),
  NINEVEH: at('near-east', 36.36, 43.16, KNOWN),
  MOUNT_ARARAT: at('near-east', 39.7, 44.3, 'Approximate area. The Bible says “the mountains of Ararat”.'),

  // The Mediterranean
  ANTIOCH: at('mediterranean', 36.2, 36.16, KNOWN),
  ASIA_MINOR: at('mediterranean', 38.4, 32, AREA),
  GREECE: at('mediterranean', 39, 22.4, AREA),
  EPHESUS: at('mediterranean', 37.94, 27.34, KNOWN),
  ROME: at('mediterranean', 41.9, 12.5, KNOWN),
  MALTA: at('mediterranean', 35.95, 14.4, KNOWN),
  MEDITERRANEAN_SEA: at('mediterranean', 34, 31.5, 'Somewhere on the voyage from Joppa'),
  CONSTANTINOPLE: at('mediterranean', 41.01, 28.98, KNOWN),
  NICAEA: at('mediterranean', 40.43, 29.72, KNOWN),
  HOLY_LAND: at('mediterranean', 31.778, 35.235, 'Shown at Jerusalem'),

  // Europe
  MILAN: at('europe', 45.46, 9.19, KNOWN),
  LYON: at('europe', 45.76, 4.84, KNOWN),
  WITTENBERG: at('europe', 51.87, 12.65, KNOWN),
  WORMS: at('europe', 49.63, 8.36, KNOWN),
  WESTPHALIA: at('europe', 51.96, 7.63, 'Shown at Münster. The peace was also signed at Osnabrück.'),
  GERMANY: at('europe', 50.8, 10.5, AREA),
  AMSTERDAM: at('europe', 52.37, 4.9, KNOWN),
  LAUSANNE: at('europe', 46.52, 6.63, KNOWN),

  // Not on a map
  EARTH: nowhere('No single place'),
  HEAVEN: nowhere('Not on a map'),
  GARDEN_OF_EDEN: nowhere('Nobody knows where it was'),
  FIELD: nowhere('The Bible does not say where', 'A field'),
  UZ: nowhere('Nobody knows where it was. It may have been in Edom or Arabia.', 'Land of Uz'),
  SYNAGOGUE: nowhere('The Bible does not say which one', 'A synagogue'),
  PHARISEE_HOUSE: nowhere('The Bible does not say where', 'A Pharisee’s house'),
  GLOBAL: nowhere('Many countries', 'Worldwide'),
  VARIOUS: nowhere('Many places', 'Several places'),
  ROMAN_EMPIRE: nowhere('Across the empire'),
  EUROPE: nowhere('Across Europe'),
  AMERICA: nowhere('Beyond the maps here', 'American colonies'),
  INDIA: nowhere('Beyond the maps here'),
  CHINA: nowhere('Beyond the maps here'),
  LOS_ANGELES: nowhere('Beyond the maps here'),
  MIDDLE_EAST: nowhere('Many sites'),
};

/** Events whose recorded location is too broad for the map, or is not where the passage puts them. */
export const EVENT_PLACES: Record<string, string> = {
  HAGAR_FLEES: 'WILDERNESS_OF_SHUR',
  HAGAR_ISHMAEL_EXPELLED: 'WILDERNESS_OF_BEERSHEBA',
  TABERNACLE_BUILT: 'MOUNT_SINAI',
  MANNA_PRESERVED: 'WILDERNESS_OF_SIN',
  SAUL_PURSUES_DAVID: 'WILDERNESS_OF_JUDAH',
  TEMPTATION_OF_JESUS: 'WILDERNESS_OF_JUDAH',
  HEALING_NOBLEMAN_SON: 'CANA',
  ...Object.fromEntries(['CONQUEST_OF_CANAAN', 'DEATH_OF_JOSHUA', 'PERIOD_OF_JUDGES_BEGINS', 'OTHNIEL_JUDGES', 'DEBORAH_JUDGES', 'SAMSON_JUDGES', 'DAVID_FLEES_SAUL']
    .map(id => [id, 'LAND_OF_CANAAN'])),
};

/** Israel's traditional route, drawn as the story reaches each stop. */
export const EXODUS_ROUTE = ['EGYPT', 'RED_SEA', 'MARAH', 'ELIM', 'WILDERNESS_OF_SIN', 'REPHIDIM', 'MOUNT_SINAI', 'KADESH_BARNEA', 'MOUNT_HOR', 'PLAINS_OF_MOAB', 'JORDAN_RIVER', 'JERICHO', 'AI'];

export const VIEW_LABELS: Record<StoryView, string> = {
  'sinai': 'Egypt, Sinai and Canaan',
  'judah': 'Judah, Samaria and the Jordan',
  'galilee': 'Galilee and the north',
  'near-east': 'the lands from Egypt to Persia',
  'mediterranean': 'the Mediterranean from Rome to Jerusalem',
  'europe': 'western Europe',
};

export const WATER: Record<StoryView, [name: string, lat: number, lon: number][]> = {
  'sinai': [['Mediterranean Sea', 32.4, 32.4], ['Red Sea', 27.85, 34.5], ['Nile', 28.9, 30.45]],
  'judah': [['Mediterranean', 32.35, 34.65], ['Dead Sea', 31.33, 35.75], ['Jordan', 32.33, 35.72]],
  'galilee': [['Mediterranean', 33.25, 34.65], ['Jordan', 32.18, 35.72]],
  'near-east': [['Mediterranean Sea', 33.9, 32], ['Persian Gulf', 28.9, 48.7], ['Euphrates', 34.7, 39.6], ['Tigris', 34.6, 44.8]],
  'mediterranean': [['Mediterranean Sea', 34.2, 20.5], ['Black Sea', 43, 33.5]],
  'europe': [['Mediterranean', 42, 5.5], ['North Sea', 54, 3]],
};

/** Position on a map in percent of its width and height. */
export function placeOnMap(view: StoryView, lat: number, lon: number): { x: number; y: number } {
  const { west, north, scale, stretch, width, height } = shapes[view];
  return { x: ((lon - west) * scale * 100) / width, y: ((north - lat) * scale * stretch * 100) / height };
}
