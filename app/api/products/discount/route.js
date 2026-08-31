import { NextResponse } from 'next/server';
import supabase from '../../../../lib/supabase';
import { verifyToken } from '../../../../lib/auth';

async function isAdmin(request) {
  const sessionCookie = request.cookies.get('mystique_session')?.value;
  if (!sessionCookie) return false;
  const payload = await verifyToken(sessionCookie);
  return payload && payload.role === 'admin';
}

export async function POST(request) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
  }

  try {
    const { scope, productId, discountPercent } = await request.json();
    const P = Number(discountPercent);

    if (isNaN(P) || P < 0 || P > 100) {
      return NextResponse.json({ success: false, error: 'Invalid discount percentage.' }, { status: 400 });
    }

    // Fetch relevant products
    let query = supabase.from('products').select('id, price, original_price');
    if (scope === 'individual' && productId) {
      query = query.eq('id', productId);
    }

    const { data: products, error: fetchError } = await query;
    if (fetchError) {
      console.error('Discount fetch error:', fetchError);
      return NextResponse.json({ success: false, error: 'Failed to fetch products.' }, { status: 500 });
    }

    let updatedCount = 0;

    for (const p of products) {
      const original = p.original_price ? Number(p.original_price) : Number(p.price);
      const calculatedPrice = P > 0 ? Math.round(original * (1 - P / 100)) : original;

      const { error: updateError } = await supabase
        .from('products')
        .update({
          price: calculatedPrice,
          original_price: original,
          discount: P
        })
        .eq('id', p.id);

      if (!updateError) updatedCount++;
    }

    return NextResponse.json({ 
      success: true, 
      message: `Successfully updated discount for ${updatedCount} products.` 
    });
  } catch (err) {
    console.error('Discount API Error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
