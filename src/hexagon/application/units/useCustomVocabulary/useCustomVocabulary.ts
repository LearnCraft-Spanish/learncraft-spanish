import type { UseCustomVocabularyResult } from '@application/units/useCustomVocabulary/useCustomVocabulary.types';
import { useState } from 'react';

export default function useCustomVocabulary(): UseCustomVocabularyResult {
  const [addManualVocabulary, setAddManualVocabulary] = useState(false);
  const [userAddedVocabulary, setUserAddedVocabulary] = useState('');

  const enableManualVocabulary = (): void => {
    setAddManualVocabulary(true);
  };

  const disableManualVocabulary = (): void => {
    setAddManualVocabulary(false);
  };

  return {
    addManualVocabulary,
    enableManualVocabulary,
    disableManualVocabulary,

    userAddedVocabulary,
    setUserAddedVocabulary,
  };
}
