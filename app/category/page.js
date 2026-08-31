'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '../../components/ProductCard';

function CategoryContent() {
  const searchParams = useSearchParams();
  
  // URL params
  const initialType = searchParams.get('type') || '';
  const initialMaterial = searchParams.get('material') || '';
  const initialSearch = searchParams.get('search') || '';

  // Local state
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState(initialSearch);
  const [selectedTypes, setSelectedTypes] = useState(initialType ? [initialType.toLowerCase()] : []);
  const [selectedMaterials, setSelectedMaterials] = useState(initialMaterial ? [initialMaterial] : []);
  const [selectedColor, setSelectedColor] = useState('');
  const [priceRange, setPriceRange] = useState(20000);
  const [sortBy, setSortBy] = useState('featured');

  // Load products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Update filters if search parameter changes in URL
  useEffect(() => {
    const searchVal = searchParams.get('search') || '';
    if (searchVal) setSearch(searchVal);

    const typeVal = searchParams.get('type') || '';
    if (typeVal) {
      setSelectedTypes([typeVal.toLowerCase()]);
    }

    const matVal = searchParams.get('material') || '';
    if (matVal) {
      setSelectedMaterials([matVal]);
    }
  }, [searchParams]);

  // Handle filter changes
  const handleTypeChange = (type) => {
    const value = type.toLowerCase();
    if (selectedTypes.includes(value)) {
      setSelectedTypes([]);
    } else {
      setSelectedTypes([value]);
    }
  };

  const handleMaterialChange = (mat) => {
    if (selectedMaterials.includes(mat)) {
      setSelectedMaterials(selectedMaterials.filter(m => m !== mat));
    } else {
      setSelectedMaterials([...selectedMaterials, mat]);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedTypes([]);
    setSelectedMaterials([]);
    setSelectedColor('');
    setPriceRange(20000);
    setSortBy('featured');
  };

  // Filter & Sort logic
  const filteredProducts = products.filter(p => {
    // Search
    if (search) {
      const q = search.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = (p.description || '').toLowerCase().includes(q);
      const matchMat = (p.material || '').toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchMat && !matchCat) return false;
    }

    // Type (saree vs jewellery)
    if (selectedTypes.length > 0) {
      const isSaree = selectedTypes.includes('saree') || selectedTypes.includes('sarees');
      const isJewel = selectedTypes.includes('jewellery') || selectedTypes.includes('jewels');
      
      const categoryLower = p.category.toLowerCase();
      const pIsSaree = categoryLower.startsWith('sa');
      const pIsJewel = categoryLower.startsWith('je');

      if (isSaree && !pIsSaree) return false;
      if (isJewel && !pIsJewel) return false;
    }

    // Material
    if (selectedMaterials.length > 0) {
      const match = selectedMaterials.some(mat => 
        p.material.toLowerCase().includes(mat.toLowerCase()) || 
        (p.subcategory || '').toLowerCase().includes(mat.toLowerCase())
      );
      if (!match) return false;
    }

    // Color
    if (selectedColor) {
      const colorLower = selectedColor.toLowerCase();
      const pColorLower = (p.color || '').toLowerCase();
      const pColorDetailsLower = (p.colorDetails || '').toLowerCase();
      if (!pColorLower.includes(colorLower) && !pColorDetailsLower.includes(colorLower)) return false;
    }

    // Price
    if (p.price > priceRange) return false;

    return true;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return a.price - b.price;
    }
    if (sortBy === 'price-high') {
      return b.price - a.price;
    }
    if (sortBy === 'newest') {
      // Seed newer IDs first
      return b.id.localeCompare(a.id);
    }
    // Featured rating sort
    return (b.rating || 5) - (a.rating || 5);
  });

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-[#FDFBF7]">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Opening Collections Catalogue...
        </span>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .shop-page {
            display: grid;
            grid-template-columns: 280px 1fr;
            gap: 40px;
            padding: 60px 0;
        }

        .filter-sidebar {
            background: transparent;
        }

        .filter-section {
            margin-bottom: 35px;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 25px;
        }

        .filter-section h3 {
            font-size: 1rem;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: var(--primary-green);
            font-family: var(--font-heading);
            font-weight: 600;
        }

        .filter-list li {
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9rem;
            color: var(--text-secondary);
            cursor: pointer;
            transition: var(--transition-fast);
        }

        .filter-list li:hover {
            color: var(--accent-gold);
        }

        .filter-list li input[type="checkbox"] {
            accent-color: var(--primary-green);
            cursor: pointer;
        }

        .color-dots {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }

        .color-dot {
            width: 25px;
            height: 25px;
            border-radius: 50%;
            border: 1px solid #ddd;
            cursor: pointer;
            transition: transform 0.3s ease;
            position: relative;
        }

        .color-dot:hover, .color-dot.active {
            transform: scale(1.2);
            border-color: var(--accent-gold);
            box-shadow: 0 0 5px rgba(197, 160, 89, 0.5);
        }

        .shop-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 40px;
        }

        .shop-title h2 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            color: var(--primary-green);
            font-family: var(--font-heading);
            font-weight: 600;
        }

        .shop-title p {
            color: var(--text-secondary);
            font-size: 0.9rem;
        }

        .sort-dropdown select {
            padding: 10px 20px;
            border: 1px solid var(--border-color);
            font-family: var(--font-body);
            background: transparent;
            cursor: pointer;
            color: var(--text-primary);
            font-size: 0.85rem;
        }

        .price-slider {
            width: 100%;
            accent-color: var(--primary-green);
            margin-bottom: 10px;
            cursor: pointer;
        }

        .price-labels {
            display: flex;
            justify-content: space-between;
            font-size: 0.85rem;
            color: var(--text-secondary);
        }

        /* Local override to keep simplified header sticky */
        .main-header {
            position: sticky !important;
            top: 0;
            z-index: 100;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        @media (max-width: 992px) {
            .shop-page {
                grid-template-columns: 1fr;
                gap: 40px;
                padding: 40px 0;
            }
        }
      `}} />

      <main className="container">
        <div className="shop-page">
          
          {/* Sidebar Filters */}
          <aside className="filters-sidebar">
            
            {/* Category Selectors */}
            <div className="filter-section">
              <h3>Collection Type</h3>
              <ul className="filter-list">
                <li>
                  <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedTypes.includes('saree')}
                      onChange={() => handleTypeChange('saree')}
                    /> Sarees
                  </label>
                </li>
                <li>
                  <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedTypes.includes('jewellery')}
                      onChange={() => handleTypeChange('jewellery')}
                    /> Jewellery
                  </label>
                </li>
              </ul>
            </div>

            {/* Saree Material Checkboxes */}
            <div className="filter-section">
              <h3>Saree Material</h3>
              <ul className="filter-list">
                {['Silk', 'Cotton', 'Banarasi', 'Linen', 'Tussar', 'Tissue', 'Kota', 'Kalamkari Silk', 'Kalamkari Cotton', 'Mangalagiri Silk', 'Mangalagiri Cotton'].map((mat) => (
                  <li key={mat}>
                    <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <input 
                        type="checkbox" 
                        value={mat} 
                        checked={selectedMaterials.includes(mat)}
                        onChange={() => handleMaterialChange(mat)}
                      /> {mat}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Jewellery Types */}
            <div className="filter-section">
              <h3>Jewellery Type</h3>
              <ul className="filter-list">
                {['Antique', 'Temple', 'Necklace', 'Bangles'].map((mat) => (
                  <li key={mat}>
                    <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <input 
                        type="checkbox" 
                        value={mat} 
                        checked={selectedMaterials.includes(mat)}
                        onChange={() => handleMaterialChange(mat)}
                      /> {mat}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Color Filter Dots */}
            <div className="filter-section">
              <h3>Color Filter</h3>
              <div className="color-dots">
                {[
                  { code: '#1B2A1E', name: 'Green' },
                  { code: '#D4AF37', name: 'Gold' },
                  { code: '#A52A2A', name: 'Red' },
                  { code: '#FDFBF7', name: 'Cream' },
                  { code: '#000000', name: 'Black' }
                ].map((color) => (
                  <div 
                    key={color.name}
                    className={`color-dot ${selectedColor === color.name ? 'active' : ''}`}
                    style={{ background: color.code }}
                    title={color.name}
                    onClick={() => setSelectedColor(selectedColor === color.name ? '' : color.name)}
                  ></div>
                ))}
              </div>
            </div>

            {/* Price Filter Slider */}
            <div className="filter-section">
              <h3>Price Range</h3>
              <input 
                type="range" 
                min="500" 
                max="20000" 
                step="500"
                value={priceRange} 
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="price-slider"
              />
              <div className="price-labels">
                <span>₹500</span>
                <span>₹{priceRange.toLocaleString()}</span>
              </div>
            </div>

            {/* Reset Button */}
            <button 
              onClick={resetFilters} 
              className="btn btn-outline w-100" 
              style={{ width: '100%', marginTop: '10px' }}
            >
              Reset Filters
            </button>
          </aside>

          {/* Shop content list grid */}
          <section className="shop-content">
            <div className="shop-header">
              <div className="shop-title">
                <h2>
                  {selectedTypes.length === 1 
                    ? (selectedTypes[0] === 'saree' ? 'Royal Sarees' : 'Heritage Jewels')
                    : 'All Collections'
                  }
                </h2>
                <p>{sortedProducts.length} Products</p>
              </div>
              <div className="sort-dropdown">
                <label>Sort By: </label>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest Arrivals</option>
                </select>
              </div>
            </div>

            {sortedProducts.length > 0 ? (
              <div className="product-grid">
                {sortedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-border-color rounded bg-white">
                <i className="far fa-folder-open text-4xl text-accent-gold mb-4 block"></i>
                <h3 className="font-heading text-primary-green font-medium text-xl mb-2">No Products Found</h3>
                <p className="text-text-secondary text-sm max-w-sm mx-auto mb-6">
                  We couldn't find any products matching your current search or filter combinations.
                </p>
                <button 
                  onClick={resetFilters} 
                  className="btn btn-primary"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>

        </div>
      </main>
    </>
  );
}

export default function CategoryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-white flex items-center justify-center">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Loading Collection...
        </span>
      </div>
    }>
      <CategoryContent />
    </Suspense>
  );
}
