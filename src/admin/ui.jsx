// Shared look for the admin panel (dark, Taskplus-style).
export const ACCENT = "#338ced"; // validated dark-mode blue (dataviz palette, slot 1)

export const btn =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
export const btnPrimary = `${btn} bg-[#338ced] text-white hover:bg-[#4a9af0]`;
export const btnGhost = `${btn} border border-[#2c2c31] bg-[#1c1c20] text-zinc-200 hover:bg-[#25252a]`;
export const input =
  "w-full bg-[#141416] border border-[#2c2c31] rounded-xl px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#338ced]";
export const panel = "bg-[#18181b] border border-[#26262b] rounded-2xl";

export function PageHeader({ crumb, title, icon, actions }) {
  const Icon = icon;
  return (
    <header className="space-y-6">
      <p className="text-sm text-zinc-500">
        Admin <span className="mx-2 text-zinc-700">/</span>
        <span className="text-zinc-200">{crumb}</span>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-4 text-3xl md:text-4xl font-semibold tracking-tight text-white">
          <span className="grid place-items-center w-12 h-12 rounded-xl bg-[#338ced]/90 text-white shadow-[0_8px_24px_-8px_#338ced]">
            <Icon size={24} />
          </span>
          {title}
        </h1>
        {actions}
      </div>
    </header>
  );
}

/** Segmented control styled like the Kanban / List / Timeline tabs. */
export function Tabs({ value, onChange, options }) {
  return (
    <div className="inline-flex p-1 rounded-xl bg-[#141416] border border-[#26262b]" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`px-4 py-1.5 rounded-lg text-sm transition-colors ${
            value === o.value ? "bg-[#26262b] text-white shadow-sm border border-[#34343a]" : "text-zinc-500 hover:text-zinc-200 border border-transparent"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Pill({ children, tone = "zinc" }) {
  const tones = {
    zinc: "bg-[#26262b] text-zinc-300",
    blue: "bg-[#338ced]/15 text-[#7cb6f5]",
    orange: "bg-orange-500/10 text-orange-300",
  };
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs ${tones[tone]}`}>{children}</span>;
}
