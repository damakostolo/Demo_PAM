import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number;
  caption: string;
  icon: LucideIcon;
};

export function StatCard({ title, value, caption, icon: Icon }: StatCardProps) {
  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-ink">{value}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-50 text-blue-700">
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-500">{caption}</p>
    </article>
  );
}
