// Places the map questions can ask about. Positions are approximate, and some biblical
// sites are traditional identifications, so places nobody can locate (Eden, Rephidim,
// Mount Hor and others) are left out.

import type { MapViewId } from './map-projection';

export interface QuizPlace {
  name: string;
  lat: number;
  lon: number;
  views: MapViewId[];
  /** Record in regions.yaml, which supplies the description, reference and page link. */
  regionId?: string;
  /** The three below are for places without a region record, or whose region has no dated events. */
  fact?: string;
  reference?: string;
  eras?: string[];
  accept?: string[];
}

/** The biblical eras in order, for the periods below. */
const ERAS = [
  'creation-pre-flood-era', 'post-flood-patriarchs', 'egyptian-bondage', 'wilderness-conquest', 'judges-period',
  'united-kingdom', 'divided-kingdom', 'exile-return', 'intertestamental-period', 'new-testament-era', 'apostolic-age',
];
const FLOOD = 0, PATRIARCHS = 1, EGYPT = 2, JOSHUA = 3, JUDGES = 4, UNITED = 5, DIVIDED = 6, EXILE = 7, BETWEEN = 8, GOSPELS = 9, CHURCH = 10;

/**
 * The first and last eras in which the Bible knows each place, then the era its map question
 * is about. Used to show only nearby places from the same time.
 */
const PLACE_PERIODS: Record<string, [first: number, last: number, about: number]> = {
  'Jerusalem': [PATRIARCHS, CHURCH, UNITED],
  'Bethlehem': [PATRIARCHS, GOSPELS, JUDGES],
  'Hebron': [PATRIARCHS, EXILE, PATRIARCHS],
  'Beersheba': [PATRIARCHS, EXILE, PATRIARCHS],
  'Jericho': [JOSHUA, GOSPELS, JOSHUA],
  'Bethel': [PATRIARCHS, EXILE, PATRIARCHS],
  'Shechem': [PATRIARCHS, DIVIDED, PATRIARCHS],
  'Shiloh': [JOSHUA, DIVIDED, JUDGES],
  'Samaria': [DIVIDED, CHURCH, DIVIDED],
  'Dothan': [PATRIARCHS, DIVIDED, PATRIARCHS],
  'Nazareth': [GOSPELS, GOSPELS, GOSPELS],
  'Capernaum': [GOSPELS, GOSPELS, GOSPELS],
  'Sea of Galilee': [JOSHUA, CHURCH, GOSPELS],
  'Mount Carmel': [JOSHUA, DIVIDED, DIVIDED],
  'Mount Gilboa': [JUDGES, UNITED, UNITED],
  'Jabesh-gilead': [JUDGES, UNITED, UNITED],
  'Mount Nebo': [JOSHUA, JOSHUA, JOSHUA],
  'Kadesh-barnea': [PATRIARCHS, JOSHUA, JOSHUA],
  'Joppa': [JOSHUA, CHURCH, GOSPELS],
  'Dead Sea': [PATRIARCHS, CHURCH, PATRIARCHS],
  'Gaza': [PATRIARCHS, CHURCH, JUDGES],
  'Ashkelon': [JOSHUA, EXILE, JUDGES],
  'Ashdod': [JOSHUA, GOSPELS, JUDGES],
  'Gath': [JOSHUA, DIVIDED, UNITED],
  'Lachish': [JOSHUA, EXILE, DIVIDED],
  'En-gedi': [JOSHUA, DIVIDED, UNITED],
  'Megiddo': [JOSHUA, DIVIDED, DIVIDED],
  'Mount Tabor': [JOSHUA, DIVIDED, JUDGES],
  'Hazor': [JOSHUA, DIVIDED, JOSHUA],
  'Dan': [JUDGES, DIVIDED, DIVIDED],
  'Mount Hermon': [JOSHUA, DIVIDED, JOSHUA],
  'Tyre': [JOSHUA, CHURCH, UNITED],
  'Sidon': [PATRIARCHS, CHURCH, GOSPELS],
  'Caesarea': [GOSPELS, CHURCH, GOSPELS],
  'Damascus': [PATRIARCHS, CHURCH, GOSPELS],
  'Rome': [GOSPELS, CHURCH, GOSPELS],
  'Malta': [GOSPELS, CHURCH, GOSPELS],
  'Greece': [DIVIDED, CHURCH, GOSPELS],
  'Asia Minor': [GOSPELS, CHURCH, GOSPELS],
  'Egypt': [PATRIARCHS, CHURCH, EGYPT],
  'Land of Goshen': [PATRIARCHS, JOSHUA, EGYPT],
  'Mount Sinai': [EGYPT, DIVIDED, JOSHUA],
  'Midian': [PATRIARCHS, JUDGES, EGYPT],
  'Haran': [PATRIARCHS, EXILE, PATRIARCHS],
  'Babylon': [PATRIARCHS, BETWEEN, PATRIARCHS],
  'Ur of the Chaldees': [PATRIARCHS, PATRIARCHS, PATRIARCHS],
  'Susa': [EXILE, BETWEEN, EXILE],
  'Mountains of Ararat': [FLOOD, EXILE, PATRIARCHS],
  'Nineveh': [PATRIARCHS, DIVIDED, DIVIDED],
  'Ecbatana': [EXILE, BETWEEN, EXILE],
  'Patmos': [GOSPELS, CHURCH, CHURCH],
  'Smyrna': [GOSPELS, CHURCH, CHURCH],
  'Pergamos': [GOSPELS, CHURCH, CHURCH],
  'Laodicea': [GOSPELS, CHURCH, CHURCH],
};
/** The remaining cities all come from the travels in Acts. */
const periodOf = (name: string) => PLACE_PERIODS[name] ?? [GOSPELS, CHURCH, GOSPELS];

/** The era a place's map question is about, and the other places on that map known at the time. */
export function getPlacesNearby({ name }: QuizPlace, view: MapViewId): { era: string; nearby: string[] } {
  const about = periodOf(name)[2];
  return {
    era: ERAS[about],
    nearby: QUIZ_PLACES
      .filter(other => other.name !== name && other.views.includes(view))
      .filter(other => periodOf(other.name)[0] <= about && about <= periodOf(other.name)[1])
      .map(other => other.name),
  };
}

const HOLY_LAND: MapViewId[] = ['holy-land'];
const AEGEAN: MapViewId[] = ['aegean'];
const NEAR_EAST: MapViewId[] = ['near-east'];
const CONQUEST = ['wilderness-conquest', 'judges-period'];
const KINGDOMS = ['united-kingdom', 'divided-kingdom'];
const APOSTLES = ['new-testament-era', 'apostolic-age'];

export const QUIZ_PLACES: QuizPlace[] = [
  // The Holy Land
  { name: 'Jerusalem', regionId: 'JERUSALEM', lat: 31.778, lon: 35.235, views: ['holy-land', 'near-east'] },
  { name: 'Bethlehem', regionId: 'BETHLEHEM', lat: 31.705, lon: 35.2, views: HOLY_LAND },
  { name: 'Hebron', regionId: 'HEBRON', lat: 31.53, lon: 35.1, views: HOLY_LAND },
  { name: 'Beersheba', regionId: 'BEERSHEBA', lat: 31.245, lon: 34.84, views: HOLY_LAND },
  { name: 'Jericho', regionId: 'JERICHO', lat: 31.87, lon: 35.444, views: HOLY_LAND },
  { name: 'Bethel', regionId: 'BETHEL', lat: 31.93, lon: 35.22, views: HOLY_LAND },
  { name: 'Shechem', regionId: 'SHECHEM', lat: 32.213, lon: 35.282, views: HOLY_LAND },
  { name: 'Shiloh', regionId: 'SHILOH', lat: 32.055, lon: 35.29, views: HOLY_LAND },
  { name: 'Samaria', regionId: 'SAMARIA', lat: 32.276, lon: 35.19, views: HOLY_LAND },
  { name: 'Dothan', regionId: 'DOTHAN', lat: 32.413, lon: 35.24, views: HOLY_LAND },
  { name: 'Nazareth', regionId: 'NAZARETH', lat: 32.7, lon: 35.303, views: HOLY_LAND, eras: ['new-testament-era'] },
  { name: 'Capernaum', regionId: 'CAPERNAUM', lat: 32.881, lon: 35.575, views: HOLY_LAND },
  { name: 'Sea of Galilee', regionId: 'SEA_OF_GALILEE', lat: 32.8, lon: 35.59, views: HOLY_LAND },
  { name: 'Mount Carmel', regionId: 'MOUNT_CARMEL', lat: 32.73, lon: 35.05, views: HOLY_LAND },
  { name: 'Mount Gilboa', regionId: 'MOUNT_GILBOA', lat: 32.45, lon: 35.42, views: HOLY_LAND },
  { name: 'Jabesh-gilead', regionId: 'JABESH_GILEAD', lat: 32.39, lon: 35.62, views: HOLY_LAND },
  { name: 'Mount Nebo', regionId: 'MOUNT_NEBO', lat: 31.768, lon: 35.725, views: HOLY_LAND },
  { name: 'Kadesh-barnea', regionId: 'KADESH_BARNEA', lat: 30.65, lon: 34.42, views: HOLY_LAND },
  { name: 'Joppa', regionId: 'JOPPA', lat: 32.053, lon: 34.75, views: HOLY_LAND },
  { name: 'Dead Sea', lat: 31.52, lon: 35.49, views: HOLY_LAND, accept: ['Salt Sea'], reference: 'GEN.14.3.KJV',
    fact: 'The Bible calls it the salt sea. The Jordan flows into it', eras: ['post-flood-patriarchs', ...CONQUEST] },
  { name: 'Gaza', lat: 31.505, lon: 34.46, views: HOLY_LAND, reference: 'JDG.16.21.KJV',
    fact: 'The Philistine city where Samson was imprisoned', eras: ['judges-period'] },
  { name: 'Ashkelon', lat: 31.665, lon: 34.55, views: HOLY_LAND, accept: ['Askelon'], reference: 'JDG.14.19.KJV',
    fact: 'A Philistine city on the coast, visited by Samson', eras: ['judges-period'] },
  { name: 'Ashdod', lat: 31.755, lon: 34.66, views: HOLY_LAND, reference: '1SA.5.1.KJV',
    fact: 'The Philistines brought the captured ark here, to the house of Dagon', eras: ['judges-period', 'united-kingdom'] },
  { name: 'Gath', lat: 31.7, lon: 34.85, views: HOLY_LAND, reference: '1SA.17.4.KJV',
    fact: 'The Philistine city Goliath came from', eras: ['united-kingdom'] },
  { name: 'Lachish', lat: 31.565, lon: 34.849, views: HOLY_LAND, reference: '2KI.18.14.KJV',
    fact: 'Sennacherib was here when Hezekiah sent him tribute', eras: ['divided-kingdom'] },
  { name: 'En-gedi', lat: 31.461, lon: 35.392, views: HOLY_LAND, reference: '1SA.24.1.KJV',
    fact: 'David hid from Saul in this wilderness beside the Dead Sea', eras: ['united-kingdom'] },
  { name: 'Megiddo', lat: 32.585, lon: 35.184, views: HOLY_LAND, reference: '2KI.23.29.KJV',
    fact: 'King Josiah was killed here by Pharaoh-nechoh', eras: ['divided-kingdom'] },
  { name: 'Mount Tabor', lat: 32.687, lon: 35.39, views: HOLY_LAND, reference: 'JDG.4.14.KJV',
    fact: 'Barak came down from it to defeat Sisera', eras: ['judges-period'] },
  { name: 'Hazor', lat: 33.017, lon: 35.568, views: HOLY_LAND, reference: 'JOS.11.10.KJV',
    fact: 'Joshua captured and burned this chief city of the north', eras: CONQUEST },
  { name: 'Dan', lat: 33.249, lon: 35.652, views: HOLY_LAND, reference: '1KI.12.29.KJV',
    fact: 'Jeroboam set up one of his golden calves here, in the far north', eras: ['divided-kingdom'] },
  { name: 'Mount Hermon', lat: 33.416, lon: 35.857, views: HOLY_LAND, reference: 'DEU.3.8.KJV',
    fact: 'It marked the northern end of the land Israel took east of the Jordan', eras: CONQUEST },
  { name: 'Tyre', lat: 33.27, lon: 35.2, views: HOLY_LAND, reference: '1KI.5.1.KJV',
    fact: 'Hiram, its king, supplied cedar for Solomon’s temple', eras: KINGDOMS },
  { name: 'Sidon', lat: 33.56, lon: 35.37, views: HOLY_LAND, accept: ['Zidon'], reference: 'ACT.27.3.KJV',
    fact: 'Paul’s ship stopped here on the way to Rome', eras: APOSTLES },
  { name: 'Caesarea', lat: 32.5, lon: 34.892, views: HOLY_LAND, reference: 'ACT.10.1.KJV',
    fact: 'The Roman port where Cornelius the centurion lived', eras: APOSTLES },
  { name: 'Damascus', lat: 33.51, lon: 36.3, views: ['holy-land', 'near-east'], reference: 'ACT.9.2.KJV',
    fact: 'Saul was travelling to it when he met Jesus', eras: APOSTLES },

  // The Aegean and Asia Minor
  { name: 'Antioch', regionId: 'ANTIOCH', lat: 36.2, lon: 36.16, views: AEGEAN },
  { name: 'Tarsus', lat: 36.92, lon: 34.89, views: AEGEAN, reference: 'ACT.21.39.KJV', fact: 'Paul’s home city', eras: APOSTLES },
  { name: 'Ephesus', lat: 37.94, lon: 27.34, views: AEGEAN, reference: 'ACT.19.28.KJV',
    fact: 'The city of the goddess Diana, where Paul’s preaching started a riot', eras: APOSTLES },
  { name: 'Corinth', lat: 37.906, lon: 22.88, views: AEGEAN, reference: 'ACT.18.1.KJV',
    fact: 'Paul stayed here with Aquila and Priscilla, making tents', eras: APOSTLES },
  { name: 'Athens', lat: 37.97, lon: 23.72, views: AEGEAN, reference: 'ACT.17.22.KJV',
    fact: 'Paul spoke here on Mars’ hill about the unknown god', eras: APOSTLES },
  { name: 'Thessalonica', lat: 40.64, lon: 22.94, views: AEGEAN, reference: 'ACT.17.1.KJV',
    fact: 'Paul reasoned in its synagogue for three sabbaths', eras: APOSTLES },
  { name: 'Philippi', lat: 41.01, lon: 24.28, views: AEGEAN, reference: 'ACT.16.12.KJV',
    fact: 'Lydia believed here, and Paul and Silas were imprisoned', eras: APOSTLES },
  { name: 'Berea', lat: 40.52, lon: 22.2, views: AEGEAN, reference: 'ACT.17.10.KJV',
    fact: 'Its people searched the scriptures daily to test what Paul said', eras: APOSTLES },
  { name: 'Troas', lat: 39.75, lon: 26.16, views: AEGEAN, reference: 'ACT.16.8.KJV',
    fact: 'Here Paul had his vision of a man of Macedonia', eras: APOSTLES },
  { name: 'Patmos', lat: 37.31, lon: 26.55, views: AEGEAN, reference: 'REV.1.9.KJV',
    fact: 'The island where John received the Revelation', eras: ['apostolic-age'] },
  { name: 'Cyprus', lat: 35.05, lon: 33.2, views: AEGEAN, reference: 'ACT.13.4.KJV',
    fact: 'The first stop on Paul and Barnabas’s first journey', eras: APOSTLES },
  { name: 'Crete', lat: 35.25, lon: 24.9, views: AEGEAN, reference: 'TIT.1.5.KJV',
    fact: 'The island where Paul left Titus to appoint elders', eras: APOSTLES },
  { name: 'Rhodes', lat: 36.2, lon: 28, views: AEGEAN, reference: 'ACT.21.1.KJV',
    fact: 'An island Paul passed on his way back to Jerusalem', eras: APOSTLES },
  { name: 'Smyrna', lat: 38.42, lon: 27.14, views: AEGEAN, reference: 'REV.2.8.KJV',
    fact: 'One of the seven churches of Revelation', eras: ['apostolic-age'] },
  { name: 'Pergamos', lat: 39.12, lon: 27.18, views: AEGEAN, accept: ['Pergamum'], reference: 'REV.2.12.KJV',
    fact: 'One of the seven churches of Revelation', eras: ['apostolic-age'] },
  { name: 'Laodicea', lat: 37.84, lon: 29.11, views: AEGEAN, reference: 'REV.3.14.KJV',
    fact: 'The church in Revelation that was neither cold nor hot', eras: ['apostolic-age'] },
  { name: 'Iconium', lat: 37.87, lon: 32.49, views: AEGEAN, reference: 'ACT.13.51.KJV',
    fact: 'Paul and Barnabas came here after being driven out of Antioch in Pisidia', eras: APOSTLES },
  { name: 'Perga', lat: 36.96, lon: 30.85, views: AEGEAN, reference: 'ACT.13.13.KJV',
    fact: 'Here John Mark left Paul and went back to Jerusalem', eras: APOSTLES },

  // From Rome to Persia
  { name: 'Rome', regionId: 'ROME', lat: 41.9, lon: 12.5, views: NEAR_EAST },
  { name: 'Malta', regionId: 'MALTA', lat: 35.9, lon: 14.4, views: NEAR_EAST, accept: ['Melita'] },
  { name: 'Greece', regionId: 'GREECE', lat: 39.3, lon: 22, views: NEAR_EAST },
  { name: 'Asia Minor', regionId: 'ASIA_MINOR', lat: 38.7, lon: 30, views: NEAR_EAST },
  { name: 'Egypt', regionId: 'EGYPT', lat: 28.2, lon: 30, views: NEAR_EAST },
  { name: 'Land of Goshen', regionId: 'GOSHEN', lat: 30.8, lon: 31.9, views: NEAR_EAST, eras: ['post-flood-patriarchs', 'egyptian-bondage'] },
  { name: 'Mount Sinai', regionId: 'MOUNT_SINAI', lat: 28.54, lon: 33.975, views: NEAR_EAST },
  { name: 'Midian', regionId: 'MIDIAN', lat: 28.3, lon: 35.6, views: NEAR_EAST },
  { name: 'Haran', regionId: 'HARAN', lat: 36.86, lon: 39.03, views: NEAR_EAST },
  { name: 'Babylon', regionId: 'BABYLON', lat: 32.54, lon: 44.42, views: NEAR_EAST },
  { name: 'Ur of the Chaldees', regionId: 'UR_OF_CHALDEES', lat: 30.96, lon: 46.1, views: NEAR_EAST },
  { name: 'Susa', regionId: 'SUSA', lat: 32.19, lon: 48.26, views: NEAR_EAST, accept: ['Shushan'] },
  { name: 'Mountains of Ararat', regionId: 'MOUNT_ARARAT', lat: 39.7, lon: 44.3, views: NEAR_EAST },
  { name: 'Nineveh', lat: 36.36, lon: 43.15, views: NEAR_EAST, reference: 'JON.3.3.KJV',
    fact: 'The great Assyrian city that repented when Jonah preached', eras: ['divided-kingdom'] },
  { name: 'Ecbatana', lat: 34.8, lon: 48.5, views: NEAR_EAST, accept: ['Achmetha'], reference: 'EZR.6.2.KJV',
    fact: 'Called Achmetha in Ezra. Cyrus’s order to rebuild the temple was found here', eras: ['exile-return'] },
  { name: 'Syracuse', lat: 37.07, lon: 15.29, views: NEAR_EAST, reference: 'ACT.28.12.KJV',
    fact: 'Paul stayed here for three days on the way to Rome', eras: APOSTLES },
];
