import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(req: Request) {
  if (!supabaseUrl || !supabaseServiceKey) return NextResponse.json({ error: "Config missing" }, { status: 500 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  try {
    const { count, error: countError } = await supabase.from('appointments').select('*', { count: 'exact', head: true });
    if (countError) throw countError;

    const { data, error } = await supabase.from('appointments').select('*').range(from, to).order('created_at', { ascending: false });
    if (error) throw error;

    return NextResponse.json({ data, total: count }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!supabaseUrl || !supabaseServiceKey) return NextResponse.json({ error: "Config missing" }, { status: 500 });
  try {
    const body = await req.json();
    // ✨ استقبال حقل الإيميل القادم من الواجهة
    const { nom, telephone, langue, date_rdv, heure_rdv, statut, email } = body;
    
    if (!nom || !telephone || !date_rdv || !heure_rdv) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // ✨ إضافة الإيميل عند الإدراج في قاعدة البيانات
    const { data, error } = await supabase.from('appointments').insert([{ 
      nom, telephone, langue, date_rdv, heure_rdv, 
      statut: statut || 'En attente',
      email: email || null // إذا لم يكتب العميل إيميلاً، يُدرج كـ null
    }]).select();

    if (error) throw error;
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!supabaseUrl || !supabaseServiceKey) return NextResponse.json({ error: "Config missing" }, { status: 500 });
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}