import type { Spelling, Vocabulary } from '@learncraft-spanish/shared';
import {
  describeLinkSpelling,
  findMatchingSpellings,
  isSpellingOptional,
  linkSpellingWarning,
  parseVocabularyLinks,
  planVocabularyLink,
  spellingAppearsIn,
  tagMatchedSpelling,
} from '@domain/functions/matchedSpelling';
import { PartOfSpeech } from '@learncraft-spanish/shared';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import { describe, expect, it } from 'vitest';

function spelling(id: number, value: string): Spelling {
  return createMockSpelling({ id, value });
}

function item(
  id: number,
  word: string,
  spellings: Spelling[],
  partOfSpeech: PartOfSpeech = PartOfSpeech.Noun,
): Vocabulary {
  return createMockVocabulary({
    id,
    word,
    spellings,
    subcategory: { id: 1, category: 'Any', name: 'Any', partOfSpeech },
  });
}

const amigo = item(1, 'amigo', [
  spelling(10, 'amigo'),
  spelling(11, 'amigos'),
  spelling(12, 'amiga'),
]);

describe('spellingAppearsIn', () => {
  it('matches a whole word, ignoring case', () => {
    expect(spellingAppearsIn('Amigos, venid.', 'amigos')).toBe(true);
    expect(spellingAppearsIn('mi amigo', 'AMIGO')).toBe(true);
  });

  it('does not match inside a longer word', () => {
    expect(spellingAppearsIn('Son amigos.', 'amigo')).toBe(false);
    expect(spellingAppearsIn('enemigo', 'migo')).toBe(false);
  });

  it('keeps accents significant', () => {
    expect(spellingAppearsIn('Sí, claro.', 'si')).toBe(false);
    expect(spellingAppearsIn('Si quieres.', 'sí')).toBe(false);
    expect(spellingAppearsIn('Sí, claro.', 'sí')).toBe(true);
  });

  it('treats an accented letter as part of the word', () => {
    // "canción" must not match "canci" + boundary at "ó"
    expect(spellingAppearsIn('una canción', 'canci')).toBe(false);
    expect(spellingAppearsIn('una canción', 'canción')).toBe(true);
  });

  it('matches a decomposed accent the same as a composed one', () => {
    const decomposed = 'Sí'.normalize('NFD');
    expect(spellingAppearsIn(decomposed, 'sí')).toBe(true);
    expect(spellingAppearsIn(decomposed, 'si')).toBe(false);
  });

  it('matches a multi-word spelling as a phrase, across any spacing', () => {
    expect(spellingAppearsIn('Lo hago a  menudo.', 'a menudo')).toBe(true);
    expect(spellingAppearsIn('a veces menudo', 'a menudo')).toBe(false);
  });

  it('treats regular expression characters literally', () => {
    expect(spellingAppearsIn('¿qué?', 'qu.')).toBe(false);
    expect(spellingAppearsIn('dijo (sí)', '(sí)')).toBe(true);
  });

  it('never matches a blank spelling', () => {
    expect(spellingAppearsIn('hola', '  ')).toBe(false);
  });
});

describe('findMatchingSpellings', () => {
  it('returns the spellings the text contains, in order', () => {
    expect(
      findMatchingSpellings('La amiga de mi amigo', amigo.spellings),
    ).toEqual([amigo.spellings[0], amigo.spellings[2]]);
  });
});

describe('isSpellingOptional', () => {
  it('is true for Cluster and Other structure items only', () => {
    expect(isSpellingOptional(item(2, 'x', [], PartOfSpeech.Cluster))).toBe(
      true,
    );
    expect(
      isSpellingOptional(item(2, 'x', [], PartOfSpeech.OtherStructure)),
    ).toBe(true);
    expect(isSpellingOptional(item(2, 'x', [], PartOfSpeech.Verb))).toBe(false);
  });
});

describe('describeLinkSpelling', () => {
  it('names the spelling, "no spelling", or an unknown id', () => {
    expect(
      describeLinkSpelling({ vocabularyId: 1, spellingId: 11 }, amigo),
    ).toBe('amigos');
    expect(
      describeLinkSpelling({ vocabularyId: 1, spellingId: null }, amigo),
    ).toBe('no spelling');
    expect(
      describeLinkSpelling({ vocabularyId: 1, spellingId: 99 }, amigo),
    ).toBe('spelling 99');
  });
});

describe('planVocabularyLink', () => {
  it('links through the one spelling that appears, with no prompt', () => {
    expect(planVocabularyLink('Son amigos.', amigo, [])).toEqual({
      kind: 'link',
      link: { vocabularyId: 1, spellingId: 11 },
    });
  });

  it('asks the person to choose when several spellings appear', () => {
    expect(planVocabularyLink('mi amigo y su amiga', amigo, [])).toEqual({
      kind: 'choose',
      candidates: [amigo.spellings[0], amigo.spellings[2]],
    });
  });

  it('links without a spelling when none appears', () => {
    expect(planVocabularyLink('Hola.', amigo, [])).toEqual({
      kind: 'link',
      link: { vocabularyId: 1, spellingId: null },
    });
  });

  it('refuses an item that is already linked, naming its spelling', () => {
    expect(
      planVocabularyLink('Son amigos.', amigo, [
        { vocabularyId: 1, spellingId: 11 },
      ]),
    ).toEqual({
      kind: 'alreadyLinked',
      message: 'This Example already links "amigo" through "amigos".',
    });
  });

  it('refuses an item already linked without a spelling', () => {
    expect(
      planVocabularyLink('Son amigos.', amigo, [
        { vocabularyId: 1, spellingId: null },
      ]),
    ).toEqual({
      kind: 'alreadyLinked',
      message: 'This Example already links "amigo" with no spelling.',
    });
  });

  it('ignores links to other items', () => {
    expect(
      planVocabularyLink('Son amigos.', amigo, [
        { vocabularyId: 2, spellingId: null },
      ]).kind,
    ).toBe('link');
  });
});

describe('linkSpellingWarning', () => {
  it('has nothing to say when the linked spelling appears', () => {
    expect(
      linkSpellingWarning(
        'Son amigos.',
        { vocabularyId: 1, spellingId: 11 },
        amigo,
      ),
    ).toBeNull();
  });

  it('warns when the linked spelling no longer appears', () => {
    expect(
      linkSpellingWarning(
        'Es mi amigo.',
        { vocabularyId: 1, spellingId: 11 },
        amigo,
      ),
    ).toBe(
      '"amigos" no longer appears in this Example. Pick another spelling?',
    );
  });

  it('warns when the linked spelling is not one of the item’s spellings', () => {
    expect(
      linkSpellingWarning(
        'Son amigos.',
        { vocabularyId: 1, spellingId: 99 },
        amigo,
      ),
    ).toBe(
      'The linked spelling is no longer one of the Spellings of "amigo". Pick another.',
    );
  });

  it('warns that spellings may be incomplete when none appears and there is no spelling', () => {
    expect(
      linkSpellingWarning(
        'Hola.',
        { vocabularyId: 1, spellingId: null },
        amigo,
      ),
    ).toBe(
      'None of the Spellings of "amigo" appear in this Example. Its Spellings may be incomplete.',
    );
  });

  it('stays silent for Cluster and Other structure items with no spelling', () => {
    const cluster = item(
      3,
      'a ver',
      [spelling(30, 'a ver')],
      PartOfSpeech.Cluster,
    );
    const structure = item(
      4,
      'tener que',
      [spelling(40, 'tener que')],
      PartOfSpeech.OtherStructure,
    );
    expect(
      linkSpellingWarning(
        'Hola.',
        { vocabularyId: 3, spellingId: null },
        cluster,
      ),
    ).toBeNull();
    expect(
      linkSpellingWarning(
        'Hola.',
        { vocabularyId: 4, spellingId: null },
        structure,
      ),
    ).toBeNull();
  });

  it('stays silent for a link with no spelling when one of the spellings appears', () => {
    expect(
      linkSpellingWarning(
        'Son amigos.',
        { vocabularyId: 1, spellingId: null },
        amigo,
      ),
    ).toBeNull();
  });

  it('stays silent when the item is unknown', () => {
    expect(
      linkSpellingWarning(
        'Hola.',
        { vocabularyId: 1, spellingId: 11 },
        undefined,
      ),
    ).toBeNull();
  });
});

describe('parseVocabularyLinks', () => {
  it('reads a JSON array of links', () => {
    expect(
      parseVocabularyLinks(
        '[{"vocabularyId":1,"spellingId":11},{"vocabularyId":2,"spellingId":null}]',
      ),
    ).toEqual([
      { vocabularyId: 1, spellingId: 11 },
      { vocabularyId: 2, spellingId: null },
    ]);
  });

  it('reads a blank, malformed or non-array cell as no links', () => {
    expect(parseVocabularyLinks('  ')).toEqual([]);
    expect(parseVocabularyLinks('not json')).toEqual([]);
    expect(parseVocabularyLinks('{"vocabularyId":1}')).toEqual([]);
  });

  it('drops entries that are not links', () => {
    expect(
      parseVocabularyLinks(
        '[1, null, {"vocabularyId":"1","spellingId":null}, {"vocabularyId":2}, {"vocabularyId":3,"spellingId":null}]',
      ),
    ).toEqual([{ vocabularyId: 3, spellingId: null }]);
  });
});

describe('tagMatchedSpelling', () => {
  const ser = item(2, 'ser', [
    createMockSpelling({ id: 20, value: 'es', usageNote: 'Third person' }),
    createMockSpelling({ id: 21, value: 'soy', usageNote: null }),
    createMockSpelling({ id: 22, value: 'eres', usageNote: '   ' }),
  ]);

  it('gives the linked Spelling and its usage note', () => {
    expect(
      tagMatchedSpelling(ser, [
        { vocabularyId: 1, spellingId: 10 },
        { vocabularyId: 2, spellingId: 20 },
      ]),
    ).toEqual({
      kind: 'matched',
      spelling: ser.spellings[0],
      usageNote: 'Third person',
    });
  });

  it('gives no usage note when the Spelling has none or a blank one', () => {
    expect(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 21 }]),
    ).toEqual({ kind: 'matched', spelling: ser.spellings[1], usageNote: null });
    expect(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 22 }]),
    ).toEqual({ kind: 'matched', spelling: ser.spellings[2], usageNote: null });
  });

  it('says so when the link has no spelling', () => {
    expect(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: null }]),
    ).toEqual({ kind: 'noSpelling' });
  });

  it('finds nothing for a spelling the item does not have', () => {
    expect(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 10 }]),
    ).toEqual({ kind: 'notFound' });
  });

  it('finds nothing when the Example does not link the item', () => {
    expect(
      tagMatchedSpelling(ser, [{ vocabularyId: 1, spellingId: 10 }]),
    ).toEqual({ kind: 'notFound' });
  });
});
