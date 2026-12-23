import type { Vocabulary } from '@learncraft-spanish/shared';
import { useCallback, useMemo, useState } from 'react';
import './VocabularySearch.scss';

interface VocabularySearchProps {
  vocabularyList: Vocabulary[];
  onVocabularySelect: (vocabId: number) => void;
  selectedVocabIds: number[];
  placeholder?: string;
  minSearchLength?: number;
  maxResults?: number;
  hideSelectedDisplay?: boolean;
}

export default function VocabularySearch({
  vocabularyList,
  onVocabularySelect,
  selectedVocabIds,
  placeholder = 'Search vocabulary...',
  minSearchLength = 1,
  maxResults = 20,
  hideSelectedDisplay = false,
}: VocabularySearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter vocabulary based on search term, with exact matches sorted to the top
  const filteredVocabulary = useMemo(() => {
    if (!searchTerm.trim() || searchTerm.length < minSearchLength) {
      return [];
    }

    const lowerSearchTerm = searchTerm.toLowerCase();
    const exactMatches: Vocabulary[] = [];
    const partialWordMatches: Vocabulary[] = [];
    const partialDescriptorMatches: Vocabulary[] = [];

    vocabularyList.forEach((vocab) => {
      const wordLower = vocab.word?.toLowerCase() ?? '';
      const descriptorLower = vocab.descriptor?.toLowerCase() ?? '';

      const wordExactMatch = wordLower === lowerSearchTerm;
      const descriptorExactMatch = descriptorLower === lowerSearchTerm;
      const wordPartialMatch = wordLower.includes(lowerSearchTerm);
      const descriptorPartialMatch = descriptorLower.includes(lowerSearchTerm);

      if (wordExactMatch || descriptorExactMatch) {
        exactMatches.push(vocab);
      } else if (wordPartialMatch) {
        partialWordMatches.push(vocab);
      } else if (descriptorPartialMatch) {
        partialDescriptorMatches.push(vocab);
      }
    });

    // Combine exact matches first, then partial word matches, then partial descriptor matches, and limit results
    return [
      ...exactMatches,
      ...partialWordMatches,
      ...partialDescriptorMatches,
    ].slice(0, maxResults);
  }, [vocabularyList, searchTerm, minSearchLength, maxResults]);

  // Get selected vocabulary item for display
  const selectedVocabulary = useMemo(() => {
    return vocabularyList.find((vocab) => selectedVocabIds.includes(vocab.id));
  }, [vocabularyList, selectedVocabIds]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchTerm(value);
      setIsDropdownOpen(value.length >= minSearchLength);
    },
    [minSearchLength],
  );

  const handleVocabularySelect = useCallback(
    (vocabId: number) => {
      onVocabularySelect(vocabId);
      setSearchTerm('');
      setIsDropdownOpen(false);
    },
    [onVocabularySelect],
  );

  const handleInputFocus = useCallback(() => {
    if (searchTerm.length >= minSearchLength) {
      setIsDropdownOpen(true);
    }
  }, [searchTerm.length, minSearchLength]);

  const handleInputBlur = useCallback(() => {
    // Delay closing to allow for clicks on dropdown items
    setTimeout(() => setIsDropdownOpen(false), 150);
  }, []);

  const handleClearSelection = useCallback(() => {
    onVocabularySelect(0);
  }, [onVocabularySelect]);

  return (
    <div className="vocabulary-search">
      {/* Selected vocabulary display */}
      {!hideSelectedDisplay && selectedVocabulary && (
        <div className="vocabulary-search__selected-display">
          <span className="vocabulary-search__selected-text">
            <strong>Selected:</strong> {selectedVocabulary.word} -{' '}
            {selectedVocabulary.descriptor}
          </span>
          <button
            type="button"
            className="vocabulary-search__clear-button"
            onClick={handleClearSelection}
            aria-label="Clear selection"
          >
            ×
          </button>
        </div>
      )}

      {/* Search input - always visible */}
      <div className="vocabulary-search__input-container">
        <input
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleSearchChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className="vocabulary-search__input"
        />
      </div>

      {isDropdownOpen && filteredVocabulary.length > 0 && (
        <div className="vocabulary-search__dropdown">
          {filteredVocabulary.map((vocab) => (
            <div
              key={vocab.id}
              className={`vocabulary-search__dropdown-item ${
                selectedVocabIds.includes(vocab.id)
                  ? 'vocabulary-search__dropdown-item--selected'
                  : ''
              }`}
              onClick={() => handleVocabularySelect(vocab.id)}
            >
              <div className="vocabulary-search__item-word">{vocab.word}</div>
              <div className="vocabulary-search__item-descriptor">
                {vocab.descriptor}
              </div>
              {vocab.partOfSpeech && (
                <div className="vocabulary-search__item-part-of-speech">
                  {vocab.partOfSpeech}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isDropdownOpen &&
        searchTerm.length >= minSearchLength &&
        filteredVocabulary.length === 0 && (
          <div className="vocabulary-search__no-results">
            <p>No vocabulary found matching "{searchTerm}"</p>
          </div>
        )}
    </div>
  );
}
