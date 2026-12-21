// The story told on /story: every event once, in reading order, under short headings.
// Many events share a year, so the order is set by hand from the Bible's own account.
// A test checks that no event is missing and that dates never run backwards.

/** Fuller copies of these are in the story, on top of the repeats the quiz already leaves out. */
export const STORY_REPEATS: Record<string, string> = {
  MOSES_HIDDEN_RIVER: 'BIRTH_OF_MOSES',
  MOSES_FLEES_EGYPT: 'MOSES_KILLS_EGYPTIAN',
  TEN_COMMANDMENTS: 'TEN_COMMANDMENTS_SPOKEN',
  ISRAEL_MURMURS_WATER: 'WATER_FROM_ROCK',
  CALLING_DISCIPLES: 'JESUS_CALLS_DISCIPLES',
};

/** Shorter era names, so the time bar stays easy to scan. */
export const ERA_LABELS: Record<string, string> = {
  'creation-pre-flood-era': 'Creation',
  'post-flood-patriarchs': 'Patriarchs',
  'egyptian-bondage': 'Egypt',
  'wilderness-conquest': 'Wilderness and conquest',
  'judges-period': 'Judges',
  'united-kingdom': 'United kingdom',
  'divided-kingdom': 'Divided kingdom',
  'exile-return': 'Exile and return',
  'intertestamental-period': 'Between testaments',
  'new-testament-era': 'New Testament',
  'apostolic-age': 'Apostolic age',
  'early-church-fathers': 'Early church',
  'imperial-christianity': 'Church and empire',
  'medieval-period': 'Middle Ages',
  'great-schism-era': 'After the schism',
  'protestant-reformation': 'Reformation',
  'age-exploration-missions': 'Revival and missions',
  'modern-missions-movement': 'Modern missions',
  'twentieth-century-christianity': '20th century',
  'contemporary-era': 'Today',
};

export interface StoryChapter { title: string; era: string; events: string[] }

const chapter = (era: string, title: string, events: string): StoryChapter => ({ title, era, events: events.trim().split(/\s+/) });

export const STORY_CHAPTERS: StoryChapter[] = [
  // creation-pre-flood-era
  chapter('creation-pre-flood-era', 'Creation and the fall', `
    CREATION_OF_WORLD CREATION_OF_ADAM CREATION_OF_EVE THE_FALL
  `),
  chapter('creation-pre-flood-era', 'Before the flood', `
    CAIN_KILLS_ABEL BIRTH_OF_SETH CAIN_BUILDS_CITY ENOCH_TRANSLATED SONS_OF_GOD_MARRY GOD_GRIEVES
  `),
  chapter('creation-pre-flood-era', 'Noah and the flood', `
    NOAH_BUILDS_ARK NOAH_ANIMALS_ENTER_ARK THE_FLOOD
  `),
  // post-flood-patriarchs
  chapter('post-flood-patriarchs', 'A new start', `
    FLOOD_WATERS_RECEDE NOAH_SENDS_DOVE NOAH_ALTAR RAINBOW_COVENANT NOAH_DRUNK TOWER_OF_BABEL
  `),
  chapter('post-flood-patriarchs', 'Abraham is called', `
    CALL_OF_ABRAHAM ABRAHAM_ENTERS_CANAAN ABRAHAM_EGYPT ABRAHAM_LOT_SEPARATE ABRAHAM_RESCUES_LOT
    MELCHIZEDEK_BLESSES COVENANT_WITH_ABRAHAM HAGAR_FLEES BIRTH_OF_ISHMAEL
  `),
  chapter('post-flood-patriarchs', 'The promise and Sodom', `
    ABRAHAM_NAME_CHANGE THREE_VISITORS ABRAHAM_INTERCEDES ANGELS_VISIT_LOT LOTS_WIFE_SALT
    SODOM_GOMORRAH_DESTROYED ABRAHAM_ABIMELECH
  `),
  chapter('post-flood-patriarchs', 'Isaac, the promised son', `
    BIRTH_OF_ISAAC HAGAR_ISHMAEL_EXPELLED ABRAHAM_COVENANT_ABIMELECH SACRIFICE_OF_ISAAC DEATH_OF_SARAH
    ISAAC_MARRIES_REBEKAH BIRTH_OF_JACOB_ESAU ISAAC_WELLS ESAU_SELLS_BIRTHRIGHT ESAU_MARRIAGES
  `),
  chapter('post-flood-patriarchs', 'Jacob leaves home', `
    JACOB_DECEIVES_ISAAC JACOB_FLEES_ESAU JACOBS_LADDER JACOB_MEETS_RACHEL JACOB_MARRIES_LEAH_RACHEL
    BIRTH_OF_TWELVE_SONS JACOB_SERVES_LABAN
  `),
  chapter('post-flood-patriarchs', 'Jacob returns', `
    RACHEL_STEALS_IDOLS LABAN_PURSUES_JACOB JACOB_WRESTLES_ANGEL JACOB_ESAU_RECONCILE DINAH_DEFILED
    DEATH_OF_RACHEL DEATH_OF_ISAAC
  `),
  chapter('post-flood-patriarchs', 'Joseph is sold', `
    JOSEPH_DREAMS JOSEPH_SOLD_INTO_SLAVERY JUDAH_TAMAR JOSEPH_POTIPHARS_WIFE JOSEPH_IN_PRISON
    JOSEPH_BUTLER_BAKER
  `),
  chapter('post-flood-patriarchs', 'Joseph rules Egypt', `
    JOSEPH_INTERPRETS_DREAMS JOSEPH_BECOMES_RULER JOSEPH_MARRIES_ASENATH SEVEN_YEARS_PLENTY
    BIRTH_OF_MANASSEH BIRTH_OF_EPHRAIM SEVEN_YEARS_FAMINE BROTHERS_FIRST_TRIP BROTHERS_SECOND_TRIP
    JACOB_FAMILY_TO_EGYPT ISRAEL_BLESSES_PHARAOH JACOB_BLESSES_SONS DEATH_OF_JACOB JACOB_BURIED_CANAAN
    DEATH_OF_JOSEPH
  `),
  chapter('post-flood-patriarchs', 'Job', `
    JOB_TRIALS_BEGIN JOB_FRIENDS_ARRIVE GOD_SPEAKS_TO_JOB JOB_RESTORATION
  `),
  // egyptian-bondage
  chapter('egyptian-bondage', 'Slavery in Egypt', `
    ISRAELITES_MULTIPLY ISRAELITES_ENSLAVED HEBREW_MIDWIVES_DISOBEY BIRTH_OF_MOSES MOSES_KILLS_EGYPTIAN
    MOSES_MEETS_ZIPPORAH
  `),
  chapter('egyptian-bondage', 'Moses is sent back', `
    GOD_REMEMBERS_COVENANT BURNING_BUSH MOSES_RETURNS_EGYPT MOSES_AARON_MEET FIRST_MEETING_PHARAOH
    ISRAELITES_MAKE_BRICKS
  `),
  chapter('egyptian-bondage', 'The plagues', `
    TEN_PLAGUES PLAGUE_OF_BLOOD PLAGUE_OF_FROGS PLAGUE_OF_LICE PLAGUE_OF_FLIES PLAGUE_OF_LIVESTOCK
    PLAGUE_OF_BOILS PLAGUE_OF_HAIL PLAGUE_OF_LOCUSTS PLAGUE_OF_DARKNESS TENTH_PLAGUE_ANNOUNCED PASSOVER
    FIRSTBORN_SLAIN
  `),
  // wilderness-conquest
  chapter('wilderness-conquest', 'Out of Egypt', `
    THE_EXODUS ISRAEL_PLUNDERS_EGYPT PHARAOH_PURSUES ISRAEL_FEARS_EGYPTIANS PILLAR_OF_CLOUD RED_SEA_CROSSING
    EGYPTIAN_ARMY_DESTROYED SONG_OF_MOSES
  `),
  chapter('wilderness-conquest', 'On the way to Sinai', `
    BITTER_WATERS_MARAH TWELVE_WELLS_ELIM ISRAEL_MURMURS_FOOD MANNA_FROM_HEAVEN SABBATH_MANNA
    MANNA_PRESERVED WATER_FROM_ROCK AMALEK_ATTACKS JETHRO_VISITS
  `),
  chapter('wilderness-conquest', 'At Mount Sinai', `
    ISRAEL_ARRIVES_SINAI GOD_PROPOSES_COVENANT ISRAEL_PREPARES GOD_DESCENDS_SINAI TEN_COMMANDMENTS_SPOKEN
    CIVIL_LAWS_GIVEN COVENANT_RATIFIED MOSES_FORTY_DAYS TABERNACLE_INSTRUCTIONS GOLDEN_CALF
    MOSES_BREAKS_TABLETS LEVITES_SLAY_IDOLATERS MOSES_INTERCEDES NEW_TABLETS_WRITTEN MOSES_FACE_SHINES
    TABERNACLE_BUILT
  `),
  chapter('wilderness-conquest', 'In the wilderness', `
    FORTY_YEARS_WILDERNESS SPIES_SENT_TO_CANAAN DEATH_OF_AARON BRONZE_SERPENT JOSHUA_BECOMES_LEADER
    DEATH_OF_MOSES
  `),
  chapter('wilderness-conquest', 'Into Canaan', `
    CROSSING_JORDAN FALL_OF_JERICHO SIN_OF_ACHAN BATTLE_OF_AI CONQUEST_OF_CANAAN DEATH_OF_JOSHUA
  `),
  // judges-period
  chapter('judges-period', 'The first judges', `
    PERIOD_OF_JUDGES_BEGINS OTHNIEL_JUDGES RUTH_MARRIES_BOAZ EHUD_ASSASSINATES_EGLON
  `),
  chapter('judges-period', 'Deborah and Gideon', `
    DEBORAH_AND_BARAK DEBORAH_JUDGES GIDEON_CALLS GIDEON_THREE_HUNDRED ABIMELECH_USURPS
  `),
  chapter('judges-period', 'Samuel and the ark', `
    BIRTH_OF_SAMUEL SAMUEL_CALLED_BY_GOD JEPHTHAH_VOW ARK_CAPTURED ARK_RETURNED
  `),
  chapter('judges-period', 'Samson', `
    SAMSON_BIRTH SAMSON_JUDGES SAMSON_STRENGTH SAMSON_DELILAH SAMSON_DEATH
  `),
  // united-kingdom
  chapter('united-kingdom', 'Saul becomes king', `
    ISRAEL_DEMANDS_KING SAUL_ANOINTED_KING SAUL_CONFIRMED_KING SAUL_DEFEATS_AMMONITES SAUL_REJECTED
  `),
  chapter('united-kingdom', 'David and Saul', `
    DAVID_ANOINTED DAVID_KILLS_GOLIATH DAVID_FLEES_SAUL DAVID_JONATHAN_COVENANT SAUL_PURSUES_DAVID
    DEATH_OF_SAUL
  `),
  chapter('united-kingdom', 'David is king', `
    DAVID_KING_OF_JUDAH DAVID_KING_OF_ISRAEL DAVID_CAPTURES_JERUSALEM ARK_BROUGHT_TO_JERUSALEM
    DAVIDIC_COVENANT DAVID_COMMITS_ADULTERY NATHAN_REBUKES_DAVID BIRTH_OF_SOLOMON ABSALOM_REBELLION
  `),
  chapter('united-kingdom', 'Solomon and the temple', `
    SOLOMON_CROWNED DEATH_OF_DAVID SOLOMON_REQUESTS_WISDOM TEMPLE_CONSTRUCTION_BEGINS SOLOMON_BUILDS_TEMPLE
    TEMPLE_DEDICATION QUEEN_OF_SHEBA_VISITS SOLOMON_TURNS_FROM_GOD DEATH_OF_SOLOMON
  `),
  // divided-kingdom
  chapter('divided-kingdom', 'The kingdom divides', `
    KINGDOM_DIVIDES JEROBOAM_GOLDEN_CALVES ASA_REFORMS
  `),
  chapter('divided-kingdom', 'Elijah and Elisha', `
    AHAB_BECOMES_KING JEHOSHAPHAT_REIGN ELIJAH_DROUGHT ELIJAH_CARMEL ELIJAH_STILL_VOICE ELIJAH_CALLS_ELISHA
    ELIJAH_TAKEN_UP ELISHA_DOUBLE_PORTION
  `),
  chapter('divided-kingdom', 'Jonah', `
    JONAH_CALLED_TO_NINEVEH JONAH_AND_THE_WHALE JONAH_PREACHES_NINEVEH
  `),
  chapter('divided-kingdom', 'The kingdoms fall', `
    FALL_OF_SAMARIA HEZEKIAH_REFORMS SENNACHERIB_THREATENS_JERUSALEM JOSIAH_REFORMS DANIEL_IN_BABYLON
    FIERY_FURNACE FALL_OF_JERUSALEM
  `),
  // exile-return
  chapter('exile-return', 'Exile ends', `
    DANIEL_LIONS_DEN CYRUS_DECREE FOUNDATION_LAID TEMPLE_COMPLETED
  `),
  chapter('exile-return', 'Esther', `
    ESTHER_QUEEN ESTHER_SAVES_JEWS
  `),
  chapter('exile-return', 'Ezra and Nehemiah', `
    EZRA_RETURNS NEHEMIAH_REBUILDS_WALLS NEHEMIAH_RETURNS WALLS_COMPLETED MALACHI_LAST_PROPHET
  `),
  // new-testament-era
  chapter('new-testament-era', 'Jesus is born', `
    BIRTH_OF_JOHN_BAPTIST BIRTH_OF_JESUS PRESENTATION_IN_TEMPLE WISE_MEN_VISIT FLIGHT_TO_EGYPT
    JESUS_IN_TEMPLE
  `),
  chapter('new-testament-era', 'Jesus begins to preach', `
    JOHN_BAPTIST_MINISTRY JOHN_BAPTIZES_JESUS TEMPTATION_OF_JESUS JESUS_CALLS_DISCIPLES WATER_TO_WINE
    HEALING_NOBLEMAN_SON SERMON_ON_MOUNT HEALING_LEPER
  `),
  chapter('new-testament-era', 'In Galilee', `
    HEALING_PARALYTIC HEALING_WITHERED_HAND HEALING_CENTURIONS_SERVANT RAISING_WIDOWS_SON CALMING_THE_STORM
    CASTING_OUT_LEGION HEALING_WOMAN_BLEEDING FEEDING_FIVE_THOUSAND WALKING_ON_WATER
    HEALING_SYROPHOENICIAN_DAUGHTER HEALING_DEAF_MUTE HEALING_BLIND_MAN_BETHSAIDA JESUS_TRANSFIGURED
  `),
  chapter('new-testament-era', 'On the way to Jerusalem', `
    HEALING_BLIND_BORN PARABLE_GOOD_SAMARITAN HEALING_DROPSICAL_MAN PARABLE_PRODIGAL_SON RAISING_LAZARUS
    HEALING_TEN_LEPERS HEALING_BLIND_BARTIMAEUS
  `),
  chapter('new-testament-era', 'The cross and the empty tomb', `
    TRIUMPHAL_ENTRY CLEANSING_TEMPLE LAST_SUPPER GETHSEMANE BETRAYAL_AND_ARREST HEALING_SERVANTS_EAR
    CRUCIFIXION RESURRECTION ROAD_TO_EMMAUS GREAT_COMMISSION ASCENSION
  `),
  chapter('new-testament-era', 'The church begins', `
    PENTECOST STEPHEN_MARTYRED SAUL_CONVERSION PETER_VISION CHURCH_AT_ANTIOCH JAMES_MARTYRED
    PETER_IMPRISONED_FREED
  `),
  chapter('new-testament-era', "Paul's journeys", `
    FIRST_MISSIONARY_JOURNEY JERUSALEM_COUNCIL PAUL_SECOND_MISSIONARY_JOURNEY PAUL_THIRD_MISSIONARY_JOURNEY
    PAUL_ARRESTED PAUL_APPEALS_CAESAR PAUL_SHIPWRECKED PAUL_IN_ROME
  `),
  // apostolic-age
  chapter('apostolic-age', 'The last apostles', `
    DEATH_OF_PETER PERSECUTION_UNDER_NERO DEATH_OF_PAUL DESTRUCTION_OF_JERUSALEM DEATH_OF_JOHN
  `),
  // early-church-fathers
  chapter('early-church-fathers', 'Persecution and growth', `
    WRITINGS_OF_CHURCH_FATHERS COUNCIL_OF_JERUSALEM_POST_BIBLICAL PERSECUTION_UNDER_DIOCLETIAN
    EDICT_OF_MILAN
  `),
  // imperial-christianity
  chapter('imperial-christianity', 'Church and empire', `
    COUNCIL_OF_NICAEA FALL_OF_ROME
  `),
  // medieval-period
  chapter('medieval-period', 'East and West', `
    RISE_OF_MONASTICISM GREAT_SCHISM_PREPARATION
  `),
  // great-schism-era
  chapter('great-schism-era', 'After the schism', `
    GREAT_SCHISM CRUSADES SCHOLASTICISM
  `),
  chapter('great-schism-era', 'The Waldensians', `
    PETER_WALDO_CONVERSION FORMATION_POOR_MEN_OF_LYON WALDENSIAN_BIBLE_TRANSLATION
    PAPAL_PROHIBITION_WALDENSIANS WALDENSIAN_EXCOMMUNICATION
  `),
  // protestant-reformation
  chapter('protestant-reformation', 'The Reformation', `
    LUTHERS_95_THESES DIET_OF_WORMS PEACE_OF_WESTPHALIA
  `),
  // age-exploration-missions
  chapter('age-exploration-missions', 'Revival and missions', `
    PIETIST_MOVEMENT MISSIONARY_EXPANSION GREAT_AWAKENING WILLIAM_CAREY_INDIA
  `),
  // modern-missions-movement
  chapter('modern-missions-movement', 'Missions spread', `
    BIBLE_SOCIETIES HUDSON_TAYLOR_CHINA
  `),
  // twentieth-century-christianity
  chapter('twentieth-century-christianity', 'Worldwide movements', `
    PENTECOSTAL_MOVEMENT WORLD_COUNCIL_OF_CHURCHES GLOBAL_EVANGELIZATION
  `),
  // contemporary-era
  chapter('contemporary-era', 'Today', `
    DIGITAL_EVANGELIZATION GLOBAL_CHRISTIANITY BIBLICAL_ARCHAEOLOGY
  `),
];
