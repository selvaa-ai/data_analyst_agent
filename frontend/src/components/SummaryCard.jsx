const TONES = {
  indigo: "bg-indigo-50 text-indigo-600",
  purple: "bg-purple-50 text-purple-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};

export default function SummaryCard({ label, value, icon: Icon, tone = "indigo" }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${TONES[tone]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="truncate text-2xl font-semibold">{value}</p>
      </div>
    </div>
  );
}