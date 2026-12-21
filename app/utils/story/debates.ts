// Dates people disagree about, with the main evidence. Shown beside the event on the home page.

export interface DebateView { claim: string; reason: string }

const samson: DebateView[] = [
  { claim: 'Too long for the text', reason: 'Samson judged Israel 20 years (Judges 15:20, 16:31), but these entries run about 30.' },
  { claim: 'A closer fit', reason: 'Born about 1095 BC, judge from 1075, and died about 1055 BC.' },
];

export const DATE_DEBATES: Record<string, DebateView[]> = {
  CREATION_OF_WORLD: [
    { claim: '4004 BC, used here', reason: 'James Ussher added up the ages in the Hebrew text of Genesis.' },
    { claim: 'Other totals', reason: 'The Greek and Samaritan texts give different ages. No outside record can confirm a date.' },
  ],
  THE_FLOOD: [
    { claim: '2348 BC, used here', reason: 'Ussher’s date, worked out with Abraham born in 1996 BC.' },
    { claim: 'About 2518 BC', reason: 'The same Hebrew ages, if Abraham was born about 2166 BC.' },
  ],
  COVENANT_WITH_ABRAHAM: [
    { claim: '1876 BC, used here', reason: 'Galatians 3:17 puts the law 430 years after the covenant.' },
    { claim: 'About 2081 BC', reason: 'If the 430 years were all spent in Egypt (Exodus 12:40), the covenant falls between Genesis 14 and 16.' },
  ],
  THE_EXODUS: [
    { claim: '1446 BC, used here', reason: '1 Kings 6:1 puts it 480 years before Solomon’s temple, begun about 966 BC.' },
    { claim: 'About 1260 BC', reason: 'Exodus 1:11 names a city called Raamses, like the later king Rameses II.' },
    { claim: '1491 BC', reason: 'Ussher used the same 480 years with an earlier temple date.' },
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
    { claim: 'About 715 BC, used here', reason: 'Sennacherib came in 701 BC, Hezekiah’s 14th year (2 Kings 18:13).' },
    { claim: 'About 727 BC', reason: 'Samaria fell in Hezekiah’s sixth year (2 Kings 18:10), so the reign began before 722 BC.' },
  ],
  BIRTH_OF_JESUS: [
    { claim: 'About 4 BC, used here', reason: 'Jesus was born while Herod was king (Matthew 2:1).' },
    { claim: 'About 6 to 5 BC', reason: 'Most scholars date Herod’s death to 4 BC, after the visit of the wise men and the flight to Egypt.' },
  ],
  CRUCIFIXION: [
    { claim: '30 AD, used here', reason: 'Passover fell on a Friday, 7 April.' },
    { claim: '33 AD', reason: 'Passover also fell on a Friday, 3 April. This fits the usual reading of Luke 3:1.' },
  ],
};
