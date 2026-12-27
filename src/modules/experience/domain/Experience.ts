import type { Locale } from '../../../shared/i18n/index.ts';
import type { DateRange } from './DateRange';

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: DateRange;
  description: string;
  skills: string[];
  order: number;
}

export interface ExperienceRepository {
  findAll(locale?: Locale): Promise<Experience[]>;
}
