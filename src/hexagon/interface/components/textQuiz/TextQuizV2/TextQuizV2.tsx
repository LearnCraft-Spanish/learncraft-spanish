import type { FlashcardForDisplay } from '@domain/quizzing';
import type { SrsDifficulty } from '@domain/srs';
import type { CardAudioHandle } from '@interface/components/textQuiz/CardAudioButton';
import type {
  QuizCardDrag,
  QuizCardFace,
} from '@interface/components/textQuiz/QuizCard';
import type { TextQuizV2Props } from '@interface/components/textQuiz/TextQuizV2/TextQuizV2.types';
import type { JSX } from 'react';
import { tagMatchedSpelling } from '@domain/functions/matchedSpelling';
import { orderVocabularyByAppearance } from '@domain/functions/orderVocabularyByAppearance';
import { KeyboardHints } from '@interface/components/textQuiz/KeyboardHints';
import { QuizCard } from '@interface/components/textQuiz/QuizCard';
import { QuizCardStage } from '@interface/components/textQuiz/QuizCardStage';
import { QuizDock } from '@interface/components/textQuiz/QuizDock';
import { QuizProgressHeader } from '@interface/components/textQuiz/QuizProgressHeader';
import { TallyPill } from '@interface/components/textQuiz/TallyPill';
import { WordChips } from '@interface/components/textQuiz/WordChips';
import { WordPanel } from '@interface/components/textQuiz/WordPanel';
import { WordPanelModal } from '@interface/components/textQuiz/WordPanelModal';
import { useMediaQuery } from '@interface/hooks/useMediaQuery';
import { useQuizCardMotion } from '@interface/hooks/useQuizCardMotion';
import { useQuizKeyboardShortcuts } from '@interface/hooks/useQuizKeyboardShortcuts';
import { useEffect, useRef, useState } from 'react';
import styles from './TextQuizV2.module.scss';

const INTERACTIVE_TAGS = new Set([
  'BUTTON',
  'A',
  'INPUT',
  'TEXTAREA',
  'SELECT',
]);

const TEXT_ENTRY_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/** True while focus sits on a native control that already owns Space. */
function isFocusOnNativeControl(): boolean {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return false;
  }
  return INTERACTIVE_TAGS.has(active.tagName);
}

function noop(): void {}

/**
 * Question face of a card that is not the live one: the previous card while
 * it is pulled back onto the deck, or the next card while the live card is
 * leaving. The stage owns when it is mounted.
 */
function IncomingQuestionCard({
  question,
}: {
  question: QuizCardFace;
}): JSX.Element {
  return (
    <div className={styles.incomingPlate} aria-hidden="true">
      <QuizCard
        srs={false}
        answerShowing={false}
        promptFace={question}
        answerFace={question}
        audioUrl={null}
        showHelpButton={false}
        helpOpen={false}
        onToggleHelp={noop}
        hintText=""
        onFlip={noop}
        interactionLocked
      />
    </div>
  );
}

/** True while focus sits in a field where arrow keys move the caret. */
function isFocusOnTextEntry(): boolean {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return false;
  }
  return TEXT_ENTRY_TAGS.has(active.tagName) || active.isContentEditable;
}

/**
 * The v2 text quiz screen. Composes the progress header, the card, the dock,
 * and the desktop keyboard legend. `srs` reaches `QuizDock`, `TallyPill`,
 * and `QuizCard` — the card only uses it to gate swipe-to-grade.
 *
 * Owns which vocabulary chip is selected: that is local visual state, not
 * business state, so it lives here rather than in the application layer.
 */
export function TextQuizV2({
  srs,
  eyebrow,
  subtitle,
  exampleNumber,
  quizLength,
  quizExample,
  upcomingQuestion = null,
  answerShowing,
  toggleAnswer,
  getHelpIsOpen,
  setGetHelpIsOpen,
  vocabInfoHook,
  addPendingRemoveProps,
  onPrevious,
  onNext,
  onGrade,
  tallies,
  onExit,
}: TextQuizV2Props): JSX.Element {
  const [selectedWordId, setSelectedWordId] = useState<number | null>(null);
  /* Below the desktop breakpoint a selected word opens `WordPanelModal`
   * instead of the chip-anchored panel — in-flow, the panel was cramped
   * into the card's own scroll region. */
  const isMobile = useMediaQuery('(max-width: 768px)');
  const keyboardShortcuts = useQuizKeyboardShortcuts();
  // Visual phases only. Commits stay the callbacks this screen already owned.
  const motion = useQuizCardMotion();
  const audioControlRef = useRef<CardAudioHandle | null>(null);
  const faceCacheRef = useRef(new Map<number, FlashcardForDisplay>());
  const exitDragRef = useRef<QuizCardDrag | null>(null);

  // A new card can never carry over the previous one's chip selection, even
  // if the caller navigates by some path other than `onPrevious`/`onNext`.
  useEffect(() => {
    setSelectedWordId(null);
  }, [exampleNumber]);

  useEffect(() => {
    if (quizExample) {
      faceCacheRef.current.set(exampleNumber, quizExample);
    }
  }, [exampleNumber, quizExample]);

  function closeHelpAndClearWord(): void {
    setGetHelpIsOpen(false);
    setSelectedWordId(null);
  }

  function handleFlip(): void {
    if (motion.isAnimating) {
      return;
    }
    closeHelpAndClearWord();
    motion.flip(() => toggleAnswer());
  }

  function handleToggleHelp(): void {
    if (getHelpIsOpen) {
      closeHelpAndClearWord();
    } else {
      setGetHelpIsOpen(true);
    }
  }

  function handleSelectWord(id: number): void {
    setSelectedWordId((current) => (current === id ? null : id));
  }

  function handlePrevious(): void {
    if (motion.isAnimating) {
      return;
    }
    closeHelpAndClearWord();
    const cached = faceCacheRef.current.get(exampleNumber - 1);
    if (!cached || motion.reducedMotion) {
      onPrevious();
      return;
    }
    motion.previous(() => onPrevious());
  }

  function handleNext(): void {
    if (motion.isAnimating) {
      return;
    }
    closeHelpAndClearWord();
    motion.next(() => onNext());
  }

  function handleGrade(difficulty: SrsDifficulty): void {
    if (motion.isAnimating) {
      return;
    }
    closeHelpAndClearWord();
    exitDragRef.current = null;
    motion.grade(difficulty, () => onGrade?.(difficulty));
  }

  function handleSwipeCommit(
    difficulty: SrsDifficulty,
    drag: QuizCardDrag,
  ): void {
    if (motion.isAnimating) {
      return;
    }
    closeHelpAndClearWord();
    exitDragRef.current = drag;
    motion.grade(difficulty, () => {
      exitDragRef.current = null;
      onGrade?.(difficulty);
    });
  }

  function handleToggleAudio(): void {
    audioControlRef.current?.togglePlayback();
  }

  // Keep one stable document listener; read latest handlers from the ref so
  // we do not tear down / re-add on every render.
  const keyActionsRef = useRef({
    srs,
    handleFlip,
    handleGrade,
    handlePrevious,
    handleNext,
    handleToggleAudio,
  });
  keyActionsRef.current = {
    srs,
    handleFlip,
    handleGrade,
    handlePrevious,
    handleNext,
    handleToggleAudio,
  };

  // The keyboard legend in `KeyboardHints` advertises these shortcuts, so
  // they are wired globally rather than only while the card has focus.
  // Space play/pause is a hidden shortcut: skip it when a native control
  // already owns Space (buttons, links, fields). Arrow keys and 1/2 are
  // skipped only in text-entry fields. Left/right are always previous/next;
  // in SRS, 1/2 grade hard/easy on either face. iPad and other touch-primary
  // devices get no listener — viewport width is not a reliable signal there.
  useEffect(() => {
    if (!keyboardShortcuts) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      const actions = keyActionsRef.current;
      if (event.key === ' ') {
        if (isFocusOnNativeControl()) {
          return;
        }
        event.preventDefault();
        actions.handleToggleAudio();
        return;
      }
      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === '1' ||
        event.key === '2'
      ) {
        if (isFocusOnTextEntry()) {
          return;
        }
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        actions.handleFlip();
        return;
      }
      if (event.key === 'ArrowLeft') {
        actions.handlePrevious();
        return;
      }
      if (event.key === 'ArrowRight') {
        actions.handleNext();
        return;
      }
      if (event.key === '1' || event.key === '2') {
        if (!actions.srs) {
          return;
        }
        event.preventDefault();
        actions.handleGrade(event.key === '1' ? 'hard' : 'easy');
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [keyboardShortcuts]);

  if (!quizExample) {
    return (
      <div className={styles.root}>
        <QuizProgressHeader
          eyebrow={eyebrow}
          subtitle={subtitle}
          exampleNumber={exampleNumber}
          quizLength={quizLength}
          srs={srs}
          tallies={tallies}
          onExit={onExit}
        />
        <p className={styles.empty}>No card to show.</p>
      </div>
    );
  }

  const { question, answer } = quizExample;
  const promptFace = { text: question.text, spanish: question.spanish };
  const answerFace = { text: answer.text, spanish: answer.spanish };
  const exitDrag = exitDragRef.current;
  const exitTint =
    exitDrag !== null
      ? null
      : motion.phase === 'exitingHard'
        ? 'hard'
        : motion.phase === 'exitingEasy'
          ? 'easy'
          : null;
  const previousExample =
    motion.phase === 'enteringPrevious'
      ? faceCacheRef.current.get(exampleNumber - 1)
      : undefined;
  const revealUpcoming =
    upcomingQuestion !== null &&
    (motion.phase === 'exitingNext' ||
      motion.phase === 'exitingHard' ||
      motion.phase === 'exitingEasy');
  const spanishText = question.spanish ? question.text : answer.text;
  // Same policy as legacy `FlashcardDisplay`: prefer the current face's
  // clip, but if the answer face has none, fall back to the question clip
  // (usually Spanish). Do not do the reverse on the prompt — we should not
  // play answer-face audio before the student has flipped.
  const audioUrl =
    answerShowing && answer.hasAudio
      ? answer.audioUrl
      : question.hasAudio
        ? question.audioUrl
        : null;
  const showHelpButton = answerShowing && answer.vocabComplete;

  const flipHint = isMobile ? 'Tap to flip' : 'Click to flip';

  const hintText = getHelpIsOpen
    ? 'Tap a word for its lesson'
    : !answerShowing
      ? flipHint
      : srs
        ? 'Swipe to grade · left hard, right easy'
        : flipHint;

  const selectedVocab =
    selectedWordId !== null
      ? (answer.vocabulary.find((vocab) => vocab.id === selectedWordId) ?? null)
      : null;

  const selectedMatchedSpelling = selectedVocab
    ? tagMatchedSpelling(selectedVocab, answer.vocabularyLinks)
    : undefined;

  const favourite = addPendingRemoveProps
    ? {
        isFavourited: addPendingRemoveProps.isCollected,
        isPending:
          addPendingRemoveProps.isAdding || addPendingRemoveProps.isRemoving,
        onToggle: () =>
          addPendingRemoveProps.isCollected
            ? addPendingRemoveProps.removeFlashcard()
            : addPendingRemoveProps.addFlashcard(),
      }
    : undefined;

  const helpContent = getHelpIsOpen ? (
    <WordChips
      vocabulary={orderVocabularyByAppearance(spanishText, answer.vocabulary)}
      selectedId={selectedWordId}
      onSelect={handleSelectWord}
      panel={
        !isMobile && selectedVocab ? (
          <WordPanel
            key={selectedVocab.id}
            vocabulary={selectedVocab}
            vocabInfoHook={vocabInfoHook}
            matchedSpelling={selectedMatchedSpelling}
            onClose={() => setSelectedWordId(null)}
          />
        ) : undefined
      }
    />
  ) : undefined;

  return (
    <div className={styles.root}>
      <QuizProgressHeader
        eyebrow={eyebrow}
        subtitle={subtitle}
        exampleNumber={exampleNumber}
        quizLength={quizLength}
        srs={srs}
        tallies={tallies}
        onExit={onExit}
      />

      <div className={styles.cardRow}>
        {srs && tallies && (
          <TallyPill
            side="left"
            tone="error"
            icon="x"
            count={tallies.hard}
            label={`${tallies.hard} cards graded hard`}
          />
        )}

        <QuizCardStage
          phase={motion.phase}
          showPeek={exampleNumber < quizLength}
          underneath={
            revealUpcoming && upcomingQuestion ? (
              <IncomingQuestionCard question={upcomingQuestion} />
            ) : undefined
          }
          incoming={
            previousExample ? (
              <IncomingQuestionCard question={previousExample.question} />
            ) : undefined
          }
          onMotionComplete={motion.completePhase}
        >
          <QuizCard
            srs={srs}
            answerShowing={answerShowing}
            promptFace={promptFace}
            answerFace={answerFace}
            audioUrl={audioUrl}
            audioControlRef={audioControlRef}
            favourite={favourite}
            showHelpButton={showHelpButton}
            helpOpen={getHelpIsOpen}
            onToggleHelp={handleToggleHelp}
            hintText={hintText}
            onFlip={handleFlip}
            helpContent={helpContent}
            interactionLocked={motion.isAnimating}
            onSwipeCommit={handleSwipeCommit}
            exitTransform={exitDrag}
            exitTint={exitTint}
          />
        </QuizCardStage>

        {srs && tallies && (
          <TallyPill
            side="right"
            tone="success"
            icon="check"
            count={tallies.easy}
            label={`${tallies.easy} cards graded easy`}
          />
        )}
      </div>

      <QuizDock
        srs={srs}
        answerShowing={answerShowing}
        isFirst={exampleNumber <= 1}
        isLast={exampleNumber >= quizLength}
        onGrade={handleGrade}
        onPrevious={handlePrevious}
        onNext={handleNext}
      />

      {keyboardShortcuts && <KeyboardHints srs={srs} />}

      {isMobile && selectedVocab && (
        <WordPanelModal
          key={selectedVocab.id}
          vocabulary={selectedVocab}
          vocabInfoHook={vocabInfoHook}
          matchedSpelling={selectedMatchedSpelling}
          onClose={() => setSelectedWordId(null)}
        />
      )}
    </div>
  );
}
