import { NextResponse } from 'next/server';
import supabase from '../../../../lib/supabase';

export async function POST(request) {
  try {
    const { productId, productName, email } = await request.json();

    if (!productId || !email) {
      return NextResponse.json({ success: false, error: 'Product ID and Email are required.' }, { status: 400 });
    }

    // Check if already requested
    const { data: existing } = await supabase
      .from('restock_requests')
      .select('id')
      .eq('product_id', productId)
      .ilike('email', email)
      .single();

    if (existing) {
      return NextResponse.json({ success: true, message: 'Notification already registered.' });
    }

    const newRequest = {
      id: `req-${Date.now()}`,
      product_id: productId,
      product_name: productName || 'Unknown Product',
      email,
      notified: false,
      created_at: new Date().toISOString()
    };

    const { error: insertError } = await supabase.from('restock_requests').insert(newRequest);
    if (insertError) {
      console.error('Restock insert error:', insertError);
      return NextResponse.json({ success: false, error: 'Failed to save restock request.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Restock notification request saved successfully.' });
  } catch (err) {
    console.error('Restock API error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { data: requests, error } = await supabase
      .from('restock_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Restock fetch error:', error);
      return NextResponse.json([]);
    }

    // Map to frontend format (camelCase)
    const mapped = (requests || []).map(r => ({
      id: r.id,
      productId: r.product_id,
      productName: r.product_name,
      email: r.email,
      createdAt: r.created_at
    }));

    return NextResponse.json(mapped);
  } catch (err) {
    console.error('Restock GET error:', err);
    return NextResponse.json([]);
  }
}
