import type { Dispatch, SetStateAction } from 'react';
import { useState } from 'react';

export interface UseCustomQuizSettingsStateResult {
  quizLength: number;
  setQuizLength: Dispatch<SetStateAction<number>>;
  spanishFirst: boolean;
  setSpanishFirst: Dispatch<SetStateAction<boolean>>;
  audioOnly: boolean;
  setAudioOnly: Dispatch<SetStateAction<boolean>>;
}

export function useCustomQuizSettingsState(): UseCustomQuizSettingsStateResult {
  const [quizLength, setQuizLength] = useState<number>(20);
  const [spanishFirst, setSpanishFirst] = useState<boolean>(false);
  const [audioOnly, setAudioOnly] = useState<boolean>(false);

  return {
    quizLength,
    setQuizLength,
    spanishFirst,
    setSpanishFirst,
    audioOnly,
    setAudioOnly,
  };
}
