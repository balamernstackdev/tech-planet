import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X, Image as ImageIcon, Trash2, Upload, Box, Settings, FileText, Tag, Truck, Globe, Share } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { adminProductService } from '../../../services/adminProductService';
import { adminInventoryService } from '../../../services/adminInventoryService';
import { categoryService } from '../../../services/categoryService';
import { brandService } from '../../../services/brandService';

import type { Category } from '../../../types/category';
import type { Brand } from '../../../types/brand';

const productSchema = z.object({
  name: z.string().min(3, 'Product name is required'),
  slug: z.string().min(3, 'Slug is required').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase and URL-safe'),
  sku: z.string().min(3, 'SKU is required').regex(/^[A-Z0-9-]+$/, 'SKU must be uppercase alphanumeric'),
  brand: z.string().min(1, 'Brand is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().min(0),
  mrp: z.coerce.number().min(0),
  stock: z.coerce.number().min(0),
  description: z.string().min(10, 'Description is required'),
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE']).default('DRAFT'),
  seoTitle: z.string().optional(),
  seoDesc: z.string().optional(),
  weight: z.coerce.number().optional(),
  dimensions: z.string().optional()
});

export function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState('basic');

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const sections = [
    { id: 'basic', label: 'Basic Info', icon: FileText },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'pricing', label: 'Pricing', icon: Tag },
    { id: 'inventory', label: 'Inventory', icon: Box },
    { id: 'variants', label: 'Variants', icon: Settings },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'seo', label: 'SEO', icon: Globe },
    { id: 'publish', label: 'Publishing', icon: Share }
  ];

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue, control } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '', slug: '', sku: '', brand: '', category: '', price: 0, mrp: 0, stock: 0, description: '', status: 'DRAFT', seoTitle: '', seoDesc: '', weight: 0, dimensions: ''
    }
  });

  const nameValue = watch('name');
  useEffect(() => {
    if (!isEdit && nameValue) {
      const generatedSlug = nameValue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [nameValue, isEdit, setValue]);

  useEffect(() => {
    Promise.all([categoryService.getCategories(), brandService.getBrands()]).then(([cats, brnds]) => {
      setCategories(cats);
      setBrands(brnds);
    });

    if (isEdit && id) {
      Promise.all([adminProductService.getProduct(id), adminInventoryService.getMovements(id)]).then(([product]) => {
        if (product) {
          reset({
            name: product.name, slug: product.slug || '', sku: product.sku || '', brand: product.brand,
            category: product.category, price: product.price, mrp: product.mrp, stock: product.stock,
            description: product.description, status: product.status as any
          });
          if (product.images) setImages(product.images);
        }
        setIsLoading(false);
      });
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data: any) => {
    setIsSaving(true);
    try {
      const payload = { ...data, images };
      if (isEdit && id) {
        await adminProductService.updateProduct(id, payload);
      } else {
        await adminProductService.createProduct(payload);
      }
      navigate('/admin/products');
    } catch (err) {
      console.error(err);
      alert('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages = Array.from(files).map(file => URL.createObjectURL(file));
      setImages(prev => [...prev, ...newImages]);
    }
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl"></div>;

  const mrp = watch('mrp') || 0;
  const price = watch('price') || 0;
  const discountPercent = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const seoTitle = watch('seoTitle') || watch('name') || 'Product Name';
  const seoDesc = watch('seoDesc') || watch('description')?.substring(0, 160) || 'Product description will appear here...';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-[1920px] mx-auto pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-border sticky top-0 bg-background/95 backdrop-blur z-30 pt-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            {isEdit ? 'Edit Product' : 'Create Product'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{isEdit ? 'Update product details and variations.' : 'Add a new product to your catalog.'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate('/admin/products')} disabled={isSaving}>
            <X className="h-4 w-4 mr-2" /> Discard
          </Button>
          <Button variant="primary" type="submit" disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" /> {isSaving ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sticky Sidebar Navigation */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-32 space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4 px-3">Sections</h3>
            {sections.map(s => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeSection === s.id ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-secondary/20 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Sections */}
        <div className="flex-1 space-y-8">
          {/* 1. Basic Info */}
          <div id="section-basic" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><FileText className="h-5 w-5" /> Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Product Name *</label>
                <input {...register('name')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="e.g. iPhone 15 Pro" />
                {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message as string}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">SKU *</label>
                  <input {...register('sku')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent uppercase" placeholder="e.g. IP15P-256" />
                  {errors.sku && <p className="text-xs text-danger mt-1">{errors.sku.message as string}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Slug *</label>
                  <input {...register('slug')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="e.g. iphone-15-pro" />
                  {errors.slug && <p className="text-xs text-danger mt-1">{errors.slug.message as string}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Brand</label>
                  <select {...register('brand')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                    <option value="">Select Brand</option>
                    {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                  </select>
                  {errors.brand && <p className="text-xs text-danger mt-1">{errors.brand.message as string}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
                  <select {...register('category')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                  {errors.category && <p className="text-xs text-danger mt-1">{errors.category.message as string}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Full Description</label>
                <textarea {...register('description')} rows={6} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" placeholder="Detailed product description..." />
                {errors.description && <p className="text-xs text-danger mt-1">{errors.description.message as string}</p>}
              </div>
            </div>
          </div>

          {/* 2. Images */}
          <div id="section-images" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><ImageIcon className="h-5 w-5" /> Media & Images</h3>
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4 mb-4">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-xl border border-border overflow-hidden group bg-white">
                    <img src={img} alt={`Preview ${i}`} className="w-full h-full object-contain p-2" />
                    <button type="button" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 p-1.5 bg-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {i === 0 && <span className="absolute bottom-2 left-2 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded shadow">PRIMARY</span>}
                  </div>
                ))}
              </div>
            )}
            <label className="border-2 border-dashed border-border rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/5 transition-colors">
              <input type="file" multiple accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleImageUpload} />
              <Upload className="h-8 w-8 text-muted-foreground mb-3" />
              <p className="font-bold text-foreground">Click or Drag & Drop Images</p>
              <p className="text-sm text-muted-foreground mt-1 mb-4">PNG, JPG, WEBP (Max 5MB)</p>
            </label>
          </div>

          {/* 3. Pricing */}
          <div id="section-pricing" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Tag className="h-5 w-5" /> Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">MRP (Maximum Retail Price)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                    <input type="number" {...register('mrp')} className="w-full bg-secondary/10 border border-border rounded-lg pl-8 pr-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Selling Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                    <input type="number" {...register('price')} className="w-full bg-secondary/10 border border-border rounded-lg pl-8 pr-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
                  </div>
                </div>
              </div>
              <div className="bg-secondary/10 rounded-xl p-4 flex flex-col justify-center items-center text-center border border-border">
                <p className="text-sm font-medium text-muted-foreground mb-2">Calculated Discount</p>
                {discountPercent > 0 ? (
                  <>
                    <span className="text-4xl font-black text-success">{discountPercent}%</span>
                    <span className="text-sm text-success mt-1">OFF MRP</span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-muted-foreground">No Discount</span>
                )}
              </div>
            </div>
          </div>

          {/* 4. Inventory */}
          <div id="section-inventory" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Box className="h-5 w-5" /> Inventory</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Current Stock Quantity</label>
              <input type="number" {...register('stock')} className="w-full max-w-xs bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" readOnly={isEdit} />
              {isEdit && <p className="text-xs text-muted-foreground mt-2">To adjust stock for existing products, please use the Inventory Management tool to record movements properly.</p>}
            </div>
          </div>

          {/* 5. Variants (Stubbed) */}
          <div id="section-variants" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32 opacity-50">
            <h3 className="font-bold text-lg mb-2 text-foreground flex items-center gap-2"><Settings className="h-5 w-5" /> Variants (Coming Soon)</h3>
            <p className="text-sm text-muted-foreground mb-4">Manage different sizes, colors, or configurations for this product.</p>
            <Button variant="outline" type="button" disabled>+ Add Variant Options</Button>
          </div>

          {/* 6. Shipping (Stubbed) */}
          <div id="section-shipping" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Truck className="h-5 w-5" /> Shipping Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Weight (kg)</label>
                <input type="number" {...register('weight')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Dimensions (L x W x H)</label>
                <input {...register('dimensions')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="e.g. 10x10x5 cm" />
              </div>
            </div>
          </div>

          {/* 7. SEO */}
          <div id="section-seo" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Globe className="h-5 w-5" /> Search Engine Optimization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">SEO Title</label>
                  <input {...register('seoTitle')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder={nameValue || "Title"} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Meta Description</label>
                  <textarea {...register('seoDesc')} rows={3} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" placeholder="Description for search engines..." />
                </div>
              </div>
              <div className="bg-secondary/10 rounded-xl p-4 border border-border">
                <p className="text-sm font-bold text-muted-foreground mb-3">Google Preview</p>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">techplanet.com › products › {watch('slug') || 'product'}</p>
                  <p className="text-lg text-[#1a0dab] hover:underline cursor-pointer truncate">{seoTitle}</p>
                  <p className="text-sm text-[#4d5156] mt-1 line-clamp-2 leading-snug">{seoDesc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 8. Publishing */}
          <div id="section-publish" className="bg-background rounded-xl border border-border p-6 shadow-sm scroll-mt-32">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Share className="h-5 w-5" /> Publishing</h3>
            <div className="max-w-xs">
              <label className="block text-sm font-medium text-muted-foreground mb-2">Product Status</label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${field.value === 'ACTIVE' ? 'border-success bg-success/5' : 'border-border hover:bg-secondary/10'}`}>
                      <input type="radio" {...field} value="ACTIVE" checked={field.value === 'ACTIVE'} className="h-4 w-4 text-success focus:ring-success" />
                      <div>
                        <p className="font-bold text-foreground text-sm">Active</p>
                        <p className="text-xs text-muted-foreground">Product is visible to customers.</p>
                      </div>
                    </label>
                    <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${field.value === 'DRAFT' ? 'border-warning bg-warning/5' : 'border-border hover:bg-secondary/10'}`}>
                      <input type="radio" {...field} value="DRAFT" checked={field.value === 'DRAFT'} className="h-4 w-4 text-warning focus:ring-warning" />
                      <div>
                        <p className="font-bold text-foreground text-sm">Draft</p>
                        <p className="text-xs text-muted-foreground">Product is hidden from store.</p>
                      </div>
                    </label>
                  </div>
                )}
              />
            </div>
          </div>

        </div>
      </div>
    </form>
  );
}
