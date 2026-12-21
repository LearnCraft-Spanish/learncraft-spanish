import type { AudioQuizProps } from '@application/units/AudioQuiz/useAudioQuiz';
import type { JSX } from 'react';
import { useReviewMyFlashcardsAudioQuiz } from '@application/units/AudioQuiz/useReviewMyFlashcardsAudioQuiz';
import { AudioQuizV2Screen } from '@interface/components/Quizzing/AudioQuiz/AudioQuizV2Screen';

interface ReviewMyFlashcardsAudioQuizProps {
  audioQuizProps: AudioQuizProps;
}

/**
 * Always the My Flashcards audio path, so the screen's `quizCategory` is
 * fixed rather than threaded through as a prop.
 */
export function ReviewMyFlashcardsAudioQuiz({
  audioQuizProps,
}: ReviewMyFlashcardsAudioQuizProps): JSX.Element {
  const audioQuizReturn = useReviewMyFlashcardsAudioQuiz({ audioQuizProps });
  return (
    <AudioQuizV2Screen
      audioQuizReturn={audioQuizReturn}
      quizCategory="myFlashcards"
    />
  );
}
