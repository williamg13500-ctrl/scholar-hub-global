interface SectionTabsProps<T extends string> {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  label?: string;
}

/** Segmented in-page navigation used on detail pages (Overview / Programs / Courses …). */
function SectionTabs<T extends string>({ tabs, active, onChange, label = "Section" }: SectionTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto rounded-xl border border-border/50 bg-card/40 p-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 font-heading text-[13px] transition-colors ${
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
            }`}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span className="ml-1.5 font-body text-[11px] opacity-70">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SectionTabs;
