import type { ImageMetadata } from 'astro';

export interface Skill {
  id: string;
  name: string;
  icon: ImageMetadata;
  order: number;
}

export interface SkillRepository {
  findAll(): Promise<Skill[]>;
}
