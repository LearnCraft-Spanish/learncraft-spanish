import type { SentenceSegment } from '@domain/functions/matchedSpelling';
import type { ColumnDefinition, TableRow } from '@domain/PasteTable';
import type { ValidationState } from '@domain/PasteTable/validationTypes';
import type { EditableTableUseCaseProps } from '@interface/components/EditableTable/types';
import type {
  ExampleTechnical,
  ExampleVocabularyLink,
  Spelling,
  UpdateExampleCommand,
  Vocabulary,
} from '@learncraft-spanish/shared';
import { useSelectedExamplesContext } from '@application/coordinators/hooks/useSelectedExamplesContext';
import { useExampleMutations } from '@application/queries/ExampleQueries/useExampleMutations';
import { useExamplesToEditQuery } from '@application/queries/ExampleQueries/useExamplesToEditQuery';
import { useEditTableState } from '@application/units/pasteTable';
import { useTableValidation } from '@application/units/pasteTable/hooks';
import useVocabulary from '@application/units/useVocabulary';
import { normalizeError } from '@application/utils/queryUtils';
import {
  linkSpellingWarning,
  parseVocabularyLinks,
  planVocabularyLink,
  segmentSentenceBySpellings,
} from '@domain/functions/matchedSpelling';
import {
  mapTableRowToDomain,
  normalizeRowCells,
} from '@domain/PasteTable/functions';
import { generateAudioUrls } from '@domain/PasteTable/functions/audioUrlAdapter';
import { validateEntity } from '@domain/PasteTable/functions/entityValidation';
import {
  mapDomainToTableRows,
  mapTableRowsToDomain,
} from '@domain/PasteTable/functions/mappers';
import {
  exampleVocabularyLinkSchema,
  updateExampleCommandSchema,
} from '@learncraft-spanish/shared';
import { useCallback, useMemo, useState } from 'react';
import { z } from 'zod';

// ============================================================================
// Example Edit Row - use-case specific type and mappers
// ============================================================================

/**
 * Table row type for editing examples
 * Uses hasAudio boolean instead of two separate URL fields for editing
 * Includes audio URLs for playback (derived/display-only)
 */
export interface ExampleEditRow extends Record<string, unknown> {
  id: number;
  spanish: string;
  english: string;
  hasAudio: boolean;
  spanishAudio?: string; // For audio playback (derived, display-only)
  englishAudio?: string; // For audio playback (derived, display-only)
  /** Every vocabulary link, each with its Matched Spelling (or null). */
  relatedVocabulary: ExampleVocabularyLink[];
  vocabularyComplete: boolean;
}

/**
 * Compute spanglish status from spanish text
 * Spanglish is true if the text contains one or more asterisks (*)
 */
function computeSpanglish(spanish: string): boolean {
  return spanish.includes('*');
}

/**
 * Compute derived fields for a row based on current cell values
 * Pure function that computes audio URLs and spanglish from row data
 */
function computeDerivedFields(row: { cells: Record<string, string> }): {
  spanishAudio: string;
  englishAudio: string;
  spanglish: string;
} {
  const domainId = Number(row.cells.id);
  const hasAudio = row.cells.hasAudio === 'true';
  const spanish = row.cells.spanish || '';

  // Compute audio URLs from hasAudio boolean
  const audioUrls = generateAudioUrls(hasAudio, domainId);

  // Compute spanglish from spanish text (contains asterisks)
  const spanglish = computeSpanglish(spanish);

  return {
    spanishAudio: audioUrls.spanishAudioLa,
    englishAudio: audioUrls.englishAudio,
    spanglish: String(spanglish),
  };
}

/**
 * Map ExampleTechnical to ExampleEditRow
 *
 * Derives:
 * - hasAudio: true if both audio URLs exist
 * - spanishAudio/englishAudio: Generated from hasAudio using generateAudioUrls
 * - spanglish: Computed from spanish text (contains asterisks)
 */
function mapExampleToEditRow(example: ExampleTechnical): ExampleEditRow {
  const hasAudio = !!(example.spanishAudio && example.englishAudio);
  const audioUrls = generateAudioUrls(hasAudio, example.id);
  // The links, not `example.vocabulary`: each link carries its Matched
  // Spelling, which saving must send back.
  const relatedVocabulary = example.vocabularyLinks.map(
    ({ vocabularyId, spellingId }) => ({ vocabularyId, spellingId }),
  );

  return {
    id: example.id,
    spanish: example.spanish,
    english: example.english,
    hasAudio,
    // Audio URLs are derived from hasAudio boolean
    spanishAudio: audioUrls.spanishAudioLa,
    englishAudio: audioUrls.englishAudio,
    relatedVocabulary,
    vocabularyComplete: example.vocabularyComplete,
  };
}

/**
 * Map ExampleEditRow back to UpdateExampleCommand
 *
 * Note: `row.id` here is the domain entity ID (number), not the table row ID (string).
 * The table system's `mapTableRowsToDomain` extracts the domain ID from `row.cells.id`
 * and converts it to the appropriate type, so `dirtyData` contains domain entities.
 */
function mapEditRowToUpdateCommand(
  row: Partial<ExampleEditRow>,
): UpdateExampleCommand {
  if (!row.id) {
    throw new Error('Row ID is required to update example');
  }

  const exampleId = Number(row.id);
  const audioUrls = generateAudioUrls(row.hasAudio ?? false, exampleId);

  return {
    exampleId,
    spanish: row.spanish,
    english: row.english,
    spanishAudio: audioUrls.spanishAudioLa,
    englishAudio: audioUrls.englishAudio,
    // Always the full link list, spellingId: null included. The API reads a
    // missing list as "no links" and deletes them all.
    relatedVocabulary: row.relatedVocabulary ?? [],
    vocabularyComplete: row.vocabularyComplete,
  };
}

/** One vocabulary link of an Example, ready to show. */
export interface VocabularyLinkView {
  vocabularyId: number;
  /** The Matched Spelling's id, or null for "no spelling". */
  spellingId: number | null;
  /** Undefined when the item is not in the vocabulary list. */
  vocabulary: Vocabulary | undefined;
  /** The Spellings the person can switch the link to. */
  spellingOptions: Spelling[];
  /** The link's spelling is not one of the item's Spellings. */
  hasUnknownSpelling: boolean;
  /** A non-blocking warning about the link's spelling, or null. */
  warning: string | null;
}

/** One Example row's vocabulary links. */
export interface RowVocabularyLinks {
  links: VocabularyLinkView[];
  vocabularyIds: number[];
  /** A spelling choice waiting on the person, for this row */
  pendingChoice: PendingSpellingChoice | null;
  /** Why the item the person tried to add to this row was not added */
  notice: string | null;
}

/** Several Spellings appear in the sentence: the person picks one. */
export interface PendingSpellingChoice {
  rowId: string;
  vocabularyId: number;
  word: string;
  candidates: Spelling[];
  /** The Example's Spanish text, each candidate's place in it marked */
  sentence: SentenceSegment[];
}

/** An explanation of why a vocabulary item was not added. */
interface VocabularyLinkNotice {
  rowId: string;
  message: string;
}

/** Linking vocabulary to Examples, each link through its Matched Spelling. */
export interface ExampleVocabularyLinksApi {
  vocabularyList: Vocabulary[];
  /** Keyed by table row id. */
  linksByRowId: Record<string, RowVocabularyLinks>;
  addVocabulary: (rowId: string, vocabularyId: number) => void;
  removeVocabulary: (rowId: string, vocabularyId: number) => void;
  setLinkSpelling: (
    rowId: string,
    vocabularyId: number,
    spellingId: number | null,
  ) => void;
  chooseSpelling: (spellingId: number) => void;
  cancelSpellingChoice: () => void;
  dismissLinkNotice: () => void;
}

/**
 * Return type for the useExampleEditor hook
 */
export interface UseExampleEditorResult {
  /** Pre-composed table props - satisfies EditableTableUseCaseProps contract */
  tableProps: EditableTableUseCaseProps;
  /** Error from save operation, if any */
  saveError: Error | null;
  /** Handlers to track audio load success/failure */
  audioErrorHandlers: {
    onAudioError: (rowId: string, columnId: string) => void;
    onAudioSuccess: (rowId: string, columnId: string) => void;
  };
  /** Vocabulary links and their Matched Spellings */
  vocabularyLinks: ExampleVocabularyLinksApi;
}

/**
 * Schema for validating example edit rows
 * Derived from updateExampleCommandSchema, adapted for table UI:
 * - Renames exampleId -> id
 * - Replaces audio URL fields with hasAudio boolean
 * - Makes vocabularyComplete required (has default in UI)
 *
 */
const exampleEditRowSchema = updateExampleCommandSchema
  .omit({
    exampleId: true,
    spanishAudio: true,
    englishAudio: true,
    relatedVocabulary: true,
    vocabularyComplete: true,
  })
  .extend({
    id: z.coerce.number(),
    spanish: z.string().min(1, 'Spanish text is required'),
    english: z.string().min(1, 'English translation is required'),
    hasAudio: z.coerce.boolean(),
    relatedVocabulary: z.array(exampleVocabularyLinkSchema),
    vocabularyComplete: z.coerce.boolean(),
  });

/**
 * Column definitions for the example edit table
 *
 * These definitions control:
 * - Data types and validation (via rowSchema)
 * - Editability (editable: false = read-only)
 * - Display behavior (derived: true = computed/display-only)
 *
 * Note: Custom cell rendering (e.g., AudioPlaybackCell for audio columns) is
 * handled in the interface layer (ExampleEditor component) via the renderCell
 * function. The column definitions here mark audio columns as 'derived' to
 * indicate they're display-only, but the actual component selection happens
 * in the interface layer based on column.id.
 */
const exampleEditColumns: ColumnDefinition[] = [
  { id: 'id', type: 'read-only', editable: false },
  { id: 'spanish', type: 'textarea', required: true },
  { id: 'english', type: 'textarea', required: true },
  { id: 'hasAudio', type: 'boolean' },
  { id: 'spanishAudio', type: 'text', editable: false, derived: true },
  { id: 'englishAudio', type: 'text', editable: false, derived: true },
  { id: 'relatedVocabulary', type: 'custom', editable: false, derived: true },
  { id: 'vocabularyComplete', type: 'boolean' },
];

/**
 * The validation error for a relatedVocabulary cell, or null. Empty means
 * no links.
 */
function relatedVocabularyCellError(value: string): string | null {
  if (!value.trim()) {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return 'Invalid format: must be a valid array';
  }
  if (!Array.isArray(parsed)) {
    return 'Related vocabulary must be an array';
  }
  if (
    !parsed.every((item) => exampleVocabularyLinkSchema.safeParse(item).success)
  ) {
    return 'Each link needs a vocabulary id and a spelling id or null';
  }
  const vocabularyIds = parsed.map(
    (item: ExampleVocabularyLink) => item.vocabularyId,
  );
  if (new Set(vocabularyIds).size !== vocabularyIds.length) {
    return 'A vocabulary item can be linked only once';
  }
  return null;
}

/**
 * Use case hook for editing examples using a paste table
 *
 * Features:
 * - Edit existing examples in a table format
 * - Single hasAudio boolean instead of two URL fields
 * - Dirty state tracking
 * - Validation
 * - Save dirty changes to server
 */
export function useExampleEditor(): UseExampleEditorResult {
  // State for save operation
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);
  // Track audio errors by row/column so we can block save
  const [audioErrors, setAudioErrors] = useState<Map<string, Set<string>>>(
    () => new Map(),
  );

  const { selectedExampleIds } = useSelectedExamplesContext();

  const { examples: examplesToEdit, isLoading: isLoadingExamplesToEdit } =
    useExamplesToEditQuery(selectedExampleIds);

  const { updateExamples } = useExampleMutations();

  const { vocabulary: vocabularyList } = useVocabulary();

  // Several Spellings appear for an item being added: wait for the person
  const [pendingSpellingChoice, setPendingSpellingChoice] =
    useState<PendingSpellingChoice | null>(null);
  // Why the last item the person tried to add was not added
  const [linkNotice, setLinkNotice] = useState<VocabularyLinkNotice | null>(
    null,
  );

  // 1. Source data is always true and fresh (from server)
  // Map source examples to edit rows with initial derived field computation
  const sourceData = useMemo(
    () => examplesToEdit?.map(mapExampleToEditRow) ?? [],
    [examplesToEdit],
  );

  // 2. Map domain → table before calling state hook
  const sourceRows = useMemo(
    () => mapDomainToTableRows(sourceData, exampleEditColumns, 'id'),
    [sourceData],
  );

  // 3. Compute derived fields function - computes from current cell values
  // This ensures derived fields stay in sync with current row values (source + user edits)
  const computeDerivedFieldsForRow = useCallback(
    (row: { cells: Record<string, string> }): Record<string, string> => {
      const computedFields = computeDerivedFields(row);
      return computedFields;
    },
    [],
  );

  // 4. Use edit table state hook (focused on state only - no mapping, no validation)
  const editTableState = useEditTableState({
    sourceRows,
    columns: exampleEditColumns,
    computeDerivedFields: computeDerivedFieldsForRow,
  });

  // 5. Compose validation explicitly: normalize → map → validate (domain-side)
  const validateRow = useCallback(
    (row: TableRow) => {
      // 1. Normalize strings
      const normalized = normalizeRowCells(row.cells, exampleEditColumns);

      // 2. Map to domain entity (typed)
      const domainEntity = mapTableRowToDomain<ExampleEditRow>(
        { ...row, cells: normalized },
        exampleEditColumns,
      );

      // 3. Validate domain entity (typed validation)
      const result = validateEntity(domainEntity, exampleEditRowSchema);
      return result.errors;
    },
    [], // exampleEditColumns and exampleEditRowSchema are constants
  );

  // 6. Base validation (focused unit)
  const baseValidation = useTableValidation({
    rows: editTableState.data.rows,
    validateRow,
  });

  const registerAudioError = useCallback((rowId: string, columnId: string) => {
    setAudioErrors((prev) => {
      const next = new Map(prev);
      const existing = next.get(rowId) ?? new Set<string>();
      existing.add(columnId);
      next.set(rowId, existing);
      return next;
    });
  }, []);

  const clearAudioError = useCallback((rowId: string, columnId: string) => {
    setAudioErrors((prev) => {
      const next = new Map(prev);
      const existing = next.get(rowId);
      if (existing) {
        existing.delete(columnId);
        if (existing.size === 0) {
          next.delete(rowId);
        } else {
          next.set(rowId, existing);
        }
      }
      return next;
    });
  }, []);

  // 7. Merge validation: base validation + custom validation (audio, relatedVocabulary)
  const mergedValidationState: ValidationState = useMemo(() => {
    const mergedErrors: Record<string, Record<string, string>> = {
      ...baseValidation.validationState.errors,
    };

    const rowsWithAudio = new Set(
      editTableState.data.rows
        .filter((row) => String(row.cells.hasAudio).toLowerCase() === 'true')
        .map((row) => row.id),
    );

    let hasAudioErrors = false;

    audioErrors.forEach((columnIds, rowId) => {
      if (!rowsWithAudio.has(rowId)) {
        return;
      }
      if (!mergedErrors[rowId]) mergedErrors[rowId] = {};
      columnIds.forEach((columnId) => {
        mergedErrors[rowId][columnId] = 'Audio failed to load';
        hasAudioErrors = true;
      });
    });

    // Custom validation for relatedVocabulary: a JSON array of links, at
    // most one per vocabulary item
    let hasRelatedVocabularyErrors = false;
    editTableState.data.rows.forEach((row) => {
      const error = relatedVocabularyCellError(
        row.cells.relatedVocabulary || '',
      );
      if (error) {
        if (!mergedErrors[row.id]) mergedErrors[row.id] = {};
        mergedErrors[row.id].relatedVocabulary = error;
        hasRelatedVocabularyErrors = true;
      }
    });

    return {
      isValid:
        baseValidation.validationState.isValid &&
        !hasAudioErrors &&
        !hasRelatedVocabularyErrors,
      errors: mergedErrors,
    };
  }, [audioErrors, editTableState.data.rows, baseValidation.validationState]);

  // 8. Handle applying changes - get dirty rows, map to domain, then save
  const handleApplyChanges = useCallback(async () => {
    // Check validation before proceeding
    if (Object.keys(mergedValidationState.errors).length > 0) {
      throw new Error('validation failed');
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      // Get dirty rows from state
      const dirtyRows = editTableState.getDirtyRows();

      // Map table → domain
      const dirtyData = mapTableRowsToDomain<ExampleEditRow>(
        dirtyRows,
        exampleEditColumns,
      );

      // Map to update commands
      // Derived fields (audio URLs) are computed here from hasAudio
      const updateCommands = dirtyData.map((row) =>
        mapEditRowToUpdateCommand(row),
      );

      // Call the mutation to save changes
      await updateExamples(updateCommands);
    } catch (err) {
      const error = normalizeError(err);
      setSaveError(error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [
    mergedValidationState.errors,
    editTableState,
    updateExamples,
    // exampleEditColumns is a constant, not a dependency
  ]);

  // 9. Vocabulary links. Each link records its Matched Spelling: which of the
  // item's Spellings the Spanish text contains.
  const vocabularyById = useMemo(() => {
    const byId = new Map<number, Vocabulary>();
    // The examples carry their own items, in case the full list hasn't loaded
    examplesToEdit?.forEach((example) =>
      example.vocabulary.forEach((item) => byId.set(item.id, item)),
    );
    vocabularyList.forEach((item) => byId.set(item.id, item));
    return byId;
  }, [examplesToEdit, vocabularyList]);

  const linksByRowId = useMemo(() => {
    const byRow: Record<string, RowVocabularyLinks> = {};
    editTableState.data.rows.forEach((row) => {
      const spanish = row.cells.spanish || '';
      const links = parseVocabularyLinks(row.cells.relatedVocabulary || '');
      byRow[row.id] = {
        vocabularyIds: links.map((link) => link.vocabularyId),
        links: links.map((link) => {
          const vocabulary = vocabularyById.get(link.vocabularyId);
          const spellingOptions = vocabulary?.spellings ?? [];
          return {
            vocabularyId: link.vocabularyId,
            spellingId: link.spellingId,
            vocabulary,
            spellingOptions,
            hasUnknownSpelling:
              link.spellingId !== null &&
              !spellingOptions.some((s) => s.id === link.spellingId),
            warning: linkSpellingWarning(spanish, link, vocabulary),
          };
        }),
        pendingChoice:
          pendingSpellingChoice?.rowId === row.id
            ? pendingSpellingChoice
            : null,
        notice: linkNotice?.rowId === row.id ? linkNotice.message : null,
      };
    });
    return byRow;
  }, [
    editTableState.data.rows,
    vocabularyById,
    pendingSpellingChoice,
    linkNotice,
  ]);

  const { updateCell } = editTableState;
  const rows = editTableState.data.rows;

  /** Apply a change to one row's links and write them back to its cell. */
  const updateRowLinks = useCallback(
    (
      rowId: string,
      change: (links: ExampleVocabularyLink[]) => ExampleVocabularyLink[],
    ) => {
      const row = rows.find((r) => r.id === rowId);
      if (!row) return;
      const links = parseVocabularyLinks(row.cells.relatedVocabulary || '');
      updateCell(rowId, 'relatedVocabulary', JSON.stringify(change(links)));
    },
    [rows, updateCell],
  );

  const addVocabulary = useCallback(
    (rowId: string, vocabularyId: number) => {
      const row = rows.find((r) => r.id === rowId);
      if (!row) return;
      setPendingSpellingChoice(null);
      setLinkNotice(null);
      const links = parseVocabularyLinks(row.cells.relatedVocabulary || '');
      const vocabulary = vocabularyById.get(vocabularyId);
      if (!vocabulary) {
        // Not in the list, so its Spellings are unknown: link without one,
        // unless it is already linked
        if (!links.some((link) => link.vocabularyId === vocabularyId)) {
          updateRowLinks(rowId, (current) => [
            ...current,
            { vocabularyId, spellingId: null },
          ]);
        }
        return;
      }
      const plan = planVocabularyLink(
        row.cells.spanish || '',
        vocabulary,
        links,
      );
      switch (plan.kind) {
        case 'alreadyLinked':
          setLinkNotice({ rowId, message: plan.message });
          return;
        case 'choose':
          setPendingSpellingChoice({
            rowId,
            vocabularyId,
            word: vocabulary.word,
            candidates: plan.candidates,
            sentence: segmentSentenceBySpellings(
              row.cells.spanish || '',
              plan.candidates,
            ),
          });
          return;
        case 'link':
          updateRowLinks(rowId, (current) => [...current, plan.link]);
      }
    },
    [rows, vocabularyById, updateRowLinks],
  );

  const removeVocabulary = useCallback(
    (rowId: string, vocabularyId: number) => {
      updateRowLinks(rowId, (links) =>
        links.filter((link) => link.vocabularyId !== vocabularyId),
      );
    },
    [updateRowLinks],
  );

  const setLinkSpelling = useCallback(
    (rowId: string, vocabularyId: number, spellingId: number | null) => {
      updateRowLinks(rowId, (links) =>
        links.map((link) =>
          link.vocabularyId === vocabularyId
            ? { vocabularyId, spellingId }
            : link,
        ),
      );
    },
    [updateRowLinks],
  );

  const chooseSpelling = useCallback(
    (spellingId: number) => {
      if (!pendingSpellingChoice) return;
      const { rowId, vocabularyId } = pendingSpellingChoice;
      setPendingSpellingChoice(null);
      updateRowLinks(rowId, (links) =>
        links.some((link) => link.vocabularyId === vocabularyId)
          ? links
          : [...links, { vocabularyId, spellingId }],
      );
    },
    [pendingSpellingChoice, updateRowLinks],
  );

  const cancelSpellingChoice = useCallback(() => {
    setPendingSpellingChoice(null);
  }, []);

  const dismissLinkNotice = useCallback(() => {
    setLinkNotice(null);
  }, []);

  const { discardChanges } = editTableState;
  const handleDiscard = useCallback(() => {
    setPendingSpellingChoice(null);
    setLinkNotice(null);
    discardChanges();
  }, [discardChanges]);

  const vocabularyLinks = useMemo<ExampleVocabularyLinksApi>(
    () => ({
      vocabularyList,
      linksByRowId,
      addVocabulary,
      removeVocabulary,
      setLinkSpelling,
      chooseSpelling,
      cancelSpellingChoice,
      dismissLinkNotice,
    }),
    [
      vocabularyList,
      linksByRowId,
      addVocabulary,
      removeVocabulary,
      setLinkSpelling,
      chooseSpelling,
      cancelSpellingChoice,
      dismissLinkNotice,
    ],
  );

  // 10. Compose table props before returning (following codebase pattern)
  const tableProps = useMemo<EditableTableUseCaseProps>(
    () => ({
      rows: editTableState.data.rows,
      columns: editTableState.data.columns,
      dirtyRowIds: editTableState.dirtyRowIds,
      validationErrors: mergedValidationState.errors,
      onCellChange: editTableState.updateCell,
      onPaste: editTableState.handlePaste,
      setActiveCellInfo: editTableState.setActiveCellInfo,
      clearActiveCellInfo: editTableState.clearActiveCellInfo,
      hasUnsavedChanges: editTableState.hasUnsavedChanges,
      onSave: handleApplyChanges,
      onDiscard: handleDiscard,
      isSaving,
      isLoading: isLoadingExamplesToEdit,
      isValid: mergedValidationState.isValid,
    }),
    [
      editTableState.data.rows,
      editTableState.data.columns,
      editTableState.dirtyRowIds,
      editTableState.updateCell,
      editTableState.handlePaste,
      editTableState.setActiveCellInfo,
      editTableState.clearActiveCellInfo,
      editTableState.hasUnsavedChanges,
      handleDiscard,
      handleApplyChanges,
      mergedValidationState.errors,
      mergedValidationState.isValid,
      isSaving,
      isLoadingExamplesToEdit,
    ],
  );

  return {
    tableProps,
    saveError,
    audioErrorHandlers: {
      onAudioError: registerAudioError,
      onAudioSuccess: clearAudioError,
    },
    vocabularyLinks,
  };
}
