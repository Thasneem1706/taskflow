import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** Reports the search text once typing pauses, and follows outside changes to `value`. */
export function SearchInput({ value, onSearch }: { value: string; onSearch: (text: string) => void }) {
  const [text, setText] = useState(value);
  const timer = useRef<number | null>(null);
  const latestOnSearch = useRef(onSearch);

  useEffect(() => {
    latestOnSearch.current = onSearch;
  });

  useEffect(() => {
    // Ignore the echo of an earlier search while the user is still typing.
    if (timer.current === null) setText((current) => (current.trim() === value ? current : value));
  }, [value]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
    },
    [],
  );

  function handleChange(next: string) {
    setText(next);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      latestOnSearch.current(next.trim());
    }, 300);
  }

  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        aria-label="Search tasks"
        placeholder="Search tasks"
        maxLength={120}
        className="field pl-9"
        value={text}
        onChange={(event) => handleChange(event.target.value)}
      />
    </div>
  );
}
