import { ClerkProvider, UserButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <div className="min-h-screen bg-slate-950">
        <nav className="border-b border-white/10 bg-slate-900/80 backdrop-blur px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-white font-bold">Dashboard</Link>
            <Link href="/admin/appointments" className="text-slate-300 hover:text-white">Rendez-vous</Link>
            <Link href="/admin/clients" className="text-slate-300 hover:text-white">Clients</Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">
              {/* قراءة الاسم من user_metadata */}
              <UserInfo />
            </span>
            <UserButton afterSignOutUrl="/" />
          </div>
        </nav>
        <main className="p-6">{children}</main>
      </div>
    </ClerkProvider>
  );
}

// مكون صغير لقراءة الاسم
function UserInfo() {
  const { user } = useUser();
  if (!user) return null;
  const fullName = user.fullName || user.primaryEmailAddress?.emailAddress || 'Utilisateur';
  return <span>{fullName}</span>;
}