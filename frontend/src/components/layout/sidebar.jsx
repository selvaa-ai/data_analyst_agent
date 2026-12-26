import { NavLink } from "react-router-dom";
import { UploadCloud, Table2, MessageSquare, BarChart3 } from "lucide-react";
import { useDataset } from "../../context/DatasetContext";

const NAV = [
  { to: "/upload", label: "Upload", icon: UploadCloud },
  { to: "/review", label: "Review", icon: Table2 },
  { to: "/chat", label: "Chat", icon: MessageSquare },
];

export default function Sidebar() {
  const { dataset } = useDataset();

  return (
    <>
      {/* Desktop / tablet sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-900 p-5 text-white md:flex">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
            <BarChart3 size={22} />
          </div>
          <span className="text-lg font-semibold">Data Analyst</span>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-navy-800"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {dataset && (
          <div className="mt-auto rounded-xl bg-navy-800 p-4 text-sm">
            <p className="text-xs uppercase tracking-wide text-slate-400">Current file</p>
            <p className="mt-1 truncate font-medium">{dataset.fileName}</p>
          </div>
        )}
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-white/10 bg-navy-900 py-2 md:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-4 py-1 text-xs ${
                isActive ? "text-indigo-300" : "text-slate-400"
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}