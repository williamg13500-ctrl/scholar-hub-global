import { Search } from "lucide-react";

export const SearchInput = ({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
}) => (
  <div className="relative w-full sm:max-w-sm">
    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
    <input
      type="search"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-border/60 bg-card/50 py-2.5 pl-9 pr-3 font-body text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60"
    />
  </div>
);

export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  allLabel = "All",
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | "all";
  onChange: (v: T | "all") => void;
  allLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 font-heading text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </span>
      {[{ value: "all" as const, label: allLabel }, ...options].map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value as T | "all")}
          className={`rounded-full border px-3 py-1 font-body text-xs transition-colors ${
            value === opt.value
              ? "border-primary/60 bg-primary/10 text-primary"
              : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-2xl border border-dashed border-border/60 bg-card/20 p-10 text-center">
    <p className="font-body text-sm text-muted-foreground">{message}</p>
  </div>
);

export const ResultCount = ({ count, noun }: { count: number; noun: string }) => (
  <p aria-live="polite" className="font-body text-xs text-muted-foreground">
    {count} {noun}
    {count === 1 ? "" : "s"}
  </p>
);
