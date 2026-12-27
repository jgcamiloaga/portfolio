import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import es from '../src/shared/i18n/es.json' with { type: 'json' };
import en from '../src/shared/i18n/en.json' with { type: 'json' };
import {
  DEFAULT_LOCALE,
  getDictionary,
  getIntlLocale,
  getLocalePath,
  type Locale,
} from '../src/shared/i18n/index.ts';

function collectShapeIssues(
  left: unknown,
  right: unknown,
  path: string,
  issues: string[],
): void {
  if (Array.isArray(left) || Array.isArray(right)) {
    assert.ok(Array.isArray(left) && Array.isArray(right), `Type mismatch at ${path}`);
    if (left.length !== right.length) {
      issues.push(`${path}: array length ${left.length} !== ${right.length}`);
    }
    const minLength = Math.min(left.length, right.length);
    for (let i = 0; i < minLength; i += 1) {
      collectShapeIssues(left[i], right[i], `${path}[${i}]`, issues);
    }
    return;
  }

  if (
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object'
  ) {
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    const leftSet = new Set(leftKeys);
    const rightSet = new Set(rightKeys);

    for (const key of leftKeys) {
      if (!rightSet.has(key)) {
        issues.push(`${path ? `${path}.` : ''}${key}: missing in en.json`);
      }
    }
    for (const key of rightKeys) {
      if (!leftSet.has(key)) {
        issues.push(`${path ? `${path}.` : ''}${key}: missing in es.json`);
      }
    }

    for (const key of leftKeys) {
      if (rightSet.has(key)) {
        collectShapeIssues(
          (left as Record<string, unknown>)[key],
          (right as Record<string, unknown>)[key],
          path ? `${path}.${key}` : key,
          issues,
        );
      }
    }
    return;
  }

  if (typeof left !== typeof right) {
    issues.push(`${path}: typeof ${typeof left} !== ${typeof right}`);
  }
}

function getCollectionKeys(dir: string): string[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''))
    .sort();
}

describe('i18n parity and helpers', () => {
  it('maintains bidirectional key and array-length parity between es.json and en.json', () => {
    const issues: string[] = [];
    collectShapeIssues(es, en, '', issues);
    assert.deepEqual(issues, []);
  });

  it('matches src/content/projects/*.md with projects.items in both locales', () => {
    const projectKeys = getCollectionKeys(join(process.cwd(), 'src/content/projects'));
    assert.deepEqual(Object.keys(es.projects.items).sort(), projectKeys);
    assert.deepEqual(Object.keys(en.projects.items).sort(), projectKeys);
  });

  it('matches src/content/experience/*.md with experience.items in both locales', () => {
    const experienceKeys = getCollectionKeys(join(process.cwd(), 'src/content/experience'));
    assert.deepEqual(Object.keys(es.experience.items).sort(), experienceKeys);
    assert.deepEqual(Object.keys(en.experience.items).sort(), experienceKeys);
  });

  it('references existing cvPath and socialImage files in public/', () => {
    const publicDir = join(process.cwd(), 'public');
    for (const [locale, dict] of [
      ['es', es],
      ['en', en],
    ] as const) {
      const cvFullPath = join(publicDir, dict.hero.social.cvPath.replace(/^\//, ''));
      const socialFullPath = join(publicDir, dict.seo.socialImage.replace(/^\//, ''));
      assert.ok(existsSync(cvFullPath), `Missing CV for ${locale}: ${dict.hero.social.cvPath}`);
      assert.ok(
        existsSync(socialFullPath),
        `Missing social image for ${locale}: ${dict.seo.socialImage}`,
      );
    }
  });

  it('returns the right dictionary, intl locale, and route path', () => {
    assert.equal(getDictionary('es'), es);
    assert.equal(getDictionary('en'), en);
    assert.equal(getDictionary(), getDictionary(DEFAULT_LOCALE));
    assert.equal(getDictionary('fr' as Locale), getDictionary(DEFAULT_LOCALE));

    assert.equal(getIntlLocale('es'), 'es-ES');
    assert.equal(getIntlLocale('en'), 'en-US');

    assert.equal(getLocalePath('es'), '/');
    assert.equal(getLocalePath('en'), '/en/');
  });
});
