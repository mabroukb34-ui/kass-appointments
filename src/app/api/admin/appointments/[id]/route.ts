import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { statut } = await request.json();
    const { id } = params;

    // التحقق من صلاحية المستخدم لهذه الوكالة (اختياري)
    // نستعلم عن rendez_vous أولاً للتأكد من agence_id
    const { data: rdv, error: findError } = await supabase
      .from('rendez_vous')
      .select('agence_id')
      .eq('id', id)
      .single();

    if (findError || !rdv) {
      return NextResponse.json({ error: 'Rendez-vous non trouvé' }, { status: 404 });
    }

    // هنا يمكنك إضافة تحقق إضافي: هل المستخدم ينتمي إلى هذه agence_id؟
    // (سيتم ذلك لاحقاً عبر RLS أو استعلام إضافي)

    const { data, error } = await supabase
      .from('rendez_vous')
      .update({ statut })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Erreur de mise à jour' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = params;

    const { error } = await supabase
      .from('rendez_vous')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Erreur de suppression' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Rendez-vous supprimé' });
  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}