'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewProductPage() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Sarees');
  const [subcategory, setSubcategory] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [material, setMaterial] = useState('');
  const [color, setColor] = useState('');
  const [careInstruction, setCareInstruction] = useState('');
  const [stock, setStock] = useState('5');
  const [image, setImage] = useState('');
  const [hoverImage, setHoverImage] = useState('');
  const [description, setDescription] = useState('');

  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/products/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const newUrls = [...uploadedImages, ...data.urls];
        setUploadedImages(newUrls);

        // Auto-assign first uploaded image to main & hover if empty
        if (!image && newUrls.length > 0) {
          setImage(newUrls[0]);
        }
        if (!hoverImage && newUrls.length > 0) {
          setHoverImage(newUrls[0]);
        }
      } else {
        alert(data.error || 'Failed to upload images.');
      }
    } catch (err) {
      console.error(err);
      alert('Upload error occurred.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveUploaded = (url) => {
    const updated = uploadedImages.filter(item => item !== url);
    setUploadedImages(updated);
    if (image === url) {
      setImage(updated[0] || '');
    }
    if (hoverImage === url) {
      setHoverImage(updated[0] || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price) {
      alert('Product Name and Price are required.');
      return;
    }

    if (!image) {
      alert('Please upload and select at least one main image.');
      return;
    }

    setLoading(true);

    const discountVal = originalPrice && Number(originalPrice) > Number(price)
      ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)
      : Number(discount);

    const payload = {
      name,
      category,
      subcategory,
      price: Number(price),
      originalPrice: Number(originalPrice) || Number(price),
      discount: discountVal,
      material,
      color,
      careInstruction,
      stock: Number(stock),
      image: image,
      hoverImage: hoverImage || image,
      images: uploadedImages.length > 0 ? uploadedImages : [image],
      description
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert('Product added successfully!');
        router.push('/admin');
        router.refresh();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add product.');
      }
    } catch (err) {
      console.error(err);
      alert('A network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .admin-dashboard .uppercase,
        .admin-dashboard [class*="uppercase"] {
          color: inherit !important;
        }
      `}} />
    <div className="admin-dashboard bg-[#F5F1E8] min-h-screen py-12" style={{ color: '#1A1A1A' }}>
      <div className="container max-w-2xl mx-auto px-4">
        {/* Back Link */}
        <div className="mb-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-primary-green hover:text-accent-gold transition-colors">
            <i className="fas fa-chevron-left text-[10px]"></i> Back to Dashboard
          </Link>
        </div>

        {/* Form Container */}
        <div className="bg-white border border-border-color p-8 md:p-10 rounded shadow-sm">
          <h2 className="font-heading text-2xl text-primary-green font-medium mb-8 pb-4 border-b border-[#eee]">
            Add New Product
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6 text-xs" style={{ color: '#1A1A1A' }}>
            {/* Name */}
            <div>
              <label className="block uppercase tracking-wider font-semibold mb-2">Product Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Mangalgiri Saree"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="w-full p-3 border border-border-color rounded text-xs bg-transparent focus:outline-none focus:border-accent-gold"
                style={{ color: '#1A1A1A' }}
              />
            </div>

            {/* Grid for Cat & Subcat */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                >
                  <option value="Sarees">Sarees</option>
                  <option value="Jewellery">Jewellery</option>
                </select>
              </div>
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Subcategory</label>
                <input
                  type="text"
                  placeholder="e.g. Cotton, Antique Necklace"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
            </div>

            {/* Grid for Price and Original Price */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Sale Price (INR) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="2500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Original Price (INR)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="3000"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Stock Inventory *</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="5"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
            </div>

            {/* Fabric Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Material / Weave</label>
                <input
                  type="text"
                  placeholder="e.g. silk,cotton"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Primary Color</label>
                <input
                  type="text"
                  placeholder="e.g. Red"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider font-semibold mb-2">Care Instruction</label>
                <input
                  type="text"
                  placeholder="e.g. Dry clean only"
                  value={careInstruction}
                  onChange={(e) => setCareInstruction(e.target.value)}
                  disabled={loading}
                  className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold"
                  style={{ color: '#1A1A1A' }}
                />
              </div>
            </div>

            {/* Local Multiple File Uploader */}
            <div className="border border-dashed border-border-color p-6 rounded bg-[#FAF9F6]">
              <label className="block uppercase tracking-wider font-semibold mb-3">Upload Product Images *</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={loading || uploading}
                className="w-full text-xs text-text-secondary"
              />
              {uploading && <p className="text-[10px] text-accent-gold font-bold mt-2 animate-pulse">Uploading files to products folder...</p>}

              {/* Uploaded Files Previews Grid */}
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-4 mt-6">
                  {uploadedImages.map((url, i) => (
                    <div key={i} className="border border-border-color p-3 bg-white rounded flex flex-col items-center relative">
                      <img src={url.startsWith('http') || url.startsWith('/') || url.startsWith('data:') ? url : `/${url}`} alt={`Upload ${i}`} className="w-20 h-24 object-cover border border-[#eee] mb-3" />

                      <div className="flex flex-col gap-1 w-full text-[10px]">
                        <button
                          type="button"
                          onClick={() => setImage(url)}
                          className={`py-1 rounded font-bold uppercase tracking-wider cursor-pointer ${image === url ? 'bg-primary-green text-white' : 'bg-[#eee] hover:bg-gray-200'}`}
                        >
                          {image === url ? '★ Main Image' : 'Set Main'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setHoverImage(url)}
                          className={`py-1 rounded font-bold uppercase tracking-wider cursor-pointer ${hoverImage === url ? 'bg-accent-gold text-white' : 'bg-[#eee] hover:bg-gray-200'}`}
                        >
                          {hoverImage === url ? '⚡ Hover Image' : 'Set Hover'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveUploaded(url)}
                          className="py-1 rounded bg-[#fff5f5] text-[#e53e3e] font-bold uppercase hover:bg-[#fed7d7] mt-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block uppercase tracking-wider font-semibold mb-2">Product Description</label>
              <textarea
                rows="4"
                placeholder="Describe the product weave, history, detailing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                className="w-full p-3 border border-border-color rounded bg-transparent focus:outline-none focus:border-accent-gold resize-none"
                style={{ color: '#1A1A1A' }}
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading || uploading}
              className="w-full bg-primary-green text-white font-semibold text-xs tracking-widest uppercase py-4 border border-primary-green hover:bg-deep-olive transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'CREATING PRODUCT...' : 'ADD PRODUCT'}
            </button>
          </form>
        </div>
      </div>
    </div>
    </>
  );
}
