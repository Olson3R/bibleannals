// The order of events as the Bible itself gives it, for "put in order" and "which came
// first" questions. The timeline's dates are never used here: many are estimates.
//
// An event belongs in a sequence only if the text places it after the one before, through a
// continuous account or a stated age, year or link ("after these things"). Left out are:
// - events that overlap, or that one contains (the Creation and the making of Adam)
// - events the accounts order differently, or only group by theme (the temple cleansing,
//   most healings, the Sermon on the Mount)
// - events whose place the text leaves open (Judah and Tamar, Esther, the visit of the wise
//   men against the presentation in the temple, Peter's vision against Saul's conversion)
// Hezekiah's reforms are left out as well: whether they came before the fall of Samaria depends
// on how his reign is counted (2 Chronicles 29:3, 2 Kings 18:10 and 18:13).

export const EVENT_SEQUENCES: string[][] = [
  // Adam to Jacob
  [
    'CREATION_OF_ADAM', 'CREATION_OF_EVE', 'THE_FALL', 'CAIN_KILLS_ABEL', 'BIRTH_OF_SETH', 'ENOCH_TRANSLATED',
    'GOD_GRIEVES', 'NOAH_BUILDS_ARK', 'NOAH_ANIMALS_ENTER_ARK', 'FLOOD_WATERS_RECEDE', 'NOAH_SENDS_DOVE', 'NOAH_ALTAR',
    'TOWER_OF_BABEL', 'CALL_OF_ABRAHAM', 'ABRAHAM_ENTERS_CANAAN', 'ABRAHAM_EGYPT', 'ABRAHAM_LOT_SEPARATE',
    'ABRAHAM_RESCUES_LOT', 'MELCHIZEDEK_BLESSES', 'HAGAR_FLEES', 'BIRTH_OF_ISHMAEL', 'ABRAHAM_NAME_CHANGE',
    'THREE_VISITORS', 'ABRAHAM_INTERCEDES', 'ANGELS_VISIT_LOT', 'SODOM_GOMORRAH_DESTROYED', 'BIRTH_OF_ISAAC',
    'HAGAR_ISHMAEL_EXPELLED', 'SACRIFICE_OF_ISAAC', 'DEATH_OF_SARAH', 'ISAAC_MARRIES_REBEKAH', 'BIRTH_OF_JACOB_ESAU',
    'ESAU_SELLS_BIRTHRIGHT', 'JACOB_DECEIVES_ISAAC', 'JACOB_FLEES_ESAU', 'JACOBS_LADDER', 'JACOB_MEETS_RACHEL',
    'JACOB_MARRIES_LEAH_RACHEL', 'RACHEL_STEALS_IDOLS', 'LABAN_PURSUES_JACOB', 'JACOB_WRESTLES_ANGEL',
    'JACOB_ESAU_RECONCILE', 'DINAH_DEFILED', 'DEATH_OF_RACHEL',
  ],
  // Joseph
  [
    'JACOB_ESAU_RECONCILE', 'JOSEPH_DREAMS', 'JOSEPH_SOLD_INTO_SLAVERY', 'JOSEPH_POTIPHARS_WIFE', 'JOSEPH_IN_PRISON',
    'JOSEPH_BUTLER_BAKER', 'JOSEPH_INTERPRETS_DREAMS', 'JOSEPH_MARRIES_ASENATH', 'BIRTH_OF_MANASSEH', 'BIRTH_OF_EPHRAIM',
    'SEVEN_YEARS_FAMINE', 'BROTHERS_FIRST_TRIP', 'BROTHERS_SECOND_TRIP', 'JACOB_FAMILY_TO_EGYPT', 'JACOB_BLESSES_SONS',
    'DEATH_OF_JACOB', 'JACOB_BURIED_CANAAN', 'DEATH_OF_JOSEPH',
  ],
  // The exodus to the judges
  [
    'DEATH_OF_JOSEPH', 'HEBREW_MIDWIVES_DISOBEY', 'BIRTH_OF_MOSES', 'MOSES_HIDDEN_RIVER', 'MOSES_KILLS_EGYPTIAN',
    'MOSES_MEETS_ZIPPORAH', 'BURNING_BUSH', 'MOSES_AARON_MEET', 'FIRST_MEETING_PHARAOH', 'PLAGUE_OF_BLOOD',
    'PLAGUE_OF_FROGS', 'PLAGUE_OF_LICE', 'PLAGUE_OF_FLIES', 'PLAGUE_OF_LIVESTOCK', 'PLAGUE_OF_BOILS', 'PLAGUE_OF_HAIL',
    'PLAGUE_OF_LOCUSTS', 'PLAGUE_OF_DARKNESS', 'PASSOVER', 'RED_SEA_CROSSING', 'SONG_OF_MOSES', 'BITTER_WATERS_MARAH',
    'MANNA_FROM_HEAVEN', 'WATER_FROM_ROCK', 'AMALEK_ATTACKS', 'ISRAEL_ARRIVES_SINAI', 'TEN_COMMANDMENTS_SPOKEN',
    'COVENANT_RATIFIED', 'GOLDEN_CALF', 'MOSES_BREAKS_TABLETS', 'NEW_TABLETS_WRITTEN', 'TABERNACLE_BUILT',
    'SPIES_SENT_TO_CANAAN', 'DEATH_OF_AARON', 'BRONZE_SERPENT', 'DEATH_OF_MOSES', 'CROSSING_JORDAN', 'FALL_OF_JERICHO',
    'BATTLE_OF_AI', 'DEATH_OF_JOSHUA', 'OTHNIEL_JUDGES', 'EHUD_ASSASSINATES_EGLON', 'DEBORAH_AND_BARAK', 'GIDEON_CALLS',
    'GIDEON_THREE_HUNDRED', 'ABIMELECH_USURPS', 'JEPHTHAH_VOW',
  ],
  ['SAMSON_BIRTH', 'SAMSON_STRENGTH', 'SAMSON_DELILAH', 'SAMSON_DEATH'],
  // Samuel to Nehemiah
  [
    'BIRTH_OF_SAMUEL', 'SAMUEL_CALLED_BY_GOD', 'ARK_CAPTURED', 'ARK_RETURNED', 'ISRAEL_DEMANDS_KING', 'SAUL_ANOINTED_KING',
    'SAUL_CONFIRMED_KING', 'SAUL_DEFEATS_AMMONITES', 'SAUL_REJECTED', 'DAVID_ANOINTED', 'DAVID_KILLS_GOLIATH',
    'DAVID_JONATHAN_COVENANT', 'DEATH_OF_SAUL', 'DAVID_KING_OF_JUDAH', 'DAVID_KING_OF_ISRAEL', 'DAVID_CAPTURES_JERUSALEM',
    'ARK_BROUGHT_TO_JERUSALEM', 'DAVIDIC_COVENANT', 'DAVID_COMMITS_ADULTERY', 'NATHAN_REBUKES_DAVID', 'BIRTH_OF_SOLOMON',
    'ABSALOM_REBELLION', 'SOLOMON_CROWNED', 'DEATH_OF_DAVID', 'SOLOMON_REQUESTS_WISDOM', 'TEMPLE_CONSTRUCTION_BEGINS',
    'TEMPLE_DEDICATION', 'QUEEN_OF_SHEBA_VISITS', 'SOLOMON_TURNS_FROM_GOD', 'DEATH_OF_SOLOMON', 'KINGDOM_DIVIDES',
    'JEROBOAM_GOLDEN_CALVES', 'ASA_REFORMS', 'AHAB_BECOMES_KING', 'ELIJAH_DROUGHT', 'ELIJAH_CARMEL', 'ELIJAH_STILL_VOICE',
    'ELIJAH_CALLS_ELISHA', 'ELIJAH_TAKEN_UP', 'FALL_OF_SAMARIA', 'SENNACHERIB_THREATENS_JERUSALEM', 'JOSIAH_REFORMS',
    'DANIEL_IN_BABYLON', 'FALL_OF_JERUSALEM', 'CYRUS_DECREE', 'FOUNDATION_LAID', 'TEMPLE_COMPLETED', 'EZRA_RETURNS',
    'NEHEMIAH_RETURNS', 'WALLS_COMPLETED',
  ],
  ['JOSIAH_REFORMS', 'DANIEL_IN_BABYLON', 'FIERY_FURNACE', 'DANIEL_LIONS_DEN'],
  ['JOB_TRIALS_BEGIN', 'JOB_FRIENDS_ARRIVE', 'GOD_SPEAKS_TO_JOB', 'JOB_RESTORATION'],
  // Jesus' early life, as Luke tells it
  ['BIRTH_OF_JOHN_BAPTIST', 'BIRTH_OF_JESUS', 'PRESENTATION_IN_TEMPLE', 'JESUS_IN_TEMPLE', 'JOHN_BAPTIZES_JESUS', 'TEMPTATION_OF_JESUS'],
  // Matthew and Mark, where they agree on the order, then Acts
  [
    'BIRTH_OF_JESUS', 'WISE_MEN_VISIT', 'FLIGHT_TO_EGYPT', 'JOHN_BAPTIST_MINISTRY', 'JOHN_BAPTIZES_JESUS',
    'TEMPTATION_OF_JESUS', 'CALLING_DISCIPLES', 'CALMING_THE_STORM', 'CASTING_OUT_LEGION', 'HEALING_WOMAN_BLEEDING',
    'FEEDING_FIVE_THOUSAND', 'WALKING_ON_WATER', 'HEALING_SYROPHOENICIAN_DAUGHTER', 'JESUS_TRANSFIGURED',
    'HEALING_BLIND_BARTIMAEUS', 'TRIUMPHAL_ENTRY', 'LAST_SUPPER', 'GETHSEMANE', 'BETRAYAL_AND_ARREST', 'CRUCIFIXION',
    'RESURRECTION', 'ASCENSION', 'PENTECOST', 'STEPHEN_MARTYRED', 'SAUL_CONVERSION', 'JAMES_MARTYRED',
    'PETER_IMPRISONED_FREED', 'FIRST_MISSIONARY_JOURNEY', 'JERUSALEM_COUNCIL', 'PAUL_SECOND_MISSIONARY_JOURNEY',
    'PAUL_THIRD_MISSIONARY_JOURNEY', 'PAUL_ARRESTED', 'PAUL_APPEALS_CAESAR', 'PAUL_SHIPWRECKED', 'PAUL_IN_ROME',
  ],
  // John
  [
    'WATER_TO_WINE', 'HEALING_NOBLEMAN_SON', 'FEEDING_FIVE_THOUSAND', 'WALKING_ON_WATER', 'HEALING_BLIND_BORN',
    'RAISING_LAZARUS', 'TRIUMPHAL_ENTRY', 'LAST_SUPPER', 'BETRAYAL_AND_ARREST', 'CRUCIFIXION', 'RESURRECTION',
  ],
];

/**
 * Wording for events whose usual name gives the order away, and exact passages where the
 * recorded one also covers the events around it.
 */
export const SEQUENCE_DETAILS: Record<string, { name?: string; reference?: string }> = {
  HAGAR_FLEES: { reference: 'GEN.16.6-14' },
  SODOM_GOMORRAH_DESTROYED: { reference: 'GEN.19.24-25' },
  JACOB_DECEIVES_ISAAC: { reference: 'GEN.27.1-40' },
  JACOB_FLEES_ESAU: { reference: 'GEN.27.41-28.5' },
  JOSEPH_POTIPHARS_WIFE: { reference: 'GEN.39.7-19' },
  JOSEPH_IN_PRISON: { reference: 'GEN.39.20-23' },
  JOSEPH_INTERPRETS_DREAMS: { reference: 'GEN.41.1-36' },
  BROTHERS_FIRST_TRIP: { name: 'Joseph Accuses His Brothers of Spying', reference: 'GEN.42.1-38' },
  BROTHERS_SECOND_TRIP: { name: 'Joseph Reveals Himself to His Brothers', reference: 'GEN.45.1-15' },
  DEATH_OF_JACOB: { reference: 'GEN.49.33' },
  BIRTH_OF_MOSES: { reference: 'EXO.2.1-2' },
  MOSES_HIDDEN_RIVER: { reference: 'EXO.2.3-10' },
  FIRST_MEETING_PHARAOH: { name: 'Moses Tells Pharaoh to Let Israel Go', reference: 'EXO.5.1-5' },
  PLAGUE_OF_BLOOD: { name: 'Plague of Blood' },
  PLAGUE_OF_FROGS: { name: 'Plague of Frogs' },
  PLAGUE_OF_LICE: { name: 'Plague of Lice' },
  PLAGUE_OF_FLIES: { name: 'Plague of Flies' },
  PLAGUE_OF_LIVESTOCK: { name: 'Plague on the Cattle' },
  PLAGUE_OF_BOILS: { name: 'Plague of Boils' },
  PLAGUE_OF_HAIL: { name: 'Plague of Hail' },
  PLAGUE_OF_LOCUSTS: { name: 'Plague of Locusts' },
  PLAGUE_OF_DARKNESS: { name: 'Plague of Darkness' },
  PASSOVER: { name: 'Israel Keeps the Passover in Egypt', reference: 'EXO.12.21-28' },
  GOLDEN_CALF: { reference: 'EXO.32.1-6' },
  NEW_TABLETS_WRITTEN: { name: 'Stone Tablets Are Replaced' },
  SPIES_SENT_TO_CANAAN: { reference: 'NUM.13.1-33' },
  BATTLE_OF_AI: { name: 'Israel Captures Ai', reference: 'JOS.8.1-29' },
  OTHNIEL_JUDGES: { name: 'Othniel Delivers Israel' },
  SAMSON_BIRTH: { reference: 'JDG.13.24' },
  SAMSON_STRENGTH: { name: 'Samson Kills a Lion', reference: 'JDG.14.5-6' },
  SAUL_ANOINTED_KING: { name: 'Samuel Anoints Saul', reference: '1SA.10.1' },
  SAUL_CONFIRMED_KING: { name: 'Saul Is Presented to the People as King', reference: '1SA.10.17-27' },
  SAUL_REJECTED: { reference: '1SA.15.10-29' },
  NATHAN_REBUKES_DAVID: { reference: '2SA.12.1-14' },
  TEMPLE_CONSTRUCTION_BEGINS: { name: 'Solomon Begins the Temple' },
  TEMPLE_DEDICATION: { name: 'Solomon Dedicates the Temple' },
  FOUNDATION_LAID: { name: 'Foundation of the Rebuilt Temple Laid' },
  TEMPLE_COMPLETED: { name: 'Rebuilt Temple Finished' },
  JOB_TRIALS_BEGIN: { name: 'Job Loses His Children and Livestock', reference: 'JOB.1.13-22' },
  JOB_FRIENDS_ARRIVE: { reference: 'JOB.2.11-13' },
  JOB_RESTORATION: { reference: 'JOB.42.10-17' },
  JOHN_BAPTIST_MINISTRY: { name: 'John the Baptist Starts Preaching' },
  CALLING_DISCIPLES: { name: 'Jesus Calls Peter and Andrew' },
  RESURRECTION: { reference: 'MAT.28.1-10' },
  FIRST_MISSIONARY_JOURNEY: { name: 'Paul and Barnabas Preach in Cyprus', reference: 'ACT.13.4-12' },
  PAUL_SECOND_MISSIONARY_JOURNEY: { name: 'Paul Is Called to Macedonia', reference: 'ACT.16.9-10' },
  PAUL_THIRD_MISSIONARY_JOURNEY: { name: 'Riot at Ephesus', reference: 'ACT.19.23-41' },
  PAUL_ARRESTED: { reference: 'ACT.21.27-36' },
  PAUL_IN_ROME: { reference: 'ACT.28.16-31' },
};
