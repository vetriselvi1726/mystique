import { NextResponse } from 'next/server';
import supabase from '../../../lib/supabase';
import { verifyToken } from '../../../lib/auth';

async function isAdmin(request) {
  const sessionCookie = request.cookies.get('mystique_session')?.value;
  if (!sessionCookie) return false;
  const payload = await verifyToken(sessionCookie);
  return payload && payload.role === 'admin';
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');
  const type = searchParams.get('type');
  const material = searchParams.get('material');

  let query = supabase.from('products').select('*');

  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,subcategory.ilike.%${search}%`);
  }

  if (type) {
    query = query.ilike('category', `%${type}%`);
  }

  if (material) {
    query = query.ilike('material', `%${material}%`);
  }

  const { data: products, error } = await query;

  if (error) {
    console.error('Products GET error:', error);
    return NextResponse.json([], { status: 500 });
  }

  // Fetch images and tags for each product
  const productIds = products.map(p => p.id);

  const { data: allImages } = await supabase
    .from('product_images')
    .select('*')
    .in('product_id', productIds.length > 0 ? productIds : ['__none__'])
    .order('sort_order', { ascending: true });

  const { data: allTags } = await supabase
    .from('product_tags')
    .select('*')
    .in('product_id', productIds.length > 0 ? productIds : ['__none__']);

  // Map images and tags to products, converting snake_case to camelCase
  const enriched = products.map(p => ({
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
    images: (allImages || []).filter(img => img.product_id === p.id).map(img => img.image_path),
    tags: (allTags || []).filter(tag => tag.product_id === p.id).map(tag => tag.tag)
  }));

  return NextResponse.json(enriched);
}

export async function POST(request) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
  }

  try {
    const data = await request.json();
    const { name, category, subcategory, price, originalPrice, discount, material, color, careInstruction, description, stock, image, hoverImage, images, tags } = data;

    if (!name || !category || !price) {
      return NextResponse.json({ success: false, error: 'Name, category, and price are required.' }, { status: 400 });
    }

    const idPrefix = category.toLowerCase().startsWith('j') ? 'jew-' : 'sar-';
    const newId = idPrefix + String(Date.now()).slice(-6);

    const newProduct = {
      id: newId,
      name,
      category,
      subcategory: subcategory || '',
      price: Number(price),
      original_price: Number(originalPrice || price),
      discount: Number(discount || 0),
      material: material || '',
      color: color || '',
      color_details: '',
      care_instruction: careInstruction || '',
      description: description || '',
      stock: Number(stock !== undefined ? stock : 5),
      rating: 5.0,
      reviews: 0,
      image: image || 'images/products/placeholder.jpeg',
      hover_image: hoverImage || image || 'images/products/placeholder.jpeg'
    };

    const { error: insertError } = await supabase.from('products').insert(newProduct);
    if (insertError) {
      console.error('Product insert error:', insertError);
      return NextResponse.json({ success: false, error: 'Failed to create product.' }, { status: 500 });
    }

    // Insert images
    const imageList = images || [image || 'images/products/placeholder.jpeg'];
    if (imageList.length > 0) {
      const imageRows = imageList.map((img, i) => ({
        product_id: newId,
        image_path: img,
        sort_order: i
      }));
      await supabase.from('product_images').insert(imageRows);
    }

    // Insert tags
    if (tags && tags.length > 0) {
      const tagRows = tags.map(t => ({ product_id: newId, tag: t }));
      await supabase.from('product_tags').insert(tagRows);
    }

    // Return camelCase format for frontend
    const responseProduct = {
      id: newId,
      name,
      category,
      subcategory: subcategory || '',
      price: Number(price),
      originalPrice: Number(originalPrice || price),
      discount: Number(discount || 0),
      material: material || '',
      color: color || '',
      careInstruction: careInstruction || '',
      description: description || '',
      stock: Number(stock !== undefined ? stock : 5),
      rating: 5.0,
      reviews: 0,
      image: image || 'images/products/placeholder.jpeg',
      hoverImage: hoverImage || image || 'images/products/placeholder.jpeg',
      images: imageList,
      tags: tags || []
    };

    return NextResponse.json({ success: true, product: responseProduct });
  } catch (error) {
    console.error('Create Product API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
