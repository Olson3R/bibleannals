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
    expect(start('TEMPLE_CONSTRUCTION_BEGINS') - start('THE_EXODUS')).toBe(480); // 1 Kings 6:1
    expect(start('RED_SEA_CROSSING')).toBe(start('THE_EXODUS')); // Exodus 13-14
    expect(start('CROSSING_JORDAN') - start('THE_EXODUS')).toBe(40); // Joshua 5:6
    expect(start('THE_EXODUS') - start('BIRTH_OF_MOSES')).toBe(80); // Exodus 7:7
    expect(start('DEATH_OF_MOSES') - start('BIRTH_OF_MOSES')).toBe(120); // Deuteronomy 34:7
    expect(start('DEATH_OF_SAUL') - start('SAUL_ANOINTED_KING')).toBe(40); // Acts 13:21
    expect(start('BIRTH_OF_ISAAC') - start('CALL_OF_ABRAHAM')).toBe(25); // Genesis 12:4, 21:5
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
