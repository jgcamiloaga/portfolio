export class DateRange {
  #startDate: Date;
  #endDate?: Date;

  constructor(startDate: Date, endDate?: Date) {
    if (Number.isNaN(startDate.getTime())) {
      throw new Error('Start date is invalid.');
    }

    if (endDate !== undefined) {
      if (Number.isNaN(endDate.getTime())) {
        throw new Error('End date is invalid.');
      }
      if (endDate.getTime() < startDate.getTime()) {
        throw new Error('End date cannot be earlier than start date.');
      }
    }

    this.#startDate = new Date(startDate.getTime());
    this.#endDate = endDate ? new Date(endDate.getTime()) : undefined;
  }

  get startDate(): Date {
    return new Date(this.#startDate.getTime());
  }

  get endDate(): Date | undefined {
    return this.#endDate ? new Date(this.#endDate.getTime()) : undefined;
  }

  isCurrent(): boolean {
    return this.#endDate === undefined;
  }

  format(locale = 'en-US', presentLabel = 'Present'): string {
    const formatOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    };
    const start = this.#startDate.toLocaleDateString(locale, formatOptions);
    const end = this.#endDate
      ? this.#endDate.toLocaleDateString(locale, formatOptions)
      : presentLabel;

    return `${start} - ${end}`;
  }

  compareDesc(other: DateRange): number {
    if (this.isCurrent() !== other.isCurrent()) {
      return this.isCurrent() ? -1 : 1;
    }

    if (this.#endDate && other.#endDate) {
      const endDiff = other.#endDate.getTime() - this.#endDate.getTime();
      if (endDiff !== 0) {
        return endDiff;
      }
    }

    return other.#startDate.getTime() - this.#startDate.getTime();
  }
}
