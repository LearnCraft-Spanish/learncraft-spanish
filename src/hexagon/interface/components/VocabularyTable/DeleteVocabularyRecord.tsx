// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import useVocabularyDeletion from '@application/units/useVocabularyDeletion';
import { useState } from 'react';
import { toast } from 'react-toastify';

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default function DeleteVocabularyRecord({
  recordId,
}: {
  recordId: string;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="paginated-vocabulary__table-delete-button"
        onClick={() => setIsModalOpen(true)}
      >
        Delete
      </button>
      {isModalOpen && (
        <DeleteVocabularyRecordModal
          recordId={recordId}
          setIsModalOpen={setIsModalOpen}
        />
      )}
    </>
  );
}

function DeleteVocabularyRecordModal({
  recordId,
  setIsModalOpen,
}: {
  recordId: string;
  setIsModalOpen: (isModalOpen: boolean) => void;
}) {
  const {
    relatedRecords,
    relatedRecordsLoading: isRelatedRecordsLoading,
    relatedRecordsError,
    deleteVocabularyRecord,
  } = useVocabularyDeletion(Number(recordId));

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleConfirm = () => {
    const promise = deleteVocabularyRecord();
    toast.promise(promise, {
      pending: 'Deleting vocabulary...',
      success: 'Vocabulary deleted successfully',
      // The API's own message, e.g. why it refused. The infrastructure
      // already falls back to "Failed to delete vocabulary" when it sent none.
      error: {
        render: ({ data }) =>
          data instanceof Error && data.message !== ''
            ? data.message
            : 'Failed to delete vocabulary',
      },
    });
    setIsModalOpen(false);
  };
  return (
    <div className="modal-container">
      <div className="modal">
        {isRelatedRecordsLoading && <div>Loading...</div>}
        {relatedRecordsError && <div>Error: {relatedRecordsError.message}</div>}
        {relatedRecords && (
          <>
            <h2>Delete Vocabulary</h2>
            <p>Are you sure you want to delete this vocabulary?</p>
            <p>This will also delete the following records:</p>
            <ul>
              <li>
                <p>
                  {`${relatedRecords.vocabularyExampleRecords.length} Vocabulary Example Records`}
                </p>
              </li>
              <li>
                <p>
                  {`${relatedRecords.vocabularyLessonRecords.length} Vocabulary Lesson Records`}
                </p>
              </li>
              <li>
                <p>
                  {`${relatedRecords.vocabularySpellingRecords.length} Vocabulary Spelling Records`}
                </p>
              </li>
            </ul>
          </>
        )}
        <div className="buttonBox">
          <button className="removeButton" type="button" onClick={handleCancel}>
            Go Back
          </button>
          <button type="button" className="addButton" onClick={handleConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
