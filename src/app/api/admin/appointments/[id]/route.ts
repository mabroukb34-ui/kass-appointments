import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const { statut } = await request.json();

    const { data: rdv, error: findError } = await supabase
      .from('rendez_vous')
      .select('agence_id')
      .eq('id', id)
      .single();

    if (findError || !rdv) {
      return NextResponse.json(
        { error: 'Rendez-vous non trouvé' },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from('rendez_vous')
      .update({ statut })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: 'Erreur de mise à jour' },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Erreur interne' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const { error } = await supabase
      .from('rendez_vous')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: 'Erreur de suppression' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Rendez-vous supprimé',
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Erreur interne' },
      { status: 500 }
    );
  }
}