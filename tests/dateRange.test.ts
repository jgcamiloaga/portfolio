import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DateRange } from '../src/modules/experience/domain/DateRange.ts';

describe('DateRange', () => {
  it('creates a valid range with start and end dates', () => {
    const start = new Date(2022, 0, 15);
    const end = new Date(2023, 5, 30);
    const range = new DateRange(start, end);

    assert.equal(range.startDate.getTime(), start.getTime());
    assert.equal(range.endDate?.getTime(), end.getTime());
    assert.equal(range.isCurrent(), false);
  });

  it('creates a valid ongoing range without an end date', () => {
    const start = new Date(2024, 2, 1);
    const range = new DateRange(start);

    assert.equal(range.startDate.getTime(), start.getTime());
    assert.equal(range.endDate, undefined);
    assert.equal(range.isCurrent(), true);
  });

  it('allows start and end dates to be equal', () => {
    const date = new Date(2023, 3, 10);
    const range = new DateRange(date, new Date(date.getTime()));

    assert.equal(range.startDate.getTime(), range.endDate?.getTime());
    assert.equal(range.isCurrent(), false);
  });

  it('defensively copies Date inputs', () => {
    const start = new Date(2022, 0, 1);
    const end = new Date(2023, 0, 1);
    const originalStartTime = start.getTime();
    const originalEndTime = end.getTime();

    const range = new DateRange(start, end);
    start.setFullYear(1999);
    end.setFullYear(2099);

    assert.equal(range.startDate.getTime(), originalStartTime);
    assert.equal(range.endDate?.getTime(), originalEndTime);
  });

  it('throws when start date is invalid', () => {
    assert.throws(
      () => new DateRange(new Date('invalid')),
      { message: 'Start date is invalid.' },
    );
  });

  it('throws when end date is invalid', () => {
    assert.throws(
      () => new DateRange(new Date(2022, 0, 1), new Date('invalid')),
      { message: 'End date is invalid.' },
    );
  });

  it('throws when end date is earlier than start date', () => {
    assert.throws(
      () => new DateRange(new Date(2023, 5, 1), new Date(2023, 4, 31)),
      { message: 'End date cannot be earlier than start date.' },
    );
  });

  it('formats with default English locale and Present label', () => {
    const start = new Date(2024, 0, 15);
    const ongoing = new DateRange(start);
    const expectedStart = start.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });

    assert.equal(ongoing.format(), `${expectedStart} - Present`);

    const end = new Date(2024, 11, 15);
    const completed = new DateRange(start, end);
    const expectedEnd = end.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });

    assert.equal(completed.format(), `${expectedStart} - ${expectedEnd}`);
  });

  it('formats with custom locale and present label', () => {
    const start = new Date(2024, 0, 15);
    const ongoing = new DateRange(start);
    const expectedStart = start.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
    });

    assert.equal(ongoing.format('es-ES', 'Presente'), `${expectedStart} - Presente`);
  });

  it('orders current ranges before past ranges in compareDesc', () => {
    const current = new DateRange(new Date(2020, 0, 1));
    const past = new DateRange(new Date(2023, 0, 1), new Date(2024, 0, 1));

    assert.ok(current.compareDesc(past) < 0);
    assert.ok(past.compareDesc(current) > 0);
  });

  it('orders newer end dates first among completed ranges', () => {
    const newerEnd = new DateRange(new Date(2021, 0, 1), new Date(2024, 0, 1));
    const olderEnd = new DateRange(new Date(2022, 0, 1), new Date(2023, 0, 1));

    assert.ok(newerEnd.compareDesc(olderEnd) < 0);
    assert.ok(olderEnd.compareDesc(newerEnd) > 0);
  });

  it('uses newer start date as tie-breaker in compareDesc', () => {
    const newerCurrent = new DateRange(new Date(2024, 0, 1));
    const olderCurrent = new DateRange(new Date(2022, 0, 1));

    assert.ok(newerCurrent.compareDesc(olderCurrent) < 0);
    assert.ok(olderCurrent.compareDesc(newerCurrent) > 0);

    const sameEndNewerStart = new DateRange(new Date(2022, 6, 1), new Date(2023, 11, 1));
    const sameEndOlderStart = new DateRange(new Date(2022, 0, 1), new Date(2023, 11, 1));

    assert.ok(sameEndNewerStart.compareDesc(sameEndOlderStart) < 0);
    assert.ok(sameEndOlderStart.compareDesc(sameEndNewerStart) > 0);

    const identical = new DateRange(new Date(2022, 0, 1), new Date(2023, 11, 1));
    assert.equal(sameEndOlderStart.compareDesc(identical), 0);
  });
});
