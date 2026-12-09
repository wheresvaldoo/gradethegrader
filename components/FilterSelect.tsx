'use client';

import { useRouter } from 'next/navigation';

type Option = string | { value: string; label: string };

export default function FilterSelect({
  label,
  param,
  value,
  params,
  options,
  allLabel,
  basePath = '/search',
}: {
  label: string;
  param: string;
  value: string;
  params: Record<string, string>;
  options: Option[];
  allLabel?: string;
  basePath?: string;
}) {
  const router = useRouter();
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select
        className="input"
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams();
          for (const [k, v] of Object.entries({ ...params, [param]: e.target.value })) if (v) next.set(k, v);
          router.push(`${basePath}${next.size ? `?${next}` : ''}`);
        }}
      >
        {allLabel && <option value="">{allLabel}</option>}
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}
