"use client";

import { useEffect, useState } from 'react';
import { updateAppointmentStatus } from '@/actions/appointments';
import toast from 'react-hot-toast';

interface Appointment {
  id: number;
  nom: string;
  telephone: string;
  langue: string;
  date_rdv: string;
  heure_rdv: string;
  statut: string;
  created_at: string;
  email?: string;
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [updatingIds, setUpdatingIds] = useState<number[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tous');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAppt, setNewAppt] = useState({ 
    nom: '', telephone: '', email: '', langue: 'fr', date_rdv: '', heure_rdv: '', statut: 'En attente' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAppointments = async (page: number = currentPage) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: '10' });
      const res = await fetch(`/api/admin/appointments?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      setAppointments(json.data);
      setTotalPages(Math.ceil(json.total / 10));
      setCurrentPage(page);
    } catch (error) { 
      toast.error('فشل في تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleStatusChange = async (id: number, newStatus: string, email?: string, nom?: string) => {
    if (updatingIds.includes(id)) return;
    setUpdatingIds((prev) => [...prev, id]);
    const result = await updateAppointmentStatus(id, newStatus, email, nom);
    if (result.success) {
      setAppointments((prev) => prev.map((appt) => (appt.id === id ? { ...appt, statut: newStatus } : appt)));
      toast.success('تم تحديث الحالة بنجاح');
    } else {
      toast.error('فشل تحديث الحالة: ' + result.error);
    }
    setUpdatingIds((prev) => prev.filter((uid) => uid !== id));
  };

  const handleDeleteAppointment = async (id: number) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الموعد؟')) return;
    try {
      const res = await fetch(`/api/admin/appointments?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAppointments();
        toast.success('تم حذف الموعد بنجاح');
      } else {
        toast.error('فشل حذف الموعد');
      }
    } catch (error) { 
      toast.error('حدث خطأ أثناء الحذف');
    }
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/appointments', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(newAppt) 
      });
      if (res.ok) { 
        setIsModalOpen(false); 
        setNewAppt({ nom: '', telephone: '', email: '', langue: 'fr', date_rdv: '', heure_rdv: '', statut: 'En attente' }); 
        fetchAppointments(); 
        toast.success('تم إضافة الموعد بنجاح');
      } else { 
        const err = await res.json(); 
        toast.error('خطأ في الإضافة: ' + err.error);
      }
    } catch (error) { 
      toast.error('حدث خطأ في الاتصال');
    } finally { 
      setIsSubmitting(false); 
    }
  };

  const formatDateTime = (date: string, time: string) => {
    if (!date || !time) return '—';
    try { return new Date(`${date}T${time}`).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } 
    catch (e) { return '—'; }
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesSearch = appt.nom.toLowerCase().includes(searchTerm.toLowerCase()) || appt.telephone.includes(searchTerm);
    const matchesStatus = filterStatus === 'Tous' || appt.statut === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) fetchAppointments(newPage);
  };

  return (
    <div className="p-6 text-white bg-slate-900 min-h-screen relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📋 Liste des rendez-vous</h1>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition font-medium">➕ Ajouter un rendez-vous</button>
      </div>

      <div className="mb-4 flex flex-wrap gap-4">
        <input 
          type="text" 
          placeholder="Rechercher par nom ou téléphone..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-[200px] bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
        />
        <select 
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
        >
          <option value="Tous">Tous les statuts</option>
          <option value="En attente">En attente</option>
          <option value="Confirmé">Confirmé</option>
          <option value="Annulé">Annulé</option>
        </select>
      </div>
      
      <div className="overflow-x-auto bg-slate-800 rounded-lg shadow">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400">Chargement des données...</div>
        ) : (
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Client</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Téléphone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Langue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Début</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-slate-800 divide-y divide-gray-700">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appt, index) => (
                  <tr key={appt.id || index} className="hover:bg-slate-700 transition">
                    <td className="px-6 py-4 whitespace-nowrap">{appt.nom || '—'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{appt.telephone || '—'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{appt.langue || '—'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{formatDateTime(appt.date_rdv, appt.heure_rdv)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={appt.statut}
                        disabled={updatingIds.includes(appt.id)}
                        onChange={(e) => handleStatusChange(appt.id, e.target.value, appt.email, appt.nom)}
                        className={`px-2 py-1 rounded-full text-xs font-semibold border-none outline-none cursor-pointer ${appt.statut === 'En attente' ? 'bg-yellow-800 text-yellow-100' : ''} ${appt.statut === 'Confirmé' ? 'bg-green-800 text-green-100' : ''} ${appt.statut === 'Annulé' ? 'bg-red-800 text-red-100' : ''}`}
                      >
                        <option value="En attente">En attente</option>
                        <option value="Confirmé">Confirmé</option>
                        <option value="Annulé">Annulé</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button 
                        onClick={() => handleDeleteAppointment(appt.id)}
                        className="text-red-500 hover:text-red-400 hover:bg-red-900/20 p-2 rounded-full transition"
                        title="Supprimer"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Aucun rendez-vous trouvé pour cette recherche.</td></tr>
              )}
            </tbody>
          </table>
        )}
        
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-center items-center p-4 gap-2 border-t border-gray-700">
            <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded disabled:opacity-50 transition">Précédent</button>
            <span className="px-3 py-1 bg-blue-600 rounded">{currentPage} / {totalPages}</span>
            <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded disabled:opacity-50 transition">Suivant</button>
          </div>
        )}
      </div>

      {/* النافذة المنبثقة (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl border border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Nouveau rendez-vous</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
            </div>
            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-300 mb-1">Nom du client</label><input required type="text" value={newAppt.nom} onChange={e => setNewAppt({...newAppt, nom: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500" /></div>
              <div><label className="block text-sm font-medium text-gray-300 mb-1">Téléphone</label><input required type="text" value={newAppt.telephone} onChange={e => setNewAppt({...newAppt, telephone: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500" /></div>
              <div><label className="block text-sm font-medium text-gray-300 mb-1">Email (pour les notifications)</label><input type="email" value={newAppt.email} onChange={e => setNewAppt({...newAppt, email: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500" /></div>
              <div><label className="block text-sm font-medium text-gray-300 mb-1">Langue</label><select value={newAppt.langue} onChange={e => setNewAppt({...newAppt, langue: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-300 mb-1">Date (rdv)</label><input required type="date" value={newAppt.date_rdv} onChange={e => setNewAppt({...newAppt, date_rdv: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500" /></div>
                <div><label className="block text-sm font-medium text-gray-300 mb-1">Heure (rdv)</label><input required type="time" value={newAppt.heure_rdv} onChange={e => setNewAppt({...newAppt, heure_rdv: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500" /></div>
              </div>
              <button disabled={isSubmitting} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded font-bold transition disabled:opacity-50">{isSubmitting ? 'Ajout en cours...' : 'Ajouter le rendez-vous'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}