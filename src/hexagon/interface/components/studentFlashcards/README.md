# Student flashcards: Finder and Manager

Rules for the two student flashcard pages, `pages/FlashcardFinder/` and
`pages/FlashcardManager/`, that the code does not make obvious. They look alike
and share these components, but their data paths differ.

- **Keep two data pipelines.** The Finder searches the catalog:
  `useExampleQuery` sends the filters to the server and `useQueryPagination`
  pages the result. The Manager filters the student's own flashcards in the
  browser: `useFilterOwnedFlashcards` and `usePagination`. Both read the same
  filter state from `useExampleFilterCoordinator`, which is why filters carry
  from one page to the other. Do not replace the coordinator or merge the paths.
- **The Finder fetches only once a seed exists.** `useExampleQuery` builds the
  seed when there is a lesson range, skill tags, Spanglish is included, or
  audio-only is on. Until then it does not fetch, and that is intended.
- **Staff browse the Finder read-only.** `canCollectFlashcards` in
  `domain/studentAccess.ts` is false for staff who are not using the app as a
  student. `useFlashcardFinder` returns it as `canCollect`, and `ResultsSection`
  then hides the collect controls. Search, filters and copy stay.
- **`includeUnpublished` is not sent to the server.** It changes which courses
  and lessons the pickers list (`useCoursesWithLessons`), but
  `getFilteredExamples` in `exampleInfrastructure.ts` leaves it off the POST
  body. Treat that as an API change, not a styling fix.
- **The results table has no lesson column.** A row is select, English,
  Spanish, actions (no select column when `canCollect` is false) (`ResultsSection.tsx`). Below 768px it reflows through
  `DataTable`'s `mobileLayout` instead of scrolling sideways.
- **Row actions differ by page, in label only.** A collected Finder row shows
  "Owned" at rest and on hover; a Manager row always shows "Remove". Both keep
  the accessible name `Remove <row> from your collection` (`ExampleRow.tsx`).
- **Tests that render `FilterSection` or `CourseCard` see the admin strip by
  default**, because `authAdapter.mock.ts` sets `isAdmin: true`. Override it
  when a test asserts student-facing behavior.
