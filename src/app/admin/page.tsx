"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    enAttente: 0,
    confirme: 0,
    annule: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/appointments?limit=100'); // نطلب عدد كبير لضمان جلب الكل للحسابات
        if (res.ok) {
          const json = await res.json();
          // ✨ التصحيح هنا: أخذنا json.data بدلاً من json مباشرة
          const data = json.data || []; 
          
          setStats({
            total: data.length,
            enAttente: data.filter((appt: any) => appt.statut === 'En attente').length,
            confirme: data.filter((appt: any) => appt.statut === 'Confirmé').length,
            annule: data.filter((appt: any) => appt.statut === 'Annulé').length,
          });
        }
      } catch (error) {
        console.error("Erreur lors du chargement des stats", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="p-6 text-white bg-slate-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">📊 Tableau de bord</h1>
      
      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800 p-6 rounded-lg shadow border border-slate-700">
          <p className="text-gray-400 text-sm">Total des rendez-vous</p>
          <p className="text-2xl font-bold mt-2">{stats.total}</p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg shadow border border-yellow-700/50">
          <p className="text-yellow-400 text-sm">En attente</p>
          <p className="text-2xl font-bold mt-2">{stats.enAttente}</p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg shadow border border-green-700/50">
          <p className="text-green-400 text-sm">Confirmé</p>
          <p className="text-2xl font-bold mt-2">{stats.confirme}</p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg shadow border border-red-700/50">
          <p className="text-red-400 text-sm">Annulé</p>
          <p className="text-2xl font-bold mt-2">{stats.annule}</p>
        </div>
      </div>

      {/* زر الانتقال إلى جدول المواعيد */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold">Gérer les rendez-vous</h2>
          <p className="text-gray-400 text-sm mt-1">Consultez, modifiez ou ajoutez de nouveaux rendez-vous.</p>
        </div>
        <Link href="/admin/appointments" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition text-white font-medium">
          Voir la liste →
        </Link>
      </div>
    </div>
  );
}