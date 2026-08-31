import { NextResponse } from 'next/server';
import supabase from '../../../lib/supabase';
import { verifyToken } from '../../../lib/auth';

export async function POST(request) {
  try {
    const { items, customer } = await request.json();
    
    if (!items || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Cart is empty.' }, { status: 400 });
    }

    const itemIds = items.map(i => i.id);

    // 1. Fetch current stock from Supabase
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('id, name, stock')
      .in('id', itemIds);

    if (fetchError) {
      console.error('Order stock fetch error:', fetchError);
      return NextResponse.json({ success: false, error: 'Failed to verify stock.' }, { status: 500 });
    }

    const outOfStockItems = [];

    // 2. Stock Validation Check
    for (const orderItem of items) {
      const dbProduct = products.find(p => p.id === orderItem.id);
      if (!dbProduct) {
        return NextResponse.json({ success: false, error: `Product '${orderItem.name}' not found in catalog.` }, { status: 400 });
      }

      if (orderItem.quantity > dbProduct.stock) {
        outOfStockItems.push({
          id: dbProduct.id,
          name: dbProduct.name,
          requested: orderItem.quantity,
          available: dbProduct.stock
        });
      }
    }

    if (outOfStockItems.length > 0) {
      const errorMsg = outOfStockItems.map(item => 
        `Requested ${item.requested} of '${item.name}', but only ${item.available} units are in stock.`
      ).join(' ');
      return NextResponse.json({ success: false, error: errorMsg, outOfStock: true }, { status: 400 });
    }

    // 3. Decrement stock for each product
    for (const orderItem of items) {
      const dbProduct = products.find(p => p.id === orderItem.id);
      const newStock = Math.max(0, dbProduct.stock - orderItem.quantity);

      await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', orderItem.id);
    }

    // 4. Create order record
    const orderId = `MB-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const { error: orderError } = await supabase.from('orders').insert({
      order_id: orderId,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      state: customer.state || '',
      pincode: customer.pincode || '',
      delivery_method: customer.delivery || 'standard',
      payment_method: customer.payment || 'card',
      subtotal,
      status: 'placed'
    });

    if (orderError) {
      console.error('Order insert error:', orderError);
      return NextResponse.json({ success: false, error: 'Failed to save order.' }, { status: 500 });
    }

    // 5. Insert order items
    const orderItems = items.map(item => ({
      order_id: orderId,
      product_id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) {
      console.error('Order items insert error:', itemsError);
    }

    return NextResponse.json({ success: true, orderId });
  } catch (err) {
    console.error('Order API error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const sessionCookie = request.cookies.get('mystique_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(sessionCookie);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch orders for this user by email
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .ilike('customer_email', payload.email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Orders GET error:', error);
      return NextResponse.json([], { status: 500 });
    }

    // Fetch order items for all these orders
    const orderIds = (orders || []).map(o => o.order_id);
    let allItems = [];
    if (orderIds.length > 0) {
      const { data: items } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);
      allItems = items || [];
    }

    // Map to frontend format
    const mapped = (orders || []).map(o => ({
      orderId: o.order_id,
      status: o.status,
      subtotal: Number(o.subtotal),
      createdAt: o.created_at,
      items: allItems
        .filter(i => i.order_id === o.order_id)
        .map(i => ({
          id: i.product_id,
          name: i.name,
          price: Number(i.price),
          quantity: i.quantity
        }))
    }));

    return NextResponse.json(mapped);
  } catch (err) {
    console.error('Orders GET error:', err);
    return NextResponse.json([], { status: 500 });
  }
}
