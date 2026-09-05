import * as React from 'react';
import { EmptyState, type EmptyStateProps } from './EmptyState';

export type SortDir = 'asc' | 'desc';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  width?: number;
  align?: 'left' | 'right' | 'center';
  /** 1 = never dropped (identity). Higher numbers drop first as width shrinks. */
  priority: 1 | 2 | 3 | 4;
  sortable?: boolean;
  mono?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowId: (row: T) => string;
  /** Accessible name for the grid — required. */
  caption: string;
  loading?: boolean;
  skeletonRows?: number;
  /** Controlled sort. `null` means unsorted. */
  sort: { key: string; dir: SortDir } | null;
  onSortChange: (next: { key: string; dir: SortDir } | null) => void;
  /** Controlled selection. Omit entirely for a non-selectable table. */
  selection?: { selected: ReadonlySet<string>; onChange: (next: Set<string>) => void };
  onRowActivate?: (row: T) => void;
  /** Required: every table declares its empty case. */
  empty: EmptyStateProps;
}

const ARIA_SORT: Record<SortDir, 'ascending' | 'descending'> = {
  asc: 'ascending',
  desc: 'descending',
};

export function DataTable<T>({
  columns,
  rows,
  rowId,
  caption,
  loading = false,
  skeletonRows = 8,
  sort,
  onSortChange,
  selection,
  onRowActivate,
  empty,
}: DataTableProps<T>): React.ReactElement {
  // Roving tabindex: exactly one row is tabbable, so Tab exits the table
  // instead of walking 250 rows.
  const [activeIndex, setActiveIndex] = React.useState(0);
  const bodyRef = React.useRef<HTMLTableSectionElement | null>(null);
  const colCount = columns.length + (selection ? 1 : 0);

  React.useEffect(() => {
    if (activeIndex > rows.length - 1) setActiveIndex(0);
  }, [rows.length, activeIndex]);

  const focusRow = (index: number) => {
    const clamped = Math.max(0, Math.min(index, rows.length - 1));
    setActiveIndex(clamped);
    const el = bodyRef.current?.querySelectorAll<HTMLTableRowElement>('tr[data-row]')[clamped];
    el?.focus();
  };

  const toggleSort = (key: string) => {
    if (!sort || sort.key !== key) return onSortChange({ key, dir: 'asc' });
    if (sort.dir === 'asc') return onSortChange({ key, dir: 'desc' });
    return onSortChange(null);
  };

  const toggleRow = (id: string) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    selection.onChange(next);
  };

  const allSelected =
    selection != null && rows.length > 0 && rows.every((r) => selection.selected.has(rowId(r)));

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLTableRowElement>, row: T, index: number) => {
    const moves: Record<string, number | undefined> = {
      ArrowDown: index + 1, j: index + 1,
      ArrowUp: index - 1, k: index - 1,
      Home: 0, End: rows.length - 1,
    };
    const target = moves[event.key];
    if (typeof target === 'number') {
      event.preventDefault();
      focusRow(target);
    } else if (event.key === ' ' && selection) {
      event.preventDefault();
      toggleRow(rowId(row));
    } else if (event.key === 'Enter' && onRowActivate) {
      event.preventDefault();
      onRowActivate(row);
    }
  };

  return (
    <div className="dt__scroller">
      <table className="dt" aria-busy={loading || undefined}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {selection && (
              <th className="dt__pick" scope="col">
                <input
                  type="checkbox"
                  checked={allSelected}
                  aria-label={allSelected ? 'Deselect all rows' : 'Select all rows'}
                  onChange={() =>
                    selection.onChange(allSelected ? new Set() : new Set(rows.map(rowId)))
                  }
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                data-priority={col.priority}
                data-align={col.align ?? 'left'}
                style={col.width ? { width: `${col.width}px` } : undefined}
                aria-sort={sort?.key === col.key ? ARIA_SORT[sort.dir] : 'none'}
              >
                {col.sortable ? (
                  <button type="button" className="dt__sort" onClick={() => toggleSort(col.key)}>
                    {col.header}
                    <span className="dt__caret" aria-hidden="true">
                      {sort?.key === col.key ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </button>
                ) : col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody ref={bodyRef}>
          {loading &&
            Array.from({ length: skeletonRows }, (_, i) => (
              <tr key={`skeleton-${i}`} className="dt__skeleton" aria-hidden="true">
                {selection && <td className="dt__pick"><span className="bar" /></td>}
                {columns.map((col) => (
                  <td key={col.key} data-priority={col.priority}><span className="bar" /></td>
                ))}
              </tr>
            ))}

          {!loading && rows.length === 0 && <EmptyState {...empty} colSpan={colCount} />}

          {!loading &&
            rows.map((row, index) => {
              const id = rowId(row);
              const selected = selection?.selected.has(id) ?? false;
              return (
                <tr
                  key={id}
                  data-row
                  tabIndex={index === activeIndex ? 0 : -1}
                  aria-selected={selection ? selected : undefined}
                  onFocus={() => setActiveIndex(index)}
                  onKeyDown={(e) => onRowKeyDown(e, row, index)}
                  onDoubleClick={() => onRowActivate?.(row)}
                >
                  {selection && (
                    <td className="dt__pick">
                      <input
                        type="checkbox"
                        checked={selected}
                        tabIndex={-1}
                        aria-label={`Select row ${id}`}
                        onChange={() => toggleRow(id)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      data-priority={col.priority}
                      data-align={col.align ?? 'left'}
                      className={col.mono ? 'mono' : undefined}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
