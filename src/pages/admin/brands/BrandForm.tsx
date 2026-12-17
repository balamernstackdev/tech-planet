import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X, Image as ImageIcon, Trash2, Upload, Wand2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { brandService } from '../../../services/brandService';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  slug: z.string().min(2, 'Slug is required').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase and URL-safe'),
  description: z.string().optional(),
  websiteUrl: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  isFeatured: z.boolean(),
  displayOrder: z.coerce.number().min(0),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional()
});

export function BrandForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(isEdit);
  const [logo, setLogo] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [isGeneratingBanner, setIsGeneratingBanner] = useState(false);

  type FormData = z.infer<typeof schema>;
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', slug: '', description: '', websiteUrl: '', status: 'ACTIVE', isFeatured: false, displayOrder: 0, seoTitle: '', seoDescription: '' }
  });

  const nameValue = watch('name');
  useEffect(() => {
    if (!isEdit && nameValue) {
      const generatedSlug = nameValue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [nameValue, isEdit, setValue]);

  useEffect(() => {
    if (isEdit) {
      brandService.getBrandById(id).then(brand => {
        if (brand) {
          reset({ 
            name: brand.name, 
            slug: brand.slug,
            description: brand.description || '',
            websiteUrl: (brand as any).website || (brand as any).websiteUrl || '',
            status: brand.status,
            isFeatured: brand.isFeatured ?? false,
            displayOrder: brand.displayOrder ?? 0,
            seoTitle: brand.seoTitle || '',
            seoDescription: brand.seoDescription || ''
          });
          if (brand.logo) setLogo(brand.logo);
          if (brand.banner) setBanner(brand.banner);
        }
        setIsLoading(false);
      });
    }
  }, [id, isEdit, reset]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogo(URL.createObjectURL(file));
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBanner(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const payload = {
        ...data,
        logo,
        banner,
        website: data.websiteUrl,
        isActive: data.status === 'ACTIVE'
      };
      
      // Auto-fallback SEO
      if (!payload.seoTitle) payload.seoTitle = payload.name;
      if (!payload.seoDescription) payload.seoDescription = payload.description;

      if (isEdit) {
        await brandService.updateBrand(id, payload);
      } else {
        await brandService.createBrand(payload);
      }
      navigate('/admin/brands');
    } catch (error: any) {
      alert(error.message || 'Failed to save brand');
    }
  };

  if (isLoading) return <div className="animate-pulse h-64 bg-secondary/20 rounded-xl max-w-4xl mx-auto"></div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {isEdit ? 'Edit Brand' : 'Create Brand'}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate('/admin/brands')}>
            <X className="h-4 w-4 mr-2" /> Cancel
          </Button>
          <Button variant="primary" type="submit">
            <Save className="h-4 w-4 mr-2" /> Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground">Basic Information</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Brand Name *</label>
              <input {...register('name')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
              {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message as string}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Slug *</label>
                <input {...register('slug')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
                {errors.slug && <p className="text-xs text-danger mt-1">{errors.slug.message as string}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Website URL</label>
                <input type="url" {...register('websiteUrl')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="https://" />
                {errors.websiteUrl && <p className="text-xs text-danger mt-1">{errors.websiteUrl.message as string}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
              <textarea {...register('description')} rows={4} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" />
            </div>
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4 text-foreground">Brand Logo</h3>
            
            {logo && (
              <div className="relative aspect-square rounded-xl border border-border overflow-hidden group bg-white mb-4 w-full sm:w-1/3">
                <img src={logo} alt="Brand logo" className="w-full h-full object-contain p-4" />
                <button 
                  type="button" 
                  onClick={() => setLogo(null)}
                  className="absolute top-2 right-2 p-1.5 bg-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {!logo && (
              <label className="border-2 border-dashed border-border rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/5 transition-colors">
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                  onChange={handleLogoUpload}
                />
                <ImageIcon className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium text-foreground">Drag & Drop Logo</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">PNG, JPG, WEBP up to 2MB</p>
                <span className="bg-secondary/20 hover:bg-secondary/40 text-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                  <Upload className="h-4 w-4" /> Select File
                </span>
              </label>
            )}
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-foreground">Brand Banner</h3>
              {isEdit && (
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={async () => {
                    try {
                      setIsGeneratingBanner(true);
                      const res = await fetch(`/api/admin/brands/${id}/banner/generate`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                      });
                      const data = await res.json();
                      if (data.success) {
                        setBanner(data.data.banner);
                      } else {
                        throw new Error(data.message);
                      }
                    } catch (err: any) {
                      alert(err.message || 'Failed to generate banner');
                    } finally {
                      setIsGeneratingBanner(false);
                    }
                  }}
                  disabled={isGeneratingBanner}
                >
                  <Wand2 className={`h-4 w-4 mr-2 ${isGeneratingBanner ? 'animate-spin' : ''}`} />
                  {isGeneratingBanner ? 'Generating...' : 'Generate AI Banner'}
                </Button>
              )}
            </div>
            
            {banner && (
              <div className="relative aspect-[3/1] rounded-xl border border-border overflow-hidden group bg-white mb-4 w-full">
                <img src={banner} alt="Brand banner preview" className="w-full h-full object-cover" />
                <button 
                  type="button" 
                  onClick={() => setBanner(null)}
                  className="absolute top-2 right-2 p-1.5 bg-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {!banner && (
              <label className="border-2 border-dashed border-border rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/5 transition-colors">
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                  onChange={handleBannerUpload}
                />
                <ImageIcon className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium text-foreground">Drag & Drop Banner</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">Ultra-wide ratio recommended. PNG, JPG, WEBP up to 5MB</p>
                <span className="bg-secondary/20 hover:bg-secondary/40 text-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                  <Upload className="h-4 w-4" /> Select File
                </span>
              </label>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground">Visibility</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Status</label>
              <select {...register('status')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isFeatured" {...register('isFeatured')} className="w-4 h-4 text-accent border-border rounded focus:ring-accent" />
              <label htmlFor="isFeatured" className="text-sm font-medium text-foreground">Featured Brand</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Display Order</label>
              <input type="number" {...register('displayOrder')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
            </div>
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground">SEO & Meta</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Meta Title</label>
              <input {...register('seoTitle')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Defaults to brand name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Meta Description</label>
              <textarea {...register('seoDescription')} rows={3} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" placeholder="Defaults to brand description" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
