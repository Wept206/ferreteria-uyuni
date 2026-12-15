import type { Category } from "@/lib/types";

export default function CategoryFilter({
  categories,
  active,
  onChange,
}: {
  categories: Category[];
  active: string;
  onChange: (slug: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange("all")}
        className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
          active === "all"
            ? "border-brand-500 bg-brand-500 text-white"
            : "border-steel-200 text-steel-600 hover:border-steel-300"
        }`}
      >
        Todo
      </button>
      {categories.map((c) => (
        <button
          key={c.slug}
          onClick={() => onChange(c.slug)}
          className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
            active === c.slug
              ? "border-brand-500 bg-brand-500 text-white"
              : "border-steel-200 text-steel-600 hover:border-steel-300"
          }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
