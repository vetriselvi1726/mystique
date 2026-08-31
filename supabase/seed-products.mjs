/**
 * Seed Script — Migrates local products.json data to Supabase
 * 
 * Run with: node supabase/seed-products.mjs
 * 
 * Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

import ws from 'ws';

const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: { transport: ws }
});

async function seed() {
  console.log('Reading products.json...');
  const raw = readFileSync(join(__dirname, '..', 'data', 'products.json'), 'utf8');
  const products = JSON.parse(raw);
  console.log(`Found ${products.length} products to seed.`);

  let successCount = 0;

  for (const p of products) {
    // Insert product (snake_case columns)
    const productRow = {
      id: p.id,
      name: p.name,
      category: p.category,
      subcategory: p.subcategory || '',
      price: Number(p.price),
      original_price: p.originalPrice ? Number(p.originalPrice) : Number(p.price),
      discount: Number(p.discount || 0),
      material: p.material || '',
      color: p.color || '',
      color_details: p.colorDetails || '',
      care_instruction: p.careInstruction || '',
      description: p.description || '',
      stock: Number(p.stock || 0),
      rating: Number(p.rating || 0),
      reviews: Number(p.reviews || 0),
      image: p.image || '',
      hover_image: p.hoverImage || p.image || ''
    };

    const { error: prodErr } = await supabase.from('products').upsert(productRow, { onConflict: 'id' });
    if (prodErr) {
      console.error(`  ✗ Product ${p.id}: ${prodErr.message}`);
      continue;
    }

    // Insert images
    if (p.images && p.images.length > 0) {
      // Delete existing images first (for upsert)
      await supabase.from('product_images').delete().eq('product_id', p.id);
      const imageRows = p.images.map((img, i) => ({
        product_id: p.id,
        image_path: img,
        sort_order: i
      }));
      const { error: imgErr } = await supabase.from('product_images').insert(imageRows);
      if (imgErr) {
        console.error(`  ✗ Images for ${p.id}: ${imgErr.message}`);
      }
    }

    // Insert tags
    if (p.tags && p.tags.length > 0) {
      await supabase.from('product_tags').delete().eq('product_id', p.id);
      const tagRows = p.tags.map(t => ({ product_id: p.id, tag: t }));
      const { error: tagErr } = await supabase.from('product_tags').insert(tagRows);
      if (tagErr) {
        console.error(`  ✗ Tags for ${p.id}: ${tagErr.message}`);
      }
    }

    successCount++;
    console.log(`  ✓ ${p.id} — ${p.name}`);
  }

  console.log(`\nDone! Seeded ${successCount}/${products.length} products into Supabase.`);
}

seed().catch(err => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
