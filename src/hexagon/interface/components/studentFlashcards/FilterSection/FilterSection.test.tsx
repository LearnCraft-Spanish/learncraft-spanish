import type { UseCombinedFiltersReturnType } from '@application/units/Filtering/useCombinedFilters';
import type { CourseWithLessons, SkillTag } from '@learncraft-spanish/shared';
import { PreSetQuizPreset } from '@application/units/Filtering/FilterPresets/preSetQuizzes';
import cardStyles from '@interface/components/general/Card/Card.module.scss';
import popoverStyles from '@interface/components/general/Popover/Popover.module.scss';
import { FilterSection } from '@interface/components/studentFlashcards/FilterSection/FilterSection';
import suggestionStyles from '@interface/components/tagFilter/TagSuggestionList/TagSuggestionList.module.scss';
import { SkillType } from '@learncraft-spanish/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import styles from './FilterSection.module.scss';

const course: CourseWithLessons = {
  id: 2,
  name: 'LearnCraft Spanish',
  published: true,
  lessons: [
    { id: 1, lessonNumber: 1, courseName: 'LearnCraft Spanish' },
    { id: 2, lessonNumber: 2, courseName: 'LearnCraft Spanish' },
    { id: 8, lessonNumber: 8, courseName: 'LearnCraft Spanish' },
  ],
};

const otherCourse: CourseWithLessons = {
  id: 3,
  name: 'Essential Spanish',
  published: true,
  lessons: [{ id: 30, lessonNumber: 1, courseName: 'Essential Spanish' }],
};

const postChallengeCourse: CourseWithLessons = {
  id: 5,
  name: 'Post-Challenge Lessons',
  published: true,
  lessons: [
    { id: 50, lessonNumber: 1, courseName: 'Post-Challenge Lessons' },
    { id: 51, lessonNumber: 2, courseName: 'Post-Challenge Lessons' },
  ],
};

const emptyCourse: CourseWithLessons = {
  id: 99,
  name: 'Empty Course',
  published: true,
  lessons: [],
};

const vocabularyTag: SkillTag = {
  type: SkillType.Vocabulary,
  key: 'Vocabulary-1',
  name: 'por',
  descriptor: 'for',
  vocabularyId: 1,
  subcategoryName: 'Prepositions',
  frequency: null,
};

const frequencyTag: SkillTag = {
  type: SkillType.Vocabulary,
  key: 'Vocabulary-500',
  name: 'Essential 500',
  descriptor: 'high frequency',
  vocabularyId: 500,
  subcategoryName: 'Frequency',
  frequency: 42,
};

const idiomTag: SkillTag = {
  type: SkillType.Idiom,
  key: 'Idiom-57',
  name: 'por eso',
  descriptor: 'therefore',
  vocabularyId: 57,
  subcategoryName: 'Adverbs',
  frequency: null,
};

const partOfSpeechTag: SkillTag = {
  type: SkillType.PartOfSpeech,
  key: 'PartOfSpeech-Adverb',
  name: 'Adverb',
  partOfSpeech: 'Adverb',
};

const verbTag: SkillTag = {
  type: SkillType.Verb,
  key: 'Verb-1',
  name: 'ser',
  verbId: 1,
  verbTags: ['copula'],
};

const conjugationTag: SkillTag = {
  type: SkillType.Tag,
  key: 'Tag-Subjunctive present',
  name: 'Subjunctive present',
  tagId: 269,
  tagGroup: 'mood_tense',
  description: 'The present subjunctive: hable, tengas, vivamos.',
};

function createFilter(
  overrides: Partial<UseCombinedFiltersReturnType> = {},
): UseCombinedFiltersReturnType {
  return {
    isAdmin: false,
    filterState: {
      lessonRanges: [],
      excludeSpanglish: false,
      audioOnly: false,
      skillTags: [],
      includeUnpublished: false,
    },
    isLoading: false,
    error: null,
    filterStateWithoutLesson: {
      excludeSpanglish: false,
      audioOnly: false,
      skillTagKeys: [],
      includeUnpublished: false,
    },
    batchUpdateFilterStateWithoutLesson: vi.fn(),
    audioOnly: false,
    updateAudioOnly: vi.fn(),
    excludeSpanglish: false,
    updateExcludeSpanglish: vi.fn(),
    includeUnpublished: false,
    updateIncludeUnpublished: vi.fn(),
    selectedSkillTags: [],
    outOfRangeSkillTagKeys: [],
    addSkillTagToFilters: vi.fn(),
    removeSkillTagFromFilters: vi.fn(),
    bulkUpdateSkillTagKeys: vi.fn(),
    course,
    courseId: course.id,
    updateUserSelectedCourseId: vi.fn(),
    fromLesson: course.lessons[0] ?? null,
    fromLessonNumber: 1,
    updateFromLessonNumber: vi.fn(),
    toLesson: course.lessons[2] ?? null,
    toLessonNumber: 8,
    updateToLessonNumber: vi.fn(),
    skillTagSearch: {
      tagSearchTerm: '',
      tagSuggestions: [],
      updateTagSearchTerm: vi.fn(),
      removeTagFromSuggestions: vi.fn(),
      addTagBackToSuggestions: vi.fn(),
      isLoading: false,
      error: null,
    },
    filterPreset: PreSetQuizPreset.None,
    setFilterPreset: vi.fn(),
    coursesWithLessons: [course, otherCourse],
    ...overrides,
  };
}

function renderSection(
  exampleFilter: UseCombinedFiltersReturnType = createFilter(),
  onResetAll?: () => void,
): UseCombinedFiltersReturnType {
  render(
    <FilterSection exampleFilter={exampleFilter} onResetAll={onResetAll} />,
  );
  return exampleFilter;
}

function scopeControlIds(): string[] {
  const scope = document.querySelector(`.${styles.scope}`);
  expect(scope).not.toBeNull();
  return Array.from(scope!.querySelectorAll('input, select')).map(
    (el) => el.id,
  );
}

async function openLessonList(label: string): Promise<void> {
  await userEvent.click(screen.getByLabelText(label));
}

function listedOptions(): string[] {
  return screen
    .getAllByRole('option')
    .map((option) => option.textContent ?? '');
}

describe('filter section', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the scope header, course identity, and the card options section', () => {
    renderSection();

    expect(
      screen.getByRole('heading', { name: 'Scope · required' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Card options' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reset all filters' }),
    ).toBeInTheDocument();
    expect(screen.getByText('LearnCraft Spanish')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Change course' }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Course')).not.toBeInTheDocument();
    expect(screen.getByLabelText('From lesson')).toHaveValue(
      'Lesson 1 — from the start',
    );
    expect(screen.getByLabelText('Up to lesson')).toHaveValue('Lesson 8');
    expect(scopeControlIds()).toEqual([
      'finder-from-lesson',
      'finder-to-lesson',
    ]);
    expect(
      screen.queryByRole('switch', { name: 'Set a starting lesson' }),
    ).not.toBeInTheDocument();
    expect(
      screen
        .getByRole('button', { name: 'Reset all filters' })
        .closest(`.${styles.inlineAction}`),
    ).not.toBeNull();
    expect(
      screen.getByRole('heading', { name: 'Scope · required' }).className,
    ).toMatch(/regular/);
    expect(
      screen.getByRole('heading', { name: 'Scope · required' }).className,
    ).toMatch(/leadingBody/);
    const searchTab = screen.getByRole('tab', { name: 'Search tags' });
    const presetsTab = screen.getByRole('tab', { name: 'Presets' });
    expect(searchTab).toHaveAttribute('aria-selected', 'true');
    expect(presetsTab).toHaveAttribute('aria-selected', 'false');
    expect(searchTab).toHaveClass(styles.modeTabOn);
    expect(presetsTab).not.toHaveClass(styles.modeTabOn);
    expect(searchTab.closest(`.${styles.modeTabs}`)).not.toBeNull();
    expect(
      screen.queryByRole('button', { name: /Ser\/Estar/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        'No tags applied. Results cover every flashcard in the lesson range.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('One click applies a saved group of tags.'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('switch', { name: 'Exclude Spanglish' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('switch', { name: 'Audio flashcards only' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/any of these tags/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/all of these tags/i)).not.toBeInTheDocument();
  });

  it('lists the real courses behind the change action', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(screen.getByRole('button', { name: 'Change course' }));

    expect(screen.getByLabelText('Course')).toHaveDisplayValue(
      'LearnCraft Spanish',
    );
    expect(
      screen.getByRole('option', { name: 'Essential Spanish' }),
    ).toBeInTheDocument();
  });

  it('falls back to the selected course when the catalog is missing', async () => {
    const user = userEvent.setup();
    renderSection(createFilter({ coursesWithLessons: undefined }));

    await user.click(screen.getByRole('button', { name: 'Change course' }));

    expect(screen.getByLabelText('Course')).toHaveDisplayValue(
      'LearnCraft Spanish',
    );
    expect(
      screen.queryByRole('option', { name: 'Essential Spanish' }),
    ).not.toBeInTheDocument();
  });

  it('falls back to the selected course when the catalog is empty', async () => {
    const user = userEvent.setup();
    renderSection(createFilter({ coursesWithLessons: [] }));

    await user.click(screen.getByRole('button', { name: 'Change course' }));

    expect(screen.getByLabelText('Course')).toHaveDisplayValue(
      'LearnCraft Spanish',
    );
  });

  it('shows the course dropdown and disabled lesson pickers when nothing is selected', () => {
    renderSection(
      createFilter({
        course: null,
        courseId: null,
        fromLesson: null,
        fromLessonNumber: null,
        toLesson: null,
        toLessonNumber: null,
        coursesWithLessons: [],
      }),
    );

    const coursePicker = screen.getByLabelText('Course');
    expect(coursePicker).toHaveDisplayValue('Choose a course');
    expect(coursePicker.querySelectorAll('option')).toHaveLength(1);
    expect(screen.getByLabelText('From lesson')).toBeDisabled();
    expect(screen.getByLabelText('From lesson')).toHaveValue('');
    expect(screen.getByLabelText('Up to lesson')).toBeDisabled();
    expect(screen.getByLabelText('Up to lesson')).toHaveValue('');
    expect(scopeControlIds()).toEqual([
      'finder-course',
      'finder-from-lesson',
      'finder-to-lesson',
    ]);
    expect(
      screen.queryByRole('switch', { name: 'Set a starting lesson' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the from-lesson list closed when the course has no lessons', async () => {
    renderSection(
      createFilter({
        course: emptyCourse,
        courseId: emptyCourse.id,
        fromLesson: null,
        fromLessonNumber: null,
        toLesson: null,
        toLessonNumber: null,
        coursesWithLessons: [emptyCourse],
      }),
    );

    await openLessonList('From lesson');

    expect(screen.getByLabelText('From lesson')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('calls onResetAll without a starting-lesson toggle', async () => {
    const user = userEvent.setup();
    const onResetAll = vi.fn<() => void>();
    const exampleFilter = createFilter({ fromLessonNumber: 8 });
    renderSection(exampleFilter, onResetAll);

    expect(screen.getByLabelText('From lesson')).toHaveValue('Lesson 8');

    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));

    expect(onResetAll).toHaveBeenCalledOnce();
    expect(screen.getByLabelText('From lesson')).toBeInTheDocument();
    expect(
      screen.queryByRole('switch', { name: 'Set a starting lesson' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Search tags' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('does not throw when Reset is clicked without onResetAll', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));

    expect(
      screen.getByRole('button', { name: 'Reset all filters' }),
    ).toBeInTheDocument();
  });

  /**
   * Regression coverage for item 8 (v2-redesign-fix-batch-1, Task 7). The
   * gate (`isAdmin === true`) was already correct; a sighting of the toggle
   * was traced to an account-role artifact (student-admin fixtures /
   * `authAdapter.mock.ts` defaulting `isAdmin: true`), not a code leak.
   * `FilterSection` is the shared component behind both the Flashcard Finder
   * and the Flashcard Manager (see studentFlashcards/README.md), so this one
   * component-level test is the regression guard for both pages — see
   * `FlashcardManager.test.tsx` for the integration-level check that the
   * page threads `exampleFilter.isAdmin` through to this component
   * unmodified. Do not change the gate to "fix" this test.
   */
  it('hides the admin strip for non-admins', () => {
    renderSection();

    expect(screen.queryByText('Admin only')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('switch', {
        name: 'Include unpublished courses and lessons',
      }),
    ).not.toBeInTheDocument();
  });

  it('marks the admin-only badge inside the admin strip', () => {
    renderSection(createFilter({ isAdmin: true }));

    expect(
      screen.getByText('Admin only').closest(`.${styles.adminStrip}`),
    ).not.toBeNull();
  });

  it('lets an admin include unpublished courses and lessons', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({ isAdmin: true });
    renderSection(exampleFilter);

    await user.click(
      screen.getByRole('switch', {
        name: 'Include unpublished courses and lessons',
      }),
    );

    expect(exampleFilter.updateIncludeUnpublished).toHaveBeenCalledWith(true);
  });

  it('updates the selected course from the change action', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter();
    renderSection(exampleFilter);

    await user.click(screen.getByRole('button', { name: 'Change course' }));
    await user.selectOptions(screen.getByLabelText('Course'), '3');

    expect(exampleFilter.updateUserSelectedCourseId).toHaveBeenCalledWith(3);
  });

  it('updates the up-to-lesson with the emphasized control', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter();
    renderSection(exampleFilter);

    await openLessonList('Up to lesson');
    await user.click(screen.getByRole('option', { name: 'Lesson 2' }));

    expect(exampleFilter.updateToLessonNumber).toHaveBeenCalledWith(2);
  });

  it('narrows the from-lesson list by typing and commits on Enter', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter();
    renderSection(exampleFilter);

    const fromLesson = screen.getByRole('combobox', { name: 'From lesson' });
    await user.click(fromLesson);
    await user.keyboard('2');

    expect(listedOptions()).toEqual(['Lesson 2']);
    await user.keyboard('{Enter}');
    expect(exampleFilter.updateFromLessonNumber).toHaveBeenCalledWith(2);
  });

  it('marks only the course starting lesson with the from-the-start suffix', async () => {
    renderSection();

    await openLessonList('From lesson');

    const options = listedOptions();
    expect(options).toContain('Lesson 1 — from the start');
    expect(options).toContain('Lesson 2');
    expect(options).not.toContain('Lesson 2 — from the start');
  });

  it('puts the from-the-start suffix on the prerequisite, not lesson 1', async () => {
    renderSection(
      createFilter({
        course: postChallengeCourse,
        courseId: postChallengeCourse.id,
        fromLessonNumber: -5001,
        toLessonNumber: 2,
        coursesWithLessons: [postChallengeCourse],
      }),
    );

    expect(screen.getByLabelText('From lesson')).toHaveValue(
      'All si1m Lessons (1-20) — from the start',
    );
    await openLessonList('From lesson');

    const options = listedOptions();
    expect(options).toContain('All si1m Lessons (1-20) — from the start');
    expect(options).toContain('Lesson 1');
    expect(options).not.toContain('Lesson 1 — from the start');
  });

  it('lists every up-to-lesson when from is a prerequisite', async () => {
    renderSection(
      createFilter({
        course: postChallengeCourse,
        courseId: postChallengeCourse.id,
        fromLessonNumber: -5001,
        toLessonNumber: 2,
        coursesWithLessons: [postChallengeCourse],
      }),
    );

    await openLessonList('Up to lesson');

    expect(listedOptions()).toEqual(['Lesson 1', 'Lesson 2']);
  });

  it('omits regular from-lessons until an up-to-lesson is chosen', async () => {
    renderSection(
      createFilter({
        toLesson: null,
        toLessonNumber: null,
      }),
    );

    await openLessonList('From lesson');

    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });

  it('filters up-to-lessons to those at or after from', async () => {
    renderSection(createFilter({ fromLessonNumber: 8 }));

    await openLessonList('Up to lesson');

    expect(listedOptions()).toEqual(['Lesson 8']);
  });

  it('filters from-lessons to those at or before up-to', async () => {
    renderSection(createFilter({ toLessonNumber: 2 }));

    await openLessonList('From lesson');

    expect(listedOptions()).toEqual(['Lesson 1 — from the start', 'Lesson 2']);
  });

  it('lists every up-to-lesson when from is unset', async () => {
    renderSection(createFilter({ fromLesson: null, fromLessonNumber: null }));

    await openLessonList('Up to lesson');

    expect(listedOptions()).toEqual(['Lesson 1', 'Lesson 2', 'Lesson 8']);
  });

  it('searches tags and adds a suggestion while keeping the typed search', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 'por',
        tagSuggestions: [vocabularyTag, frequencyTag, idiomTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    renderSection(exampleFilter);

    expect(
      screen.getByRole('option', { name: 'por vocabulary' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Essential 500 vocabulary' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'por vocabulary' }));

    expect(exampleFilter.addSkillTagToFilters).toHaveBeenCalledWith(
      vocabularyTag.key,
    );
    expect(
      exampleFilter.skillTagSearch.removeTagFromSuggestions,
    ).toHaveBeenCalledWith(vocabularyTag.key);
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).not.toHaveBeenCalled();
    expect(
      screen.getByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).toHaveValue('por');
    expect(
      screen.getByRole('option', { name: 'por eso idiom' }),
    ).toBeInTheDocument();
  });

  it('lets a student pick several tags for the same search', async () => {
    const user = userEvent.setup();
    const filter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 'por',
        tagSuggestions: [vocabularyTag, idiomTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    const { rerender } = render(<FilterSection exampleFilter={filter} />);

    await user.click(screen.getByRole('option', { name: 'por vocabulary' }));
    rerender(
      <FilterSection
        exampleFilter={{ ...filter, selectedSkillTags: [vocabularyTag] }}
      />,
    );

    expect(
      screen.queryByRole('option', { name: 'por vocabulary' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'por eso idiom' }));

    expect(filter.addSkillTagToFilters).toHaveBeenNthCalledWith(
      1,
      vocabularyTag.key,
    );
    expect(filter.addSkillTagToFilters).toHaveBeenNthCalledWith(
      2,
      idiomTag.key,
    );
    expect(filter.skillTagSearch.updateTagSearchTerm).not.toHaveBeenCalled();
  });

  it('hides the tag search clear button while the search is empty', () => {
    renderSection();

    expect(
      screen.queryByRole('button', { name: 'Clear tag search' }),
    ).not.toBeInTheDocument();
  });

  it('clears the tag search and returns focus to it', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 'por',
        tagSuggestions: [vocabularyTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    renderSection(exampleFilter);

    await user.click(screen.getByRole('button', { name: 'Clear tag search' }));

    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledOnce();
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledWith();
    expect(
      screen.getByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).toHaveFocus();
    expect(exampleFilter.addSkillTagToFilters).not.toHaveBeenCalled();
  });

  it('shows vocabulary and verb descriptors and labels vocabulary tags as vocabulary', () => {
    const emptyDescriptorTag: SkillTag = {
      type: SkillType.Vocabulary,
      key: 'Vocabulary-empty',
      name: 'sin',
      descriptor: '   ',
      vocabularyId: 9,
      subcategoryName: 'Prepositions',
      frequency: null,
    };
    const emptyVerbTag: SkillTag = {
      type: SkillType.Verb,
      key: 'Verb-empty',
      name: 'haber',
      verbId: 2,
      verbTags: [],
    };
    const multiVerbTag: SkillTag = {
      type: SkillType.Verb,
      key: 'Verb-multi',
      name: 'Poder',
      verbId: 3,
      verbTags: ['direct and indirect', 'Er', 'irreg: stem change'],
    };

    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'a',
          tagSuggestions: [
            vocabularyTag,
            frequencyTag,
            idiomTag,
            partOfSpeechTag,
            multiVerbTag,
            emptyDescriptorTag,
          ],
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    const vocabOption = screen.getByRole('option', { name: 'por vocabulary' });
    expect(vocabOption).toHaveClass(suggestionStyles.suggestionVocabulary);
    expect(vocabOption).toHaveTextContent('for');
    expect(
      vocabOption.querySelector(`.${suggestionStyles.suggestionDescriptor}`),
    ).toHaveTextContent('for');

    const rankedVocab = screen.getByRole('option', {
      name: 'Essential 500 vocabulary',
    });
    expect(rankedVocab).toHaveClass(suggestionStyles.suggestionVocabulary);
    expect(rankedVocab).toHaveTextContent('high frequency');
    // Frequency ranks suggestions; the numeric value and the old "frequency"
    // type label must not appear. Descriptor text may still say "frequency".
    expect(rankedVocab.textContent).not.toContain(
      String(frequencyTag.frequency),
    );
    expect(
      rankedVocab.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('vocabulary');
    expect(
      screen.queryByRole('option', { name: /Essential 500 frequency/i }),
    ).not.toBeInTheDocument();

    const idiomOption = screen.getByRole('option', {
      name: 'por eso idiom',
    });
    expect(idiomOption).toHaveClass(suggestionStyles.suggestionIdiom);
    expect(
      idiomOption.querySelector(`.${suggestionStyles.suggestionDescriptor}`),
    ).toHaveTextContent('therefore');

    const partOfSpeechOption = screen.getByRole('option', {
      name: 'Adverb part of speech',
    });
    expect(partOfSpeechOption).toHaveClass(suggestionStyles.suggestionGroup);
    expect(
      partOfSpeechOption.querySelector(
        `.${suggestionStyles.suggestionDescriptor}`,
      ),
    ).toBeNull();

    const verbOption = screen.getByRole('option', {
      name: 'Poder verb',
    });
    expect(verbOption).toHaveClass(suggestionStyles.suggestionVerb);
    expect(
      verbOption.querySelector(`.${suggestionStyles.suggestionDescriptor}`),
    ).toHaveTextContent('direct and indirect - Er - irreg: stem change');

    const blankDescriptorOption = screen.getByRole('option', {
      name: 'sin vocabulary',
    });
    expect(
      blankDescriptorOption.querySelector(
        `.${suggestionStyles.suggestionDescriptor}`,
      ),
    ).toBeNull();

    cleanup();
    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'hab',
          tagSuggestions: [emptyVerbTag],
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );
    const blankVerbOption = screen.getByRole('option', {
      name: 'haber verb',
    });
    expect(
      blankVerbOption.querySelector(
        `.${suggestionStyles.suggestionDescriptor}`,
      ),
    ).toBeNull();
  });

  it('keeps suggestion order from the search results', () => {
    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'por',
          // Application ranks most-frequent first; FilterSection must not reorder.
          tagSuggestions: [frequencyTag, vocabularyTag, idiomTag],
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveAccessibleName('Essential 500 vocabulary');
    expect(options[1]).toHaveAccessibleName('por vocabulary');
    expect(options[2]).toHaveAccessibleName('por eso idiom');
  });

  it('paints the tag sheet outside the unclipped card without stretching it', () => {
    const extras: SkillTag[] = Array.from({ length: 6 }, (_, index) => ({
      ...conjugationTag,
      key: `Tag-open-${index}`,
      name: `Form ${index}`,
    }));

    const { unmount } = render(
      <FilterSection exampleFilter={createFilter()} />,
    );
    const closedCard = document.querySelector(`.${cardStyles.card}`);
    expect(closedCard).not.toBeNull();
    const closedHeight = (closedCard as HTMLElement).getBoundingClientRect()
      .height;
    unmount();

    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'form',
          tagSuggestions: extras,
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    const options = screen.getAllByRole('option', { name: /Form / });
    const option = options[0];
    const card = option?.closest(`.${cardStyles.card}`);
    const search = option?.closest(`.${styles.tagSearch}`);
    const panel = search?.querySelector(':scope > div > div:last-child');
    const tagsSection = search?.parentElement;
    const optionsSection = card?.querySelector(`.${styles.optionsRow}`);
    expect(options).toHaveLength(6);
    expect(card).not.toBeNull();
    expect(card).toHaveClass(cardStyles.unclipped);
    expect(search).toHaveClass(styles.tagSearchOpen);
    expect(card?.contains(search)).toBe(true);
    expect(tagsSection).not.toBeNull();
    expect(card?.contains(tagsSection ?? null)).toBe(true);
    expect(panel).not.toBeNull();
    expect(panel).toHaveClass(popoverStyles.panel);
    expect(card?.getBoundingClientRect().height).toBe(closedHeight);
    expect(search).toHaveClass(styles.tagSearch);
    expect(optionsSection).not.toBeNull();
    expect(card?.contains(optionsSection ?? null)).toBe(true);
  });

  it('labels suggestion categories for every skill type', () => {
    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'a',
          tagSuggestions: [
            vocabularyTag,
            partOfSpeechTag,
            verbTag,
            conjugationTag,
            idiomTag,
          ],
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    const vocabularyOption = screen.getByRole('option', {
      name: 'por vocabulary',
    });
    const idiomOption = screen.getByRole('option', { name: 'por eso idiom' });
    const partOfSpeechOption = screen.getByRole('option', {
      name: 'Adverb part of speech',
    });
    const verbOption = screen.getByRole('option', { name: 'ser verb' });
    const conjugationOption = screen.getByRole('option', {
      name: 'Subjunctive present conjugation',
    });

    expect(vocabularyOption).toHaveClass(suggestionStyles.suggestionVocabulary);
    expect(idiomOption).toHaveClass(suggestionStyles.suggestionIdiom);
    expect(partOfSpeechOption).toHaveClass(suggestionStyles.suggestionGroup);
    expect(verbOption).toHaveClass(suggestionStyles.suggestionVerb);
    expect(conjugationOption).toHaveClass(
      suggestionStyles.suggestionConjugation,
    );

    // One distinct lowercase label per SkillType — not collapsed/renamed.
    expect(
      vocabularyOption.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('vocabulary');
    expect(
      idiomOption.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('idiom');
    expect(
      partOfSpeechOption.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('part of speech');
    expect(
      verbOption.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('verb');
    expect(
      conjugationOption.querySelector(`.${suggestionStyles.suggestionMeta}`),
    ).toHaveTextContent('conjugation');
    expect(screen.getAllByText('vocabulary')).toHaveLength(1);
    expect(screen.getAllByText('idiom')).toHaveLength(1);
    expect(screen.getAllByText('part of speech')).toHaveLength(1);
    expect(screen.getAllByText('verb')).toHaveLength(1);
    expect(screen.getAllByText('conjugation')).toHaveLength(1);
    expect(screen.queryByText('grammar')).not.toBeInTheDocument();
    expect(screen.queryByText('verb form')).not.toBeInTheDocument();
  });

  it('caps suggestions at six and hides tags that are already applied', () => {
    const extras: SkillTag[] = Array.from({ length: 8 }, (_, index) => ({
      ...conjugationTag,
      key: `Tag-${index}`,
      name: `Form ${index}`,
    }));
    renderSection(
      createFilter({
        selectedSkillTags: [extras[0]],
        skillTagSearch: {
          tagSearchTerm: 'form',
          tagSuggestions: extras,
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    expect(screen.getAllByRole('option', { name: /Form / })).toHaveLength(6);
    expect(
      screen.queryByRole('option', { name: /Form 0/ }),
    ).not.toBeInTheDocument();
  });

  it('says when no tags match the query', () => {
    renderSection(
      createFilter({
        skillTagSearch: {
          tagSearchTerm: 'zzzz',
          tagSuggestions: [],
          updateTagSearchTerm: vi.fn(),
          removeTagFromSuggestions: vi.fn(),
          addTagBackToSuggestions: vi.fn(),
          isLoading: false,
          error: null,
        },
      }),
    );

    expect(screen.getByText('No tags match that.')).toBeInTheDocument();
  });

  it('forwards tag search keystrokes and dismisses the popover without clearing the search', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 've',
        tagSuggestions: [verbTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    renderSection(exampleFilter);
    const tagSearch = screen.getByPlaceholderText(
      'Search tags — vocabulary, idiom, verb…',
    );

    await user.type(tagSearch, 'r');
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledWith(expect.objectContaining({ value: 'ver' }));

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(tagSearch.closest(`.${styles.tagSearch}`)).not.toHaveClass(
      styles.tagSearchOpen,
    );
    expect(tagSearch).toHaveValue('ve');
    expect(
      screen.getByRole('button', { name: 'Clear tag search' }),
    ).toBeInTheDocument();
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledOnce();

    await user.type(tagSearch, 'r');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('keeps the tag search when the student clicks off it, and reopens on focus', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 'por',
        tagSuggestions: [vocabularyTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    renderSection(exampleFilter);
    const tagSearch = screen.getByPlaceholderText(
      'Search tags — vocabulary, idiom, verb…',
    );

    await user.click(screen.getByRole('heading', { name: 'Card options' }));

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(tagSearch).toHaveValue('por');
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).not.toHaveBeenCalled();

    await user.click(tagSearch);

    expect(
      screen.getByRole('option', { name: 'por vocabulary' }),
    ).toBeInTheDocument();
  });

  it('renders applied tags as compact filter tokens', () => {
    renderSection(
      createFilter({
        selectedSkillTags: [vocabularyTag],
      }),
    );

    const chipHost = screen.getByText('por').closest(`.${styles.appliedTag}`);
    expect(
      screen.getByText('por').closest(`.${styles.appliedTags}`),
    ).not.toBeNull();
    expect(chipHost).not.toBeNull();
    expect(chipHost?.querySelector(`.${styles.appliedTagHint}`)).toHaveClass(
      styles.appliedTagHint,
    );
  });

  it('surfaces the shared descriptor on selected tags that have one', () => {
    const multiVerbTag: SkillTag = {
      type: SkillType.Verb,
      key: 'Verb-multi',
      name: 'Poder',
      verbId: 3,
      verbTags: ['direct and indirect', 'Er', 'irreg: stem change'],
    };
    const emptyDescriptorTag: SkillTag = {
      type: SkillType.Vocabulary,
      key: 'Vocabulary-empty',
      name: 'sin',
      descriptor: '   ',
      vocabularyId: 9,
      subcategoryName: 'Prepositions',
      frequency: null,
    };
    const emptyIdiomTag: SkillTag = {
      type: SkillType.Idiom,
      key: 'Idiom-empty',
      name: 'de nada',
      descriptor: '  ',
      vocabularyId: 99,
      subcategoryName: 'Interjections',
      frequency: null,
    };

    renderSection(
      createFilter({
        selectedSkillTags: [
          vocabularyTag,
          multiVerbTag,
          idiomTag,
          partOfSpeechTag,
          conjugationTag,
          emptyDescriptorTag,
          emptyIdiomTag,
        ],
      }),
    );

    const vocabChip = screen
      .getByRole('button', { name: 'Remove por' })
      .closest(`.${styles.appliedTag}`);
    expect(vocabChip).not.toBeNull();
    const vocabHint = vocabChip?.querySelector(`.${styles.appliedTagHint}`);
    expect(vocabHint).toHaveTextContent('for');
    expect(vocabHint).toHaveAttribute('aria-hidden', 'true');

    const verbChip = screen
      .getByRole('button', { name: 'Remove Poder' })
      .closest(`.${styles.appliedTag}`);
    expect(
      verbChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toHaveTextContent('direct and indirect - Er - irreg: stem change');

    const idiomChip = screen
      .getByRole('button', { name: 'Remove por eso' })
      .closest(`.${styles.appliedTag}`);
    expect(
      idiomChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toHaveTextContent('therefore');

    const partOfSpeechChip = screen
      .getByRole('button', { name: 'Remove Adverb' })
      .closest(`.${styles.appliedTag}`);
    expect(
      partOfSpeechChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toBeNull();

    const conjugationChip = screen
      .getByRole('button', { name: 'Remove Subjunctive present' })
      .closest(`.${styles.appliedTag}`);
    expect(
      conjugationChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toHaveTextContent('The present subjunctive: hable, tengas, vivamos.');

    const blankVocabChip = screen
      .getByRole('button', { name: 'Remove sin' })
      .closest(`.${styles.appliedTag}`);
    expect(
      blankVocabChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toBeNull();

    const blankIdiomChip = screen
      .getByRole('button', { name: 'Remove de nada' })
      .closest(`.${styles.appliedTag}`);
    expect(
      blankIdiomChip?.querySelector(`.${styles.appliedTagHint}`),
    ).toBeNull();
  });

  it('clears a single applied tag and the full set', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      selectedSkillTags: [vocabularyTag, partOfSpeechTag],
    });
    renderSection(exampleFilter);

    const clearTags = screen.getByRole('button', { name: 'Clear 2 tags' });
    expect(clearTags.closest(`.${styles.inlineAction}`)).not.toBeNull();
    expect(clearTags).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove por' }));
    expect(exampleFilter.removeSkillTagFromFilters).toHaveBeenCalledWith(
      vocabularyTag.key,
    );
    expect(
      exampleFilter.skillTagSearch.addTagBackToSuggestions,
    ).toHaveBeenCalledWith(vocabularyTag.key);

    await user.click(screen.getByRole('button', { name: 'Clear 2 tags' }));
    expect(exampleFilter.bulkUpdateSkillTagKeys).toHaveBeenCalledWith([]);
    expect(
      exampleFilter.skillTagSearch.addTagBackToSuggestions,
    ).toHaveBeenCalledWith(partOfSpeechTag.key);
  });

  it('switches between search tags and presets tabs', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      skillTagSearch: {
        tagSearchTerm: 'por',
        tagSuggestions: [vocabularyTag],
        updateTagSearchTerm: vi.fn(),
        removeTagFromSuggestions: vi.fn(),
        addTagBackToSuggestions: vi.fn(),
        isLoading: false,
        error: null,
      },
    });
    renderSection(exampleFilter);

    expect(
      screen.getByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Presets' }));

    expect(screen.getByRole('tab', { name: 'Presets' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Presets' })).toHaveClass(
      styles.modeTabOn,
    );
    expect(screen.getByRole('tab', { name: 'Search tags' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(
      screen.queryByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('One click applies a saved group of tags.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Ser\/Estar/ }),
    ).toBeInTheDocument();
    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledWith();

    await user.click(screen.getByRole('tab', { name: 'Search tags' }));

    expect(screen.getByRole('tab', { name: 'Search tags' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      screen.getByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Ser\/Estar/ }),
    ).not.toBeInTheDocument();
  });

  it('opens on the presets tab when a preset is already applied', () => {
    renderSection(
      createFilter({
        filterPreset: PreSetQuizPreset.SerEstar,
      }),
    );

    expect(screen.getByRole('tab', { name: 'Presets' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Presets' })).toHaveClass(
      styles.modeTabOn,
    );
    expect(
      screen.getByRole('button', { name: /Ser\/Estar/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).not.toBeInTheDocument();
  });

  it('returns to the search tags tab when all filters are reset', async () => {
    const user = userEvent.setup();
    const onResetAll = vi.fn<() => void>();
    renderSection(
      createFilter({
        filterPreset: PreSetQuizPreset.SerEstar,
      }),
      onResetAll,
    );

    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));

    expect(onResetAll).toHaveBeenCalledOnce();
    expect(screen.getByRole('tab', { name: 'Search tags' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      screen.getByPlaceholderText('Search tags — vocabulary, idiom, verb…'),
    ).toBeInTheDocument();
  });

  it('applies a preset and clears it when it is already on', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter({
      filterPreset: PreSetQuizPreset.SerEstar,
    });
    renderSection(exampleFilter);

    const serEstar = screen.getByRole('button', { name: /Ser\/Estar/ });
    expect(serEstar).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('1 tag')).toBeInTheDocument();

    await user.click(serEstar);
    expect(exampleFilter.setFilterPreset).toHaveBeenCalledWith(
      PreSetQuizPreset.None,
    );

    await user.click(screen.getByRole('button', { name: /Subjunctives/ }));
    expect(exampleFilter.setFilterPreset).toHaveBeenCalledWith(
      PreSetQuizPreset.Subjunctives,
    );
  });

  it('toggles exclude-Spanglish and audio-only', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter();
    renderSection(exampleFilter);

    await user.click(screen.getByRole('switch', { name: 'Exclude Spanglish' }));
    expect(exampleFilter.updateExcludeSpanglish).toHaveBeenCalledWith(true);

    await user.click(
      screen.getByRole('switch', { name: 'Audio flashcards only' }),
    );
    expect(exampleFilter.updateAudioOnly).toHaveBeenCalledWith(true);
  });

  it('groups Spanglish and audio-only toggles under their own titled card options section', () => {
    renderSection();

    const heading = screen.getByRole('heading', { name: 'Card options' });
    const section = heading.closest(`.${cardStyles.section}`);
    expect(section).not.toBeNull();
    expect(section).toHaveClass(cardStyles.divided);

    const card = section?.closest(`.${cardStyles.card}`);
    expect(card).not.toBeNull();
    // The options section is the last band in the card, so it owns the
    // rounded bottom corners (see FilterSection.module.scss `:last-child`).
    expect(card?.lastElementChild).toBe(section);

    const excludeSpanglish = screen.getByRole('switch', {
      name: 'Exclude Spanglish',
    });
    const audioOnly = screen.getByRole('switch', {
      name: 'Audio flashcards only',
    });
    expect(section?.contains(excludeSpanglish)).toBe(true);
    expect(section?.contains(audioOnly)).toBe(true);
    expect(excludeSpanglish.closest(`.${styles.optionsRow}`)).not.toBeNull();
    expect(audioOnly.closest(`.${styles.optionsRow}`)).not.toBeNull();
  });

  it('forwards tag search keystrokes to the existing updater', async () => {
    const user = userEvent.setup();
    const exampleFilter = createFilter();
    renderSection(exampleFilter);

    const tagSearch = screen.getByPlaceholderText(
      'Search tags — vocabulary, idiom, verb…',
    );
    expect(tagSearch.closest(`.${styles.tagSearch}`)).not.toHaveClass(
      styles.tagSearchOpen,
    );

    await user.type(tagSearch, 'a');

    expect(
      exampleFilter.skillTagSearch.updateTagSearchTerm,
    ).toHaveBeenCalledWith(expect.objectContaining({ value: 'a' }));
  });
});
