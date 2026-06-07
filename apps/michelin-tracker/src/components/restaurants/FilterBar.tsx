"use client";

import { useCallback, useRef } from "react";

interface Filters {
  stars: string;
  country: string;
  cuisine: string;
}

interface Props {
  value: Filters;
  onChange: (f: Filters) => void;
}

export function FilterBar({ value, onChange }: Props) {
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const debounce = useCallback(
    (updater: (prev: Filters) => Filters) => {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onChange(updater(value));
      }, 300);
    },
    [value, onChange]
  );

  const input =
    "rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400";

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <select
        value={value.stars}
        onChange={(e) => onChange({ ...value, stars: e.target.value })}
        className={input}
      >
        <option value="">All Stars</option>
        <option value="1">★ 1 Star</option>
        <option value="2">★★ 2 Stars</option>
        <option value="3">★★★ 3 Stars</option>
      </select>
      <input
        defaultValue={value.country}
        placeholder="Country…"
        onChange={(e) => {
          const v = e.target.value;
          debounce((prev) => ({ ...prev, country: v }));
        }}
        className={input}
      />
      <input
        defaultValue={value.cuisine}
        placeholder="Cuisine…"
        onChange={(e) => {
          const v = e.target.value;
          debounce((prev) => ({ ...prev, cuisine: v }));
        }}
        className={input}
      />
      {(value.stars || value.country || value.cuisine) && (
        <button
          onClick={() => onChange({ stars: "", country: "", cuisine: "" })}
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
