import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";

export default function EmptyState({ title, text, to, action }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-lavender-100 text-brand-600">
        <Inbox size={26} />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
      <Link
        to={to}
        className="mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        {action}
      </Link>
    </div>
  );
}