import { Lightbulb } from "lucide-react";

export default function InsightsList({ insights }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-3 flex items-center gap-2 font-semibold">
        <Lightbulb size={18} className="text-amber-500" /> Key insights
      </h3>
      <ul className="space-y-2 text-sm text-slate-700">
        {insights.map((t, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}