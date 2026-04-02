import Sidebar from './Sidebar';

export default function GlobalLayout({ children }) {
  return (
    <div className="flex h-screen bg-[#0d1117]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
