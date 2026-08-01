"use server";

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function updateAppointmentStatus(id: number, newStatus: string, clientEmail?: string, clientName?: string) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // 1. تحديث الحالة في قاعدة البيانات
    const { error } = await supabase
      .from('appointments')
      .update({ statut: newStatus })
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    // 2. إرسال الإيميل فقط عند التأكيد وتوفر الإيميل
    if (newStatus === 'Confirmé' && clientEmail && resend) {
      try {
        // تم التعديل هنا: وضعنا إيميل العميل (mabrouk3434@gmail.com) في خانة `to`
        const { data, error } = await resend.emails.send({
          from: 'onboarding@resend.dev', // ملاحظة: إذا كان لديك دومين خاص، غيّر هذا إلى name@yourdomain.com
          to: [clientEmail], // هنا يذهب الإيميل إلى عنوان العميل (mabrouk3434@gmail.com)
          subject: 'Rendez-vous Confirmé',
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; border: 1px solid #ddd;">
                <h2 style="color: #333;">Rendez-vous Confirmé ✅</h2>
                <p>Bonjour <strong>${clientName || 'Client'}</strong>,</p>
                <p>Nous avons le plaisir de vous informer que votre rendez-vous a été confirmé avec succès.</p>
                <p>Merci de votre confiance.</p>
                <br>
                <p style="color: #666; font-size: 12px; border-top: 1px solid #eee; padding-top: 10px;">
                  Ceci est un message automatique, merci de ne pas y répondre.
                </p>
              </div>
            </div>
          `
        });

        if (error) {
          console.error('❌ Resend error details:', error);
        } else {
          console.log(`✅ Email sent to ${clientEmail}`);
        }
      } catch (emailError) {
        console.error('❌ Failed to send email:', emailError);
      }
    }

    revalidatePath('/admin/appointments');
    return { success: true };
    
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}