// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import { NonVerbCreator } from '@interface/components/vocabulary/NonVerbCreator';
import { VerbCreator } from '@interface/components/vocabulary/VerbCreator';
import React, { useState } from 'react';
import './VocabularyCreator.scss';
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const VocabularyCreatorPage: React.FC = () => {
  const [mode, setMode] = useState('selection');

  const navigateToVerbCreation = () => setMode('verb');
  const navigateToNonVerbCreation = () => setMode('nonverb');
  const navigateToSelection = () => setMode('selection');

  const renderContent = () => {
    switch (mode) {
      case 'verb':
        return <VerbCreator onBack={navigateToSelection} />;
      case 'nonverb':
        return <NonVerbCreator onBack={navigateToSelection} />;
      default:
        return (
          <div className="vocabulary-creator__options">
            <button
              type="button"
              className="vocabulary-creator__option vocabulary-creator__option--verb"
              onClick={navigateToVerbCreation}
            >
              Add New Verb
            </button>
            <button
              type="button"
              className="vocabulary-creator__option vocabulary-creator__option--nonverb"
              onClick={navigateToNonVerbCreation}
            >
              Add Non-Verb Vocabulary
            </button>
          </div>
        );
    }
  };

  return (
    <div className="vocabulary-creator">
      <h2>Create Vocabulary</h2>
      {renderContent()}
    </div>
  );
};
