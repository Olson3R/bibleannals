import { getEventPeriod } from '../../app/utils/event-period-assignment';
import { getEvents } from '../../app/utils/data-loader';
import { parseDateRange } from '../../app/utils/date-parsing';
import { getBibleUrl } from '../../app/utils/bible-urls';
import { timelinePeriods } from '../../app/data/timeline-periods';

describe('event era assignment on real data', () => {
  test('every event is assigned to an era that contains its start year', () => {
    const misplaced = getEvents().filter(event => {
      const year = parseDateRange(event.date).startYear!;
      const period = getEventPeriod(event, timelinePeriods);
      if (!period) return true;
      const { startYear, endYear } = parseDateRange(period.dateRange);
      return year < startYear! || year > endYear!;
    });
    expect(misplaced.map(e => `${e.id} (${e.date})`)).toEqual([]);
  });

  test('Elijah belongs to the Divided Kingdom, not the Great Schism', () => {
    const event = getEvents().find(e => e.id === 'ELIJAH_CARMEL')!;
    expect(getEventPeriod(event, timelinePeriods)?.slug).toBe('divided-kingdom');
  });
});

describe('Bible.com links', () => {
  test('cross-chapter references link to the starting verse', () => {
    expect(getBibleUrl('GEN.6.5-8.21.KJV')).toBe('https://www.bible.com/bible/1/GEN.6.5');
    expect(getBibleUrl('GEN.1.1-31.KJV')).toBe('https://www.bible.com/bible/1/GEN.1.1-31');
  });
});
