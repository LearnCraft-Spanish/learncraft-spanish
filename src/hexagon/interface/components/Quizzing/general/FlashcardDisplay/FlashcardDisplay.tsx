import type { FlashcardDisplayProps } from '@interface/components/Quizzing/general/FlashcardDisplay/FlashcardDisplay.types';
import AudioControl from '@interface/components/general/AudioControl/AudioControl';
import { AddToMyFlashcardsButtons } from '@interface/components/Quizzing/general/AddToMyFlashcardsButtons';
import { GetHelpDisplay } from '@interface/components/Quizzing/general/FlashcardDisplay/GetHelpDisplay';
import React from 'react';
import {
  formatEnglishText,
  formatSpanishText,
} from 'src/functions/formatFlashcardText';
import './FlashcardDisplay.scss';

export function FlashcardDisplay({
  quizExample,
  answerShowing,
  toggleAnswer,
  addPendingRemoveProps,
  getHelpIsOpen,
  setGetHelpIsOpen,
  audioControlRef,
}: FlashcardDisplayProps) {
  if (!quizExample) {
    return <p>Example not found</p>;
  }
  const {
    question,
    answer,
    exampleIsCollected,
    exampleIsCustom,
    exampleIsAdding,
    exampleIsRemoving,
  } = quizExample;

  const audioUrl =
    answerShowing && answer.hasAudio
      ? answer.audioUrl
      : question.hasAudio
        ? question.audioUrl
        : null;

  const questionText = () =>
    question.spanish
      ? formatSpanishText(question.text)
      : formatEnglishText(question.text);
  const answerText = () =>
    answer.spanish
      ? formatSpanishText(answer.text)
      : formatEnglishText(answer.text);

  return (
    <div className="flashcard" onClick={toggleAnswer} aria-label="flashcard">
      {!answerShowing && (
        <div
          className={`${question.spanish ? 'spanishExample' : 'englishTranslation'}`}
        >
          {questionText()}
        </div>
      )}
      {answerShowing && (
        <div
          className={`${answer.spanish ? 'spanishExample' : 'englishTranslation'}`}
        >
          {answerText()}
          {addPendingRemoveProps && (
            <AddToMyFlashcardsButtons
              exampleIsCollected={exampleIsCollected}
              exampleIsCustom={exampleIsCustom}
              exampleIsAdding={exampleIsAdding}
              exampleIsRemoving={exampleIsRemoving}
              addFlashcard={addPendingRemoveProps.addFlashcard}
              removeFlashcard={addPendingRemoveProps.removeFlashcard}
            />
          )}
          {answer.vocabComplete && (
            <>
              {getHelpIsOpen ? (
                <button
                  className="getHelpButton"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setGetHelpIsOpen(false);
                  }}
                >
                  Hide Help
                </button>
              ) : (
                <button
                  className="getHelpButton"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setGetHelpIsOpen(true);
                  }}
                >
                  Get Help
                </button>
              )}
            </>
          )}
          {getHelpIsOpen && (
            <GetHelpDisplay
              vocabulary={answer.vocabulary}
              vocabularyLinks={answer.vocabularyLinks}
            />
          )}
        </div>
      )}

      {/* Click to flip */}
      <div className="clickToFlipMessage">
        <b>Click to flip</b>
      </div>

      {/* Play/Pause */}
      {audioUrl && (
        <div
          className="audioControlContainer"
          onClick={(e) => e.stopPropagation()}
        >
          <AudioControl ref={audioControlRef} audioLink={audioUrl} />
        </div>
      )}
    </div>
  );
}
