"use client";

import { useState, useEffect } from "react";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";

type Appointment = {
  id: string;
  nom: string;
  telephone: string;
  langue: string;
  date_rdv: string;
  heure_rdv: string;
  statut: string;
  created_at: string;
};

export default function AdminAppointments() {
  const { isSignedIn, user, isLoaded } = useUser();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // جلب البيانات فقط إذا كان المستخدم موثقاً
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/appointments");
        if (!res.ok) throw new Error("Erreur lors du chargement");
        const data = await res.json();
        setAppointments(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [isLoaded, isSignedIn]);

  // عرض شاشة التحميل أو طلب تسجيل الدخول
  if (!isLoaded) return <div className="p-8 text-white">Chargement...</div>;
  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
        <h1 className="text-2xl font-bold mb-4">Accès réservé aux administrateurs</h1>
        <SignInButton mode="modal">
          <button className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold hover:bg-indigo-500">
            Se connecter
          </button>
        </SignInButton>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">📋 Liste des rendez-vous</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">{user?.primaryEmailAddress?.emailAddress}</span>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>

        {loading && <p className="text-slate-400">Chargement...</p>}
        {error && <p className="text-red-400">❌ {error}</p>}

        {!loading && !error && (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5 backdrop-blur">
            <table className="w-full table-auto text-sm">
              <thead className="border-b border-white/10 bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left">Nom</th>
                  <th className="px-4 py-3 text-left">Téléphone</th>
                  <th className="px-4 py-3 text-left">Langue</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Heure</th>
                  <th className="px-4 py-3 text-left">Statut</th>
                  <th className="px-4 py-3 text-left">Créé le</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Aucun rendez-vous pour le moment.
                    </td>
                  </tr>
                ) : (
                  appointments.map((app) => (
                    <tr key={app.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="px-4 py-3">{app.nom}</td>
                      <td className="px-4 py-3">{app.telephone}</td>
                      <td className="px-4 py-3">{app.langue === "ar" ? "العربية" : "Français"}</td>
                      <td className="px-4 py-3">{new Date(app.date_rdv).toLocaleDateString("fr-FR")}</td>
                      <td className="px-4 py-3">{app.heure_rdv.slice(0, 5)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          app.statut === "En attente" ? "bg-yellow-500/20 text-yellow-300" :
                          app.statut === "Confirmé" ? "bg-green-500/20 text-green-300" :
                          "bg-red-500/20 text-red-300"
                        }`}>
                          {app.statut}
                        </span>
                      </td>
                      <td className="px-4 py-3">{new Date(app.created_at).toLocaleString("fr-FR")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}