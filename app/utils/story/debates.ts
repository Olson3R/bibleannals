// Dates people disagree about, with the main evidence. Shown beside the event on the home page.

export interface DebateView { claim: string; reason: string }

const samson: DebateView[] = [
  { claim: 'Too long for the text', reason: 'Samson judged Israel 20 years (Judges 15:20, 16:31), but these entries run about 30.' },
  { claim: 'A closer fit', reason: 'Born about 1095 BC, judge from 1075, and died about 1055 BC.' },
];

export const DATE_DEBATES: Record<string, DebateView[]> = {
  CREATION_OF_WORLD: [
    { claim: '3958 BC, used here', reason: 'The ages in the Hebrew text of Genesis 5 and 11, counted back from Abraham’s birth in 1950 BC. This assumes the genealogies name every generation.' },
    { claim: '4004 BC', reason: 'James Ussher’s total, the same ages with Abraham born in 1996 BC.' },
    { claim: 'Earlier', reason: 'If the genealogies skip generations, as Matthew 1:8 does, or using the larger ages in the Greek text. No outside record can confirm a date.' },
  ],
  THE_FLOOD: [
    { claim: '2302 BC, used here', reason: '352 years before Abraham’s birth (1950 BC): Terah was 130 when Abraham was born, since Abraham left Haran at 75 after Terah died at 205 (Genesis 11:32, 12:4, Acts 7:4).' },
    { claim: '2242 BC', reason: 'If Abraham was born when Terah was 70 (Genesis 11:26).' },
    { claim: 'Earlier', reason: 'Genesis 11 may list notable descendants rather than every father and son.' },
  ],
  COVENANT_WITH_ABRAHAM: [
    { claim: 'About 1866 BC, used here', reason: 'After Lot’s rescue and before Hagar, ten years after Abram came to Canaan (Genesis 16:3). The 430 years run from the promise of Genesis 12 in 1875 BC (Galatians 3:17).' },
    { claim: 'About 2081 BC', reason: 'If the 430 years were all spent in Egypt (Exodus 12:40), everything before the Exodus moves about 215 years earlier.' },
  ],
  THE_EXODUS: [
    { claim: '1445 BC, used here', reason: '430 years after Abraham’s call in 1875 BC (Exodus 12:40, Galatians 3:17), and the temple was begun in the 480th year after it, in 966 BC (1 Kings 6:1).' },
    { claim: '1446 BC', reason: 'The same 480 years counted in full from a temple begun in 967/966 BC.' },
    { claim: 'About 1260 BC', reason: 'Exodus 1:11 names a city called Raamses, like the later king Rameses II.' },
  ],
  RUTH_MARRIES_BOAZ: [
    { claim: '1322 BC, used here', reason: 'Leaves about 280 years for the three births from Obed to David.' },
    { claim: 'About 1130 BC', reason: 'Fits the family line in Ruth 4:21-22, if no names are left out.' },
  ],
  SAMSON_BIRTH: samson,
  SAMSON_DEATH: samson,
  ELIJAH_TAKEN_UP: [
    { claim: 'About 852 BC, used here', reason: 'Elisha had taken over before Jehoshaphat died (2 Kings 3:11).' },
    { claim: 'A little later', reason: 'A letter from Elijah reached King Jehoram of Judah (2 Chronicles 21:12), though it may have been written earlier.' },
  ],
  HEZEKIAH_REFORMS: [
    { claim: '716 BC, used here', reason: 'Thiele’s date, from 716/715 BC. Sennacherib came in 701 BC, Hezekiah’s 14th year (2 Kings 18:13), a date the Assyrian records fix.' },
    { claim: 'About 727 BC', reason: 'Samaria fell in Hezekiah’s sixth year (2 Kings 18:10), so the reign began before 722 BC.' },
  ],
  JOHN_BAPTIZES_JESUS: [
    { claim: 'AD 27, used here', reason: 'Jesus was about thirty (Luke 3:23), born in 4 BC. The temple had been building 46 years at his first Passover (John 2:20), in AD 28.' },
    { claim: 'AD 28 to 29', reason: 'If the fifteenth year of Tiberius (Luke 3:1) is counted from his sole reign in AD 14.' },
  ],
  BIRTH_OF_JESUS: [
    { claim: 'About 4 BC, used here', reason: 'Jesus was born while Herod was king (Matthew 2:1).' },
    { claim: 'About 6 to 5 BC', reason: 'Most scholars date Herod’s death to 4 BC, after the visit of the wise men and the flight to Egypt.' },
  ],
  CRUCIFIXION: [
    { claim: 'Friday 27 April AD 31, used here', reason: 'After a ministry from AD 27 with Passovers in John 2:13, 6:4 and 11:55, and likely a fourth at the feast of John 5:1, and 3½ years after the 483 years of Daniel 9:25 ended. By calculation the new moon fell on 10 April, so this Friday was Nisan 15, the Passover day of Matthew, Mark and Luke. John’s Nisan 14 fell on the Wednesday or Thursday.' },
    { claim: 'AD 30', reason: 'Nisan 14 fell on a Friday, 7 April.' },
    { claim: 'AD 33', reason: 'Nisan 14 also fell on a Friday, 3 April. This fits Luke 3:1 counted from Tiberius’ sole reign.' },
  ],
};
