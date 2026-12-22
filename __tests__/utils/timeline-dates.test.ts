import { getEvents, getPersons, getTimelinePeriods } from '../../app/utils/data-loader';
import { parseDateRange } from '../../app/utils/date-parsing';
import { EVENT_SEQUENCES } from '../../app/utils/quiz/sequences';

const events = new Map(getEvents().map(event => [event.id, event]));
const start = (id: string) => parseDateRange(events.get(id)!.date).startYear!;
const year = (date: string) => parseDateRange(date).startYear!;

describe('timeline dates against the Bible', () => {
  test('dates never reverse an order the Bible gives', () => {
    const reversed = EVENT_SEQUENCES.flatMap(sequence => sequence.flatMap((id, i) =>
      sequence.slice(i + 1).filter(later => start(id) > start(later)).map(later => `${id} > ${later}`)));
    expect(reversed).toEqual([]);
  });

  test('stated spans of years are kept', () => {
    expect(start('TEMPLE_CONSTRUCTION_BEGINS') - start('THE_EXODUS')).toBe(479); // 1 Kings 6:1, the 480th year
    expect(start('RED_SEA_CROSSING')).toBe(start('THE_EXODUS')); // Exodus 13-14
    expect(start('CROSSING_JORDAN') - start('THE_EXODUS')).toBe(40); // Joshua 5:6
    expect(start('THE_EXODUS') - start('BIRTH_OF_MOSES')).toBe(80); // Exodus 7:7
    expect(start('DEATH_OF_MOSES') - start('BIRTH_OF_MOSES')).toBe(120); // Deuteronomy 34:7
    expect(start('DEATH_OF_SAUL') - start('SAUL_ANOINTED_KING')).toBe(40); // Acts 13:21
    expect(start('BIRTH_OF_ISAAC') - start('CALL_OF_ABRAHAM')).toBe(25); // Genesis 12:4, 21:5
    expect(start('THE_EXODUS') - start('CALL_OF_ABRAHAM')).toBe(430); // Exodus 12:40, Galatians 3:17
    expect(start('BIRTH_OF_JACOB_ESAU') - start('BIRTH_OF_ISAAC')).toBe(60); // Genesis 25:26
    expect(start('JACOB_FAMILY_TO_EGYPT') - start('BIRTH_OF_JACOB_ESAU')).toBe(130); // Genesis 47:9
    expect(start('THE_EXODUS') - start('JACOB_FAMILY_TO_EGYPT')).toBe(215); // the other half of the 430
    expect(start('SENNACHERIB_THREATENS_JERUSALEM') - start('HEZEKIAH_REFORMS')).toBe(15); // accession 716/715, 14th year 702/701
    expect(start('JOHN_BAPTIZES_JESUS') - start('BIRTH_OF_JESUS')).toBe(31); // about thirty (Luke 3:23), no year 0
    expect(start('CRUCIFIXION') - start('JOHN_BAPTIZES_JESUS')).toBe(4); // AD 27 to AD 31
  });

  test('the patriarchs have the same dates as people and in events', () => {
    const born = (id: string) => year(getPersons().find(person => person.id === id)!.birth_date!);
    expect(born('ABRAHAM')).toBe(start('CALL_OF_ABRAHAM') - 75); // Genesis 12:4
    expect(born('ISAAC')).toBe(start('BIRTH_OF_ISAAC'));
    expect(born('JACOB')).toBe(start('BIRTH_OF_JACOB_ESAU'));
    // Terah was 130 at Abraham's birth, and Arphaxad was born two years after the flood (Genesis 11)
    expect(born('ABRAHAM') - start('THE_FLOOD')).toBe(352);
    expect(start('THE_FLOOD') - start('CREATION_OF_WORLD')).toBe(1656); // Genesis 5, 7:6
  });

  test('Moses has the same dates as a person and in events', () => {
    const moses = getPersons().find(person => person.id === 'MOSES')!;
    expect(year(moses.birth_date!)).toBe(start('BIRTH_OF_MOSES'));
    expect(year(moses.death_date!)).toBe(start('DEATH_OF_MOSES'));
  });

  test('each era before Christ starts where the last one ends', () => {
    const ranges = getTimelinePeriods().filter(period => /BC$/.test(period.dateRange)).map(period => parseDateRange(period.dateRange));
    ranges.slice(1).forEach((range, i) => expect(range.startYear! - ranges[i].endYear!).toBeLessThanOrEqual(1));
  });
});
