import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 md:ml-64 md:px-8 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}