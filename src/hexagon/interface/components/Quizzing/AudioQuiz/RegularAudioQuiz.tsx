import type { AudioQuizProps } from '@application/units/AudioQuiz/useAudioQuiz';
import type { JSX } from 'react';
import { useAudioQuiz } from '@application/units/AudioQuiz/useAudioQuiz';
import { AudioQuizV2Screen } from '@interface/components/Quizzing/AudioQuiz/AudioQuizV2Screen';

interface RegularAudioQuizProps {
  audioQuizProps: AudioQuizProps;
}

/**
 * Always the Custom Quiz audio path — `ReviewMyFlashcardsAudioQuiz` is the
 * My Flashcards equivalent — so the screen's `quizCategory` is fixed rather
 * than threaded through as a prop.
 */
export function RegularAudioQuiz({
  audioQuizProps,
}: RegularAudioQuizProps): JSX.Element {
  const audioQuizReturn = useAudioQuiz(audioQuizProps);
  return (
    <AudioQuizV2Screen
      audioQuizReturn={audioQuizReturn}
      quizCategory="custom"
    />
  );
}
