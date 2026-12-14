import type {
  ExampleVocabularyLink,
  Vocabulary,
} from '@learncraft-spanish/shared';
import useLessonPopup from '@application/units/useLessonPopup';
import { tagMatchedSpelling } from '@domain/functions/matchedSpelling';
import VocabTagContainer from '@interface/components/VocabTagDetails/VocabTagContainer';
import { useContextualMenu } from '@interface/hooks/useContextualMenu';
import { useState } from 'react';

export function GetHelpDisplay({
  vocabulary,
  vocabularyLinks,
}: {
  vocabulary: Vocabulary[];
  vocabularyLinks: ExampleVocabularyLink[];
}) {
  const { contextual, closeContextual, openContextual } = useContextualMenu();
  const [vocabTagSelected, setVocabTagSelected] = useState<number | null>(null);
  const { lessonPopup } = useLessonPopup({ scopeToRelevantCourses: true });
  return (
    <div className="getHelpDisplay">
      {vocabulary.map((vocab) => (
        <VocabTagContainer
          key={vocab.id}
          exampleId={1}
          lessonPopup={lessonPopup}
          vocabulary={vocab}
          openContextual={openContextual}
          contextual={contextual}
          closeContextual={closeContextual}
          isSelected={vocabTagSelected === vocab.id}
          handleSelect={setVocabTagSelected}
          matchedSpelling={tagMatchedSpelling(vocab, vocabularyLinks)}
        />
      ))}
    </div>
  );
}
