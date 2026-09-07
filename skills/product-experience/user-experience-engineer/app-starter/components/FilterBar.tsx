import * as React from 'react';

/**
 * Filter state is URL state. This component is framework-neutral: it takes the
 * current value and an `onChange`, and the host writes it to the URL
 * (`useSearchParams`, `router.push`, `history.replaceState` — its choice).
 * A filter bar that owns private state cannot be deep-linked or refreshed.
 */
export interface FilterValue {
  q: string;
  facets: Record<string, string[]>;
}

export interface FacetDef {
  key: string;
  label: string;
  options: Array<{ value: string; label: string }>;
}

export interface FilterBarProps {
  value: FilterValue;
  onChange: (next: FilterValue) => void;
  facets: FacetDef[];
  searchPlaceholder?: string;
  /** Rendered after the Clear control — "Save view", export, etc. */
  trailing?: React.ReactNode;
  /** Announced result count; keep it live so filtering is audible. */
  resultCount?: number;
  resultNoun?: string;
}

export function FilterBar({
  value,
  onChange,
  facets,
  searchPlaceholder = 'Search',
  trailing,
  resultCount,
  resultNoun = 'results',
}: FilterBarProps): React.ReactElement {
  const searchId = React.useId();
  const searchRef = React.useRef<HTMLInputElement | null>(null);

  const appliedCount =
    (value.q.trim() ? 1 : 0) +
    Object.values(value.facets).reduce((sum, vals) => sum + (vals.length > 0 ? 1 : 0), 0);

  // "/" focuses search — the single most-used shortcut in a list view.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable === true;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const setFacet = (key: string, selected: string[]) => {
    const facetsNext = { ...value.facets };
    if (selected.length === 0) delete facetsNext[key];
    else facetsNext[key] = selected;
    onChange({ ...value, facets: facetsNext });
  };

  return (
    <div className="filterbar">
      <div className="filterbar__search">
        <label className="visually-hidden" htmlFor={searchId}>
          {searchPlaceholder}
        </label>
        <input
          id={searchId}
          ref={searchRef}
          className="input"
          type="search"
          value={value.q}
          placeholder={searchPlaceholder}
          onChange={(e) => onChange({ ...value, q: e.target.value })}
        />
      </div>

      {facets.map((facet) => {
        const selected = value.facets[facet.key] ?? [];
        return (
          <label key={facet.key} className="filterbar__facet">
            <span className="visually-hidden">{facet.label}</span>
            <select
              className="select"
              value={selected[0] ?? ''}
              onChange={(e) => setFacet(facet.key, e.target.value ? [e.target.value] : [])}
            >
              <option value="">{facet.label}: any</option>
              {facet.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {facet.label}: {opt.label}
                </option>
              ))}
            </select>
          </label>
        );
      })}

      <div className="filterbar__end">
        {appliedCount > 0 && (
          <>
            <span className="filterbar__count">
              {appliedCount === 1 ? '1 filter' : `${appliedCount} filters`}
            </span>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onChange({ q: '', facets: {} })}
            >
              Clear
            </button>
          </>
        )}
        {trailing}
      </div>

      <span className="visually-hidden" role="status" aria-live="polite">
        {typeof resultCount === 'number'
          ? `${resultCount} ${resultCount === 1 ? resultNoun.replace(/s$/, '') : resultNoun}`
          : ''}
      </span>
    </div>
  );
}

export default FilterBar;
