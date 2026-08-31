import { getProducts } from '../lib/db';
import HomeClient from './HomeClient';

export const revalidate = 0; // Disable caching so edits show immediately

export default async function Page() {
  const products = await getProducts();
  // Get trending products (we can take the first 4 items)
  const trendingProducts = products.slice(0, 4);
  
  return <HomeClient initialProducts={trendingProducts} />;
}
