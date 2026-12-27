import type { Locale } from '../../../shared/i18n/index.ts';

export interface Education {
  year: string;
  title: string;
  school: string;
  description: string;
}

export interface EducationRepository {
  findAll(locale?: Locale): Education[];
}
