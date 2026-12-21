// Hand-maintained rules that keep generated quiz questions fair. The timeline data
// was not written with quizzes in mind, so a few entries need special handling.

/** Second copies of an event already in the data; asking both would repeat a question. */
export const DUPLICATE_EVENTS = new Set([
  'ARK_TO_JERUSALEM', 'ARREST_OF_JESUS', 'BABEL_LANGUAGES_CONFUSED', 'BAPTISM_OF_JESUS',
  'CALLING_FISHERMEN', 'CIRCUMCISION_COVENANT', 'CLEANSING_TEN_LEPERS', 'DANIEL_TRAINING',
  'DAVID_BATHSHEBA', 'DAVID_GOLIATH', 'DAVID_KING_ALL_ISRAEL', 'ELIJAH_CHALLENGES_PROPHETS',
  'ELIJAH_TRANSLATED', 'GETHSEMANE_PRAYER', 'JERUSALEM_FALLS', 'JESUS_BOY_TEMPLE',
  'JESUS_PRESENTATION', 'JOSEPH_SECOND_IN_COMMAND', 'JOSHUA_COMMISSIONED', 'MOSES_COMMISSIONED',
  'NATHAN_CONFRONTS_DAVID', 'NEW_PHARAOH_OPPRESSION', 'PAUL_CONVERSION', 'PETERS_VISION_CORNELIUS',
  'PURIM_DELIVERANCE', 'QUAILS_PROVIDED', 'SENNACHERIB_INVASION', 'SOLOMONS_APOSTASY',
  'SOLOMONS_WISDOM', 'TEMPLE_FOUNDATION', 'TRANSFIGURATION',
]);

/** Dates that disagree with the rest of the timeline, or that are widely disputed. */
export const UNRELIABLE_DATES = new Set([
  'COVENANT_WITH_ABRAHAM', 'THE_EXODUS',
  'JOB_TRIALS_BEGIN', 'JOB_FRIENDS_ARRIVE', 'GOD_SPEAKS_TO_JOB', 'JOB_RESTORATION',
]);

/** Locations the text itself does not give, or gives differently. */
export const UNRELIABLE_PLACES = new Set([
  'BIRTH_OF_TWELVE_SONS', 'CREATION_OF_ADAM', 'CYRUS_DECREE', 'FALL_OF_ROME', 'HEALING_NOBLEMAN_SON',
  'MALACHI_LAST_PROPHET', 'SAUL_REJECTED', 'TEMPLE_CONSTRUCTION_BEGINS', 'WALDENSIAN_EXCOMMUNICATION',
]);

/** Participants who appear outside their own lifetime, which would skew "same era" choices. */
export const CAMEO_APPEARANCES: Record<string, string[]> = {
  JESUS_TRANSFIGURED: ['MOSES', 'ELIJAH'],
  LEVITES_SLAY_IDOLATERS: ['LEVI'],
};

/** Marriages that need explaining: Tamar was Judah's daughter-in-law, and two were remarried widows. */
export const UNRELIABLE_SPOUSES = new Set(['JUDAH', 'TAMAR', 'BATHSHEBA', 'ABIGAIL']);

/** This part of Luke's genealogy is stored back to front (Heli is Matthat's son, not father). */
export const UNRELIABLE_PARENTS = new Set([
  'MATTHAT', 'LEVI_LUKE_GENEALOGY', 'MELCHI', 'JANNA', 'JOSEPH_LUKE_GENEALOGY',
]);

/** Share a name with another biblical figure who has no record here, so "the father of" is ambiguous. */
export const AMBIGUOUS_NAMES = new Set([
  'ABINADAB_SON_OF_SAUL', 'AHAZIAH_KING_OF_JUDAH', 'AZARIAH', 'ELIAKIM', 'ENOCH', 'JEHORAM_KING_OF_JUDAH',
  'JOASH_KING_OF_JUDAH', 'LAMECH_FATHER_OF_NOAH', 'PHINEHAS_SON_OF_ELI',
]);

/** People whose era in the data is wrong, disputed, or runs into the next one, including anyone still living. */
export const UNCERTAIN_ERAS = new Set([
  'NIMROD', 'JOB', 'ELEAZAR', 'SHADRACH', 'MESHACH', 'ABEDNEGO', 'ZACHARIAS', 'ELISABETH',
  'JOHN_THE_APOSTLE', 'TIMOTHY', 'TITUS', 'NICKY_CRUZ',
]);

/** Regions that contain many other places, so "where?" would have several right answers. */
export const BROAD_REGIONS = new Set(['EARTH', 'FIELD', 'CANAAN', 'WILDERNESS', 'JUDAH', 'GALILEE']);

/** Places that overlap or share a tradition are never offered against each other. */
export const OVERLAPPING_PLACES = [
  ['MOUNT_SINAI', 'MOUNT_HOREB', 'MIDIAN', 'REPHIDIM', 'WILDERNESS_OF_SIN'],
  ['JERUSALEM', 'GETHSEMANE', 'GOLGOTHA', 'MOUNT_OF_OLIVES', 'BETHANY', 'MOUNT_MORIAH'],
  ['EGYPT', 'GOSHEN'],
  ['CAPERNAUM', 'SEA_OF_GALILEE', 'BETHSAIDA'],
  ['HARAN', 'PADANARAM', 'UR_OF_CHALDEES'],
  ['MOUNT_NEBO', 'PLAINS_OF_MOAB', 'JORDAN_RIVER', 'JERICHO'],
  ['BETHEL', 'AI'],
  ['GREECE', 'ASIA_MINOR'],
];

/** Books that tell the same story are never offered against each other. */
export const PARALLEL_BOOKS = [
  ['MAT', 'MRK', 'LUK', 'JHN'],
  ['EXO', 'LEV', 'NUM', 'DEU'],
  ['1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'ISA', 'JER'],
  ['EZR', 'NEH', 'HAG', 'ZEC', '2CH'],
  ['JOS', 'JDG'],
  ['EPH', 'COL'],
  ['1TI', '2TI', 'TIT'],
  ['1TH', '2TH'],
  ['1CO', '2CO'],
  ['1PE', '2PE', 'JUD'],
];

/** Books of a similar kind make the most plausible wrong answers. New Testament groups come last. */
export const BOOK_GROUPS = [
  ['GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'EST'],
  ['JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'LAM'],
  ['ISA', 'JER', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'ZEC', 'MAL'],
  ['MAT', 'MRK', 'LUK', 'JHN', 'ACT'],
  ['ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'HEB', 'JAS', '1PE', '2PE', '1JN', 'JUD', 'REV'],
];

export const PLACE_ALIASES: Record<string, string[]> = {
  MOUNT_SINAI: ['Horeb'],
  MOUNT_HOREB: ['Mount Sinai', 'Sinai'],
  BABYLON: ['Babel', 'Shinar'],
  GOLGOTHA: ['Calvary'],
  SEA_OF_GALILEE: ['Galilee', 'Lake of Galilee', 'Sea of Tiberias'],
  DAMASCUS_ROAD: ['Damascus', 'Road to Damascus'],
};

/** Spellings from modern translations that differ too much from the KJV for typo matching. */
export const PERSON_ALIASES: Record<string, string[]> = {
  ENOS: ['Enosh'],
  CAINAN: ['Kenan'],
  JAPHETH: ['Japhet'],
  SALAH: ['Shelah'],
  PHAREZ: ['Perez'],
  ZARAH: ['Zerah'],
  ABIJAM: ['Abijah'],
  ZACHARIAS: ['Zechariah', 'Zachariah'],
  ELISABETH: ['Elizabeth'],
  PHUT: ['Put'],
  MIZRAIM: ['Egypt'],
  JONAS: ['Jonah'],
  ISHBOSHETH: ['Ish-bosheth'],
};
