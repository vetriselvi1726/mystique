import { getProducts } from '../../../lib/db';
import ProductDetailClient from './ProductDetailClient';
import { notFound } from 'next/navigation';

export const revalidate = 0; // Ensure fresh data on every render

export default async function Page({ params }) {
  const { id } = params;
  const products = await getProducts();
  
  const product = products.find(p => p.id === id);
  if (!product) {
    notFound();
  }

  // Find related products in same category (excluding current)
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <ProductDetailClient 
      product={product} 
      relatedProducts={relatedProducts} 
    />
  );
}
