'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// التحقق من صحة الإدخالات
const rendezVousSchema = z.object({
  nom: z.string().min(2, 'Le nom est requis'),
  telephone: z.string().min(8, 'Téléphone invalide'),
  langue: z.string().default('fr'),
  date_debut: z.string().datetime(),
  date_fin: z.string().datetime(),
  agence_id: z.string().uuid(),
  // client_id اختياري (يمكن إنشاء عميل جديد)
});

export async function createRendezVous(formData: FormData) {
  const rawData = {
    nom: formData.get('nom') as string,
    telephone: formData.get('telephone') as string,
    langue: formData.get('langue') as string || 'fr',
    date_debut: formData.get('date_debut') as string,
    date_fin: formData.get('date_fin') as string,
    agence_id: formData.get('agence_id') as string,
  };

  try {
    // 1. التحقق
    const validated = rendezVousSchema.parse(rawData);

    // 2. البحث عن عميل موجود أو إنشاؤه
    let clientId: string | null = null;
    const { data: existingClient } = await supabase
      .from('clients')
      .select('id')
      .eq('telephone', validated.telephone)
      .eq('agence_id', validated.agence_id)
      .maybeSingle();

    if (existingClient) {
      clientId = existingClient.id;
    } else {
      // إنشاء عميل جديد
      const { data: newClient, error: clientError } = await supabase
        .from('clients')
        .insert({
          nom: validated.nom,
          telephone: validated.telephone,
          langue: validated.langue,
          agence_id: validated.agence_id,
        })
        .select('id')
        .single();

      if (clientError) throw clientError;
      clientId = newClient.id;
    }

    // 3. إنشاء rendez-vous
    const { data, error } = await supabase
      .from('rendez_vous')
      .insert({
        client_id: clientId,
        agence_id: validated.agence_id,
        date_debut: validated.date_debut,
        date_fin: validated.date_fin,
        statut: 'En attente',
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/admin/appointments');
    return { success: true, data };
  } catch (err: any) {
    console.error(err);
    return { success: false, error: err.message || 'Erreur lors de la création' };
  }
}