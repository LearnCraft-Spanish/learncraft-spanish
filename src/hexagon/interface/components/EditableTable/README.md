# EditableTable

`EditableTable` renders an editable grid. It owns no data and no business rules. A use case supplies the rows and the handlers, and the page adds how things look.

## The contracts

**`EditableTableUseCaseProps`** is what a use case must provide. It is defined in [`application/useCases/types.ts`](../../../application/useCases/types.ts) and re-exported from [`types.ts`](./types.ts) in this folder.

- Data: `rows`, `columns`
- State: `dirtyRowIds`, `validationErrors`, `isLoading`, `isSaving`, `isValid`, and optionally `hasUnsavedChanges` and `sort`
- Actions: `onCellChange`, plus optional `onPaste`, `onSave`, `onDiscard`, `onSortColumn`
- Focus: optional `setActiveCellInfo` and `clearActiveCellInfo`

**`EditableTableProps`** (in [`types.ts`](./types.ts)) extends it with what only the interface knows: `displayConfig` (column labels, widths), `renderCell` and an optional `className`.

## Who provides what

| Layer     | File                                                                                                                                                                                                 | Provides                                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit hook | [`useEditTableState`](../../../application/units/pasteTable/useEditTableState.ts)                                                                                                                    | Rows merged with the unsaved edits, `dirtyRowIds`, `hasUnsavedChanges`, `updateCell`, `handlePaste`, `discardChanges`, the active-cell setters. It does not save, map or validate. |
| Use case  | [`useExampleEditor`](../../../application/useCases/useExampleEditor/useExampleEditor.ts), [`useCoachCapacityReport`](../../../application/useCases/useCoachCapacityReport/useCoachCapacityReport.ts) | Mapping, validation, loading and saving state. Each returns a ready-made `tableProps: EditableTableUseCaseProps`.                                                                  |
| Interface | [`ExampleEditor`](../ExampleEditorInterface/ExampleEditor.tsx), [`CoachCapacityTable`](../CoachCapacity/CoachCapacityTable.tsx)                                                                      | `displayConfig` and `renderCell`, spread together with `tableProps` into `<EditableTable>`.                                                                                        |

The use case builds `tableProps` before it returns, so the page only adds the presentation props:

```tsx
const { tableProps } = useExampleEditor();

<EditableTable
  {...tableProps}
  displayConfig={exampleDisplayConfig}
  renderCell={renderCellWithSpecialHandlers}
/>;
```

Saving is the use case's job. The unit hook has no `applyChanges`: `useExampleEditor` wraps its own save handler with the validation check and passes it as `onSave`.

## Pinned Columns

Set `pinned: 'left'` or `pinned: 'right'` on a column's `ColumnDisplayConfig` to keep it in view while the other columns scroll horizontally. Once any column is pinned the table scrolls inside its own container, and **every column needs a fixed `width`** (e.g. `'8rem'`, not `'1fr'`): pinned columns are offset by the widths of the pinned columns between them and their edge, and the table is sized to the sum of its column widths.

Pinned columns on a side do not need to be adjacent to that edge. A right-pinned column followed by an unpinned one (Coach Capacity's Notes) sticks to the right edge until the table is scrolled far enough to show it in place.

## Sortable Columns

Set `sortable: true` on a column's `ColumnDisplayConfig` to make its header a button. The table does not sort rows; it only reports and shows the sort:

- A click on a sortable header calls the use case's `onSortColumn(columnId)`.
- The use case's `sort` (`{ columnId, direction }`) marks its column with an up or down arrow and `aria-sort`. Other sortable headers show a faint hint icon and `aria-sort="none"`.
- `rows` must already be in the order `sort` describes. What a click does (flip direction, reset to a default) and how ties break are the use case's rules, kept in domain functions.

Coach Capacity marks Committed Hours and Booked % sortable; `useCoachCapacityReport` holds the sort and `sortCoachCapacityRows` applies it.

## Why this shape

- Unit hooks hold state and are reused by different use cases.
- Use cases decide what is valid and what saving does, so those rules stay out of the component.
- The interface changes how cells look without touching either.
