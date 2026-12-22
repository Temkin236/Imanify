import { describe, expect, it } from 'vitest';
import refs, { tokenize } from '../services/islamicReferenceService.js';
import { findUnverifiedCitations } from '../services/citationCheck.js';
import { generateIslamicFallback } from '../services/chat/islamicFallback.js';

describe('Reference lookup', () => {
  it('splits phrases into words and drops stop words', () => {
    expect(tokenize('What does Islam say about patience?')).toEqual(['patience']);
  });
  it('finds references for a covered topic', () => {
    const found = refs.lookupReferences('I feel anxious and worried');
    expect(found.quran.length + found.hadith.length).toBeGreaterThan(0);
  });
  it.each(['How do I fix my bicycle chain?', 'Which direction is the airport?', 'Fastest route to Adama'])(
    'finds nothing for "%s"', (question) => {
      expect(refs.lookupReferences(question)).toEqual({ quran: [], hadith: [] });
    });
});

describe('Offline fallback', () => {
  it('abstains instead of guessing', async () => {
    const text = await generateIslamicFallback('How do I fix my bicycle chain?');
    expect(text).toContain('No reliable source found');
    expect(text).not.toMatch(/\d+:\d+/);
  });
});

describe('findUnverifiedCitations', () => {
  const supplied = {
    quran: [{ surah: 13, ayah: 28 }],
    hadith: [{ source: 'Sahih al-Bukhari 6369' }]
  } as any;

  it('accepts the references that were supplied', () => {
    expect(findUnverifiedCitations('See Quran 13:28 and Sahih al-Bukhari 6369.', supplied)).toEqual([]);
  });
  it('flags references the model added', () => {
    expect(findUnverifiedCitations('Quran 2:286 and Sahih Muslim 2699', supplied)).toEqual(['Quran 2:286', 'Sahih Muslim 2699']);
  });
  it('does not mistake a clock time for a verse', () => {
    expect(findUnverifiedCitations('Maghrib is at 18:30 today', supplied)).toEqual([]);
  });
});
