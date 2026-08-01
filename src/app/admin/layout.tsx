import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-900 text-white">
      {/* الشريط الجانبي */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 p-6 hidden md:flex flex-col fixed h-full">
        <h1 className="text-xl font-bold mb-10 text-blue-500">Admin Panel</h1>
        <nav className="flex flex-col space-y-4">
          <Link href="/admin" className="hover:text-blue-400 transition">📊 Dashboard</Link>
          <Link href="/admin/appointments" className="hover:text-blue-400 transition">📋 Rendez-vous</Link>
        </nav>
      </aside>
      
      {/* المحتوى الرئيسي */}
      <main className="flex-1 md:ml-64">
        {children}
      </main>
    </div>
  );
}