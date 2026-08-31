import { NextResponse } from 'next/server';
import supabase from '../../../../lib/supabase';
import { verifyToken } from '../../../../lib/auth';

async function isAdmin(request) {
  const sessionCookie = request.cookies.get('mystique_session')?.value;
  if (!sessionCookie) return false;
  const payload = await verifyToken(sessionCookie);
  return payload && payload.role === 'admin';
}

export async function GET(request, { params }) {
  const { id } = params;

  const { data: p, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !p) {
    return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
  }

  // Fetch images and tags
  const { data: images } = await supabase
    .from('product_images')
    .select('image_path, sort_order')
    .eq('product_id', id)
    .order('sort_order', { ascending: true });

  const { data: tags } = await supabase
    .from('product_tags')
    .select('tag')
    .eq('product_id', id);

  const product = {
    id: p.id,
    name: p.name,
    category: p.category,
    subcategory: p.subcategory || '',
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : Number(p.price),
    discount: Number(p.discount || 0),
    material: p.material || '',
    color: p.color || '',
    colorDetails: p.color_details || '',
    careInstruction: p.care_instruction || '',
    description: p.description || '',
    stock: p.stock,
    rating: Number(p.rating || 0),
    reviews: p.reviews || 0,
    image: p.image || 'images/products/placeholder.jpeg',
    hoverImage: p.hover_image || p.image || 'images/products/placeholder.jpeg',
    images: (images || []).map(img => img.image_path),
    tags: (tags || []).map(t => t.tag)
  };

  return NextResponse.json(product);
}

export async function PUT(request, { params }) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
  }

  const { id } = params;
  try {
    const data = await request.json();

    // Build the update object with snake_case columns
    const updateData = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.subcategory !== undefined) updateData.subcategory = data.subcategory;
    if (data.price !== undefined) updateData.price = Number(data.price);
    if (data.originalPrice !== undefined) updateData.original_price = Number(data.originalPrice);
    if (data.discount !== undefined) updateData.discount = Number(data.discount);
    if (data.material !== undefined) updateData.material = data.material;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.colorDetails !== undefined) updateData.color_details = data.colorDetails;
    if (data.careInstruction !== undefined) updateData.care_instruction = data.careInstruction;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.stock !== undefined) updateData.stock = Number(data.stock);
    if (data.image !== undefined) updateData.image = data.image;
    if (data.hoverImage !== undefined) updateData.hover_image = data.hoverImage;

    const { data: updated, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !updated) {
      console.error('Product update error:', error);
      return NextResponse.json({ success: false, error: 'Product not found or update failed.' }, { status: 404 });
    }

    // Update images if provided
    if (data.images) {
      await supabase.from('product_images').delete().eq('product_id', id);
      const imageRows = data.images.map((img, i) => ({
        product_id: id,
        image_path: img,
        sort_order: i
      }));
      if (imageRows.length > 0) {
        await supabase.from('product_images').insert(imageRows);
      }
    }

    // Update tags if provided
    if (data.tags) {
      await supabase.from('product_tags').delete().eq('product_id', id);
      if (data.tags.length > 0) {
        const tagRows = data.tags.map(t => ({ product_id: id, tag: t }));
        await supabase.from('product_tags').insert(tagRows);
      }
    }

    // Return camelCase
    const product = {
      id: updated.id,
      name: updated.name,
      category: updated.category,
      subcategory: updated.subcategory || '',
      price: Number(updated.price),
      originalPrice: updated.original_price ? Number(updated.original_price) : Number(updated.price),
      discount: Number(updated.discount || 0),
      material: updated.material || '',
      color: updated.color || '',
      careInstruction: updated.care_instruction || '',
      description: updated.description || '',
      stock: updated.stock,
      image: updated.image,
      hoverImage: updated.hover_image
    };

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Update Product API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
  }

  const { id } = params;
  try {
    // 1. Delete associated order items to bypass foreign key ON DELETE RESTRICT constraint
    const { error: orderItemsError } = await supabase
      .from('order_items')
      .delete()
      .eq('product_id', id);

    if (orderItemsError) {
      console.error('Failed to clean up order items referencing product:', orderItemsError);
    }

    // 2. Delete product from products table (CASCADE handles product_images, product_tags, and restock_requests)
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Product delete error:', error);
      return NextResponse.json({ success: false, error: 'Product not found or delete failed.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete Product API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
