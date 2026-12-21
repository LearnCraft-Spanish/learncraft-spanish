import type {
  ExampleVocabularyLink,
  Spelling,
  Vocabulary,
} from '@learncraft-spanish/shared';
import { PartOfSpeech } from '@learncraft-spanish/shared';

/**
 * Matched Spellings: which of a vocabulary item's Spellings an Example's
 * Spanish text contains. See "Matched Spelling" in
 * documentation/DOMAIN_GLOSSARY.md.
 */

/** Parts of speech whose items often have no fixed string in a sentence. */
const SPELLING_EXEMPT_PARTS_OF_SPEECH: ReadonlySet<PartOfSpeech> = new Set([
  PartOfSpeech.Cluster,
  PartOfSpeech.OtherStructure,
]);

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * The pattern for `spelling` as a whole word, or a whole phrase when it has
 * several words, or null when it is blank. A letter, accent mark or digit on
 * either side means it is part of a longer word.
 */
function spellingPattern(spelling: string, flags: string): RegExp | null {
  const words = spelling.normalize('NFC').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return null;
  }
  const phrase = words.map(escapeRegExp).join('\\s+');
  return new RegExp(
    `(?<![\\p{L}\\p{M}\\p{N}])${phrase}(?![\\p{L}\\p{M}\\p{N}])`,
    flags,
  );
}

/**
 * Whether `spelling` appears in `spanish` as a whole word, or as a whole
 * phrase when it has several words. Case is ignored; accents are not
 * (`si` does not match `sí`).
 */
export function spellingAppearsIn(spanish: string, spelling: string): boolean {
  const pattern = spellingPattern(spelling, 'iu');
  return pattern !== null && pattern.test(spanish.normalize('NFC'));
}

/** The item's Spellings that appear in the Spanish text, in their order. */
export function findMatchingSpellings(
  spanish: string,
  spellings: readonly Spelling[],
): Spelling[] {
  return spellings.filter((spelling) =>
    spellingAppearsIn(spanish, spelling.value),
  );
}

/**
 * Whether an item may be linked without a Spelling with no warning: Cluster
 * and Other structure items often have no fixed string in the sentence.
 */
export function isSpellingOptional(vocabulary: Vocabulary): boolean {
  return SPELLING_EXEMPT_PARTS_OF_SPEECH.has(
    vocabulary.subcategory.partOfSpeech,
  );
}

/** How a link's spelling reads in the editor: its value, or "no spelling". */
export function describeLinkSpelling(
  link: ExampleVocabularyLink,
  vocabulary: Vocabulary | undefined,
): string {
  if (link.spellingId === null) {
    return 'no spelling';
  }
  const spelling = vocabulary?.spellings.find((s) => s.id === link.spellingId);
  return spelling ? spelling.value : `spelling ${link.spellingId}`;
}

/** What happens when a person adds an item to an Example. */
export type VocabularyLinkPlan =
  /** The item is already linked; nothing is added. */
  | { kind: 'alreadyLinked'; message: string }
  /** Link the item with this spelling (or none). */
  | { kind: 'link'; link: ExampleVocabularyLink }
  /** Several Spellings appear: the person picks one. */
  | { kind: 'choose'; candidates: Spelling[] };

/**
 * Decide how to link an item to an Example. One link per item: an item that
 * is already linked is refused, with an explanation. Otherwise the item is
 * linked through the one Spelling the sentence contains, or without one if
 * none appears; when several appear, the person chooses.
 */
export function planVocabularyLink(
  spanish: string,
  vocabulary: Vocabulary,
  existingLinks: readonly ExampleVocabularyLink[],
): VocabularyLinkPlan {
  const existing = existingLinks.find(
    (link) => link.vocabularyId === vocabulary.id,
  );
  if (existing) {
    const through =
      existing.spellingId === null
        ? 'with no spelling'
        : `through "${describeLinkSpelling(existing, vocabulary)}"`;
    return {
      kind: 'alreadyLinked',
      message: `This Example already links "${vocabulary.word}" ${through}.`,
    };
  }

  const matches = findMatchingSpellings(spanish, vocabulary.spellings);
  if (matches.length > 1) {
    return { kind: 'choose', candidates: matches };
  }
  return {
    kind: 'link',
    link: {
      vocabularyId: vocabulary.id,
      spellingId: matches.length === 1 ? matches[0].id : null,
    },
  };
}

/**
 * A non-blocking warning for one link, or null. Saving is never blocked:
 * these tell the person the link may need another look.
 *
 * - The linked spelling no longer appears in the sentence (or is no longer
 *   one of the item's Spellings).
 * - No spelling, and none of the item's Spellings appear: they may be
 *   incomplete. Cluster and Other structure items are exempt.
 */
export function linkSpellingWarning(
  spanish: string,
  link: ExampleVocabularyLink,
  vocabulary: Vocabulary | undefined,
): string | null {
  if (!vocabulary) {
    return null;
  }
  if (link.spellingId !== null) {
    const spelling = vocabulary.spellings.find((s) => s.id === link.spellingId);
    if (!spelling) {
      return `The linked spelling is no longer one of the Spellings of "${vocabulary.word}". Pick another.`;
    }
    if (!spellingAppearsIn(spanish, spelling.value)) {
      return `"${spelling.value}" no longer appears in this Example. Pick another spelling?`;
    }
    return null;
  }
  if (isSpellingOptional(vocabulary)) {
    return null;
  }
  if (findMatchingSpellings(spanish, vocabulary.spellings).length > 0) {
    return null;
  }
  return `None of the Spellings of "${vocabulary.word}" appear in this Example. Its Spellings may be incomplete.`;
}

/**
 * Read a links cell (a JSON array of links). Anything that isn't a valid
 * link is dropped; validation reports malformed cells separately.
 */
export function parseVocabularyLinks(value: string): ExampleVocabularyLink[] {
  if (!value.trim()) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is ExampleVocabularyLink =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.vocabularyId === 'number' &&
        (item.spellingId === null || typeof item.spellingId === 'number'),
    );
  } catch {
    return [];
  }
}

/**
 * What a vocabulary tag's details say about the item's Matched Spelling in
 * one Example.
 *
 * - `matched`: the link names one of the item's Spellings. `usageNote` is
 *   that Spelling's note, or null when it has none (or only whitespace).
 * - `noSpelling`: the link has no spelling.
 * - `notFound`: the Example has no link for the item, or its spelling is not
 *   one of the item's Spellings (the editor flags those separately).
 *
 * One Spelling per link today; lcs-ops#35 may allow several per item.
 */
export type TagMatchedSpelling =
  | { kind: 'matched'; spelling: Spelling; usageNote: string | null }
  | { kind: 'noSpelling' }
  | { kind: 'notFound' };

/** The Matched Spelling an Example's links give one vocabulary item. */
export function tagMatchedSpelling(
  vocabulary: Vocabulary,
  links: readonly ExampleVocabularyLink[],
): TagMatchedSpelling {
  const link = links.find((l) => l.vocabularyId === vocabulary.id);
  if (!link) {
    return { kind: 'notFound' };
  }
  if (link.spellingId === null) {
    return { kind: 'noSpelling' };
  }
  const spelling = vocabulary.spellings.find((s) => s.id === link.spellingId);
  if (!spelling) {
    return { kind: 'notFound' };
  }
  const usageNote = spelling.usageNote?.trim() ? spelling.usageNote : null;
  return { kind: 'matched', spelling, usageNote };
}

/** A piece of an Example's Spanish text, and the Spelling it shows, if any. */
export interface SentenceSegment {
  text: string;
  /** The id of the Spelling this piece is, or null for the text between. */
  spellingId: number | null;
}

/**
 * Split the Spanish text into pieces, marking each place one of `spellings`
 * appears (by the same rules as `spellingAppearsIn`), so they can be
 * highlighted. Where two Spellings overlap, the one that starts first wins,
 * then the longer one. Joining the pieces gives back the text.
 */
export function segmentSentenceBySpellings(
  spanish: string,
  spellings: readonly Spelling[],
): SentenceSegment[] {
  const text = spanish.normalize('NFC');
  const matches: { start: number; end: number; spellingId: number }[] = [];
  for (const spelling of spellings) {
    const pattern = spellingPattern(spelling.value, 'giu');
    if (!pattern) continue;
    for (const match of text.matchAll(pattern)) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        spellingId: spelling.id,
      });
    }
  }
  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  const segments: SentenceSegment[] = [];
  let position = 0;
  for (const match of matches) {
    if (match.start < position) continue; // overlaps an earlier match
    if (match.start > position) {
      segments.push({
        text: text.slice(position, match.start),
        spellingId: null,
      });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      spellingId: match.spellingId,
    });
    position = match.end;
  }
  if (position < text.length) {
    segments.push({ text: text.slice(position), spellingId: null });
  }
  return segments;
}
