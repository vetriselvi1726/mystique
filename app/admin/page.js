'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [restockRequests, setRestockRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [bulkDiscountVal, setBulkDiscountVal] = useState(10);
  const router = useRouter();

  // Load data
  const loadData = async () => {
    try {
      const [prodRes, inqRes, restockRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/contact'),
        fetch('/api/products/restock')
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        setInquiries(inqData);
      }
      if (restockRes.ok) {
        const restockData = await restockRes.json();
        setRestockRequests(restockData);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setProducts(products.filter(p => p.id !== id));
        alert('Product deleted successfully.');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete product.');
      }
    } catch (e) {
      console.error(e);
      alert('A network error occurred.');
    }
  };

  const handleApplyBulkDiscount = async () => {
    const percentage = Number(bulkDiscountVal);
    if (isNaN(percentage) || percentage < 0 || percentage > 100) {
      alert('Please enter a valid percentage between 0 and 100.');
      return;
    }

    if (!confirm(`Are you sure you want to apply a ${percentage}% discount to ALL products?`)) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/products/discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'all', discountPercent: percentage })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        alert(data.message);
        await loadData();
      } else {
        alert(data.error || 'Failed to apply bulk discount.');
      }
    } catch (e) {
      console.error(e);
      alert('A network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearAllDiscounts = async () => {
    if (!confirm('Are you sure you want to remove discounts from ALL products?')) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/products/discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'all', discountPercent: 0 })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        alert('All discounts cleared successfully.');
        await loadData();
      } else {
        alert(data.error || 'Failed to clear discounts.');
      }
    } catch (e) {
      console.error(e);
      alert('A network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  // Stats computation
  const totalProducts = products.length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;
  const totalSarees = products.filter(p => p.category.toLowerCase().startsWith('sa')).length;
  const totalJewellery = products.filter(p => p.category.toLowerCase().startsWith('je')).length;

  // Filter products by search
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Loading Admin System...
        </span>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .admin-dashboard .uppercase,
        .admin-dashboard [class*="uppercase"] {
          color: inherit !important;
        }
        .admin-dashboard {
          color: #1A1A1A;
        }
      `}} />
    <div className="admin-dashboard bg-[#F5F1E8] min-h-screen pb-16" style={{ color: '#1A1A1A' }}>
      {/* Admin Subheader */}
      <div className="bg-primary-green text-white py-6 border-b border-accent-gold/25">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl tracking-wide font-medium" style={{ color: 'white' }}>Mystique Administration</h1>
            <p className="text-[10px] text-accent-gold uppercase tracking-wider font-semibold" style={{ color: '#C5A059' }}>Store Management & Inquiries</p>
          </div>
          <Link href="/" className="btn btn-outline border-white text-white hover:bg-white hover:text-primary-green py-2 px-5 text-xs">
            Back to Storefront
          </Link>
        </div>
      </div>

      <div className="container max-w-6xl mx-auto px-4 mt-10">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white border border-border-color p-6 rounded shadow-sm">
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-widest block mb-1">Total Products</span>
            <span className="text-3xl font-heading text-primary-green font-medium">{totalProducts}</span>
          </div>
          <div className="bg-white border border-border-color p-6 rounded shadow-sm">
            <span className="text-[10px] uppercase font-bold text-[#e53e3e] tracking-widest block mb-1">Out Of Stock</span>
            <span className={`text-3xl font-heading font-medium ${outOfStockCount > 0 ? 'text-[#e53e3e]' : 'text-primary-green'}`}>{outOfStockCount}</span>
          </div>
          <div className="bg-white border border-border-color p-6 rounded shadow-sm">
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-widest block mb-1">Saree Catalog</span>
            <span className="text-3xl font-heading text-primary-green font-medium">{totalSarees}</span>
          </div>
          <div className="bg-white border border-border-color p-6 rounded shadow-sm">
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-widest block mb-1">Jewels Catalog</span>
            <span className="text-3xl font-heading text-primary-green font-medium">{totalJewellery}</span>
          </div>
        </div>

        {/* Bulk Discount Options Panel */}
        <div className="bg-white border border-border-color p-6 rounded shadow-sm mb-10">
          <h3 className="font-heading text-lg text-primary-green font-medium mb-4 pb-2 border-b border-[#eee]">
            Bulk Discount Manager
          </h3>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold">Discount Percentage:</label>
              <input 
                type="number" 
                min="0" 
                max="100" 
                value={bulkDiscountVal}
                onChange={(e) => setBulkDiscountVal(Math.max(0, Math.min(100, Number(e.target.value))))}
                className="w-20 p-2 border border-border-color rounded text-xs text-center"
                style={{ color: '#1A1A1A' }}
              />
              <span className="text-xs font-bold">%</span>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={handleApplyBulkDiscount}
                className="btn btn-gold py-2.5 px-4 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Apply to All Products
              </button>
              <button 
                onClick={handleClearAllDiscounts}
                className="btn btn-outline py-2.5 px-4 text-xs font-semibold uppercase tracking-wider cursor-pointer border-[#A52A2A] text-[#A52A2A] hover:bg-[#fff5f5]"
              >
                Clear All Discounts
              </button>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-border-color mb-8 gap-4">
          <button 
            onClick={() => setActiveTab('products')}
            className={`pb-4 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all ${activeTab === 'products' ? 'border-primary-green text-primary-green' : 'border-transparent text-text-secondary hover:text-primary-green'}`}
          >
            Products ({totalProducts})
          </button>
          <button 
            onClick={() => setActiveTab('inquiries')}
            className={`pb-4 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all ${activeTab === 'inquiries' ? 'border-primary-green text-primary-green' : 'border-transparent text-text-secondary hover:text-primary-green'}`}
          >
            Customer Inquiries ({inquiries.length})
          </button>
          <button 
            onClick={() => setActiveTab('restock')}
            className={`pb-4 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all ${activeTab === 'restock' ? 'border-primary-green text-primary-green' : 'border-transparent text-text-secondary hover:text-primary-green'}`}
          >
            Restock Requests ({restockRequests.length})
          </button>
        </div>

        {/* Tab Contents: Products Management */}
        {activeTab === 'products' && (
          <div className="bg-white border border-border-color rounded shadow-sm overflow-hidden p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
              {/* Search */}
              <div className="relative w-full sm:max-w-xs">
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-border-color rounded text-xs focus:outline-none focus:border-accent-gold bg-transparent"
                  style={{ color: '#1A1A1A' }}
                />
                <i className="fas fa-search absolute left-3 top-3 text-text-secondary text-xs"></i>
              </div>

              <Link href="/admin/products/new" className="w-full sm:w-auto btn btn-primary bg-primary-green text-white font-semibold text-xs tracking-widest uppercase py-3 px-6 text-center">
                Add New Product
              </Link>
            </div>

            {/* Products Table */}
            {filteredProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-border-color text-primary-green font-bold uppercase tracking-wider">
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Image</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>ID</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Name</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Category</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Price</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Stock</th>
                      <th className="p-4 text-right" style={{ color: 'var(--primary-green)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="border-b border-[#f2ece2] hover:bg-[#FAF9F6] transition-colors" style={{ color: '#4A4A4A' }}>
                        <td className="p-4">
                          <img 
                            src={p.image.startsWith('http') || p.image.startsWith('/') ? p.image : `/${p.image}`} 
                            alt={p.name} 
                            className="w-10 h-12 object-cover border border-border-color rounded"
                          />
                        </td>
                        <td className="p-4 font-mono font-semibold">{p.id}</td>
                        <td className="p-4 font-medium text-primary-green" style={{ color: 'var(--primary-green)' }}>{p.name}</td>
                        <td className="p-4 capitalize">{p.category}</td>
                        <td className="p-4 font-semibold">
                          {formatPrice(p.price)}
                          {p.originalPrice && p.originalPrice > p.price && (
                            <span className="line-through text-[#999] ml-2 font-normal">
                              {formatPrice(p.originalPrice)}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`font-bold ${p.stock <= 0 ? 'text-[#e53e3e]' : p.stock <= 2 ? 'text-[#c5a059]' : 'text-[#2f855a]'}`}>
                            {p.stock <= 0 ? 'Out of Stock' : `${p.stock} units`}
                          </span>
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2 mt-2">
                          <button 
                            onClick={() => router.push(`/admin/products/${p.id}/edit`)}
                            className="w-8 h-8 rounded border border-border-color flex items-center justify-center hover:bg-primary-green hover:text-white transition-colors cursor-pointer text-text-secondary"
                            title="Edit Product"
                          >
                            <i className="far fa-edit"></i>
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(p.id)}
                            className="w-8 h-8 rounded border border-border-color flex items-center justify-center text-text-secondary hover:bg-[#fff5f5] hover:text-[#e53e3e] hover:border-[#fed7d7] transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <i className="far fa-trash-alt"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12" style={{ color: '#4A4A4A' }}>
                <i className="far fa-folder-open text-3xl mb-3 block text-accent-gold"></i>
                No products match your search.
              </div>
            )}
          </div>
        )}

        {/* Tab Contents: Customer Inquiries */}
        {activeTab === 'inquiries' && (
          <div className="bg-white border border-border-color rounded shadow-sm p-6 space-y-6">
            {inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-6 border border-border-color rounded bg-[#FAF9F6] shadow-sm text-xs" style={{ color: '#4A4A4A' }}>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-[#f2ece2] mb-4">
                    <div>
                      <h4 className="font-heading text-base font-semibold text-primary-green" style={{ color: 'var(--primary-green)' }}>{inq.name}</h4>
                      <a href={`mailto:${inq.email}`} className="text-accent-gold hover:underline font-semibold block sm:inline mt-1 sm:mt-0">{inq.email}</a>
                    </div>
                    <span className="text-[10px] text-text-secondary font-mono">
                      {new Date(inq.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-text-secondary leading-relaxed bg-white p-4 border border-[#eee] rounded font-mono whitespace-pre-wrap">
                    {inq.message}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16" style={{ color: '#4A4A4A' }}>
                <i className="far fa-envelope-open text-3xl mb-3 block text-accent-gold"></i>
                No customer inquiries have been submitted yet.
              </div>
            )}
          </div>
        )}

        {/* Tab Contents: Restock Requests */}
        {activeTab === 'restock' && (
          <div className="bg-white border border-border-color rounded shadow-sm p-6">
            {restockRequests.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-border-color text-primary-green font-bold uppercase tracking-wider">
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Product ID</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Product Name</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Customer Email</th>
                      <th className="p-4" style={{ color: 'var(--primary-green)' }}>Request Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restockRequests.map((req) => (
                      <tr key={req.id} className="border-b border-[#f2ece2] hover:bg-[#FAF9F6] transition-colors" style={{ color: '#4A4A4A' }}>
                        <td className="p-4 font-mono font-semibold">{req.productId}</td>
                        <td className="p-4 font-medium text-primary-green" style={{ color: 'var(--primary-green)' }}>{req.productName}</td>
                        <td className="p-4">
                          <a href={`mailto:${req.email}`} className="text-accent-gold hover:underline font-semibold">{req.email}</a>
                        </td>
                        <td className="p-4 font-mono">
                          {new Date(req.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16" style={{ color: '#4A4A4A' }}>
                <i className="far fa-bell text-3xl mb-3 block text-accent-gold"></i>
                No restock notification requests have been made.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
    </>
  );
}
