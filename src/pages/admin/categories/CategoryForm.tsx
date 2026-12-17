import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X, Image as ImageIcon, Trash2, Upload, Wand2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { categoryService } from '../../../services/categoryService';
import type { Category } from '../../../types/category';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  slug: z.string().min(2, 'Slug is required').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase and URL-safe'),
  parentId: z.string().optional(),
  description: z.string().optional(),
  sortOrder: z.coerce.number().min(0),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  isFeatured: z.boolean(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional()
});

export function CategoryForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(isEdit);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  type FormData = z.infer<typeof schema>;
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', slug: '', status: 'ACTIVE', sortOrder: 0, isFeatured: false, description: '', parentId: '', seoTitle: '', seoDescription: '' }
  });

  const nameValue = watch('name');
  useEffect(() => {
    if (!isEdit && nameValue) {
      const generatedSlug = nameValue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [nameValue, isEdit, setValue]);

  useEffect(() => {
    categoryService.getAdminCategories({ limit: 100, status: 'ACTIVE' }).then(res => {
      // Prevent selecting self as parent if editing
      setParentCategories(res.data.filter(c => c.id !== id));
    });

    if (isEdit) {
      categoryService.getCategoryBySlug(id).then((cat: any) => {
        if (cat) {
          reset({ 
            name: cat.name, 
            slug: cat.slug, 
            status: cat.status,
            parentId: cat.parentId || '',
            description: cat.description || '',
            sortOrder: cat.sortOrder || 0,
            isFeatured: cat.isFeatured || false,
            seoTitle: cat.seoTitle || '',
            seoDescription: cat.seoDescription || ''
          });
          if (cat.image) setImage(cat.image);
        }
        setIsLoading(false);
      });
    }
  }, [id, isEdit, reset]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const payload = { ...data, image };
      
      // Auto-fallback SEO
      if (!payload.seoTitle) payload.seoTitle = payload.name;
      if (!payload.seoDescription) payload.seoDescription = payload.description;

      if (isEdit) {
        await categoryService.updateCategory(id, payload);
      } else {
        await categoryService.createCategory(payload);
      }
      navigate('/admin/categories');
    } catch (err: any) {
      alert(err.message || 'Failed to save category');
    }
  };

  if (isLoading) return <div className="animate-pulse h-64 bg-secondary/20 rounded-xl max-w-4xl mx-auto"></div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {isEdit ? 'Edit Category' : 'Create Category'}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate('/admin/categories')}>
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
              <label className="block text-sm font-medium text-muted-foreground mb-1">Category Name *</label>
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
                <label className="block text-sm font-medium text-muted-foreground mb-1">Parent Category</label>
                <select {...register('parentId')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                  <option value="">None (Top Level)</option>
                  {parentCategories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
              <textarea {...register('description')} rows={4} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" />
            </div>
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-foreground">Category Image</h3>
              {isEdit && (
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={async () => {
                    try {
                      setIsGeneratingImage(true);
                      const res = await fetch(`/api/admin/categories/${id}/image/generate`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                      });
                      const data = await res.json();
                      if (data.success) {
                        setImage(data.data.image);
                      } else {
                        throw new Error(data.message);
                      }
                    } catch (err: any) {
                      alert(err.message || 'Failed to generate image');
                    } finally {
                      setIsGeneratingImage(false);
                    }
                  }}
                  disabled={isGeneratingImage}
                >
                  <Wand2 className={`h-4 w-4 mr-2 ${isGeneratingImage ? 'animate-spin' : ''}`} />
                  {isGeneratingImage ? 'Generating...' : 'Generate AI Image'}
                </Button>
              )}
            </div>
            
            {image && (
              <div className="relative aspect-video rounded-xl border border-border overflow-hidden group bg-white mb-4 w-full sm:w-1/2">
                <img src={image} alt="Category preview" className="w-full h-full object-cover" />
                <button 
                  type="button" 
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 p-1.5 bg-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {!image && (
              <label className="border-2 border-dashed border-border rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/5 transition-colors">
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                  onChange={handleImageUpload}
                />
                <ImageIcon className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium text-foreground">Drag & Drop Image</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">PNG, JPG, WEBP up to 2MB</p>
                <span className="bg-secondary/20 hover:bg-secondary/40 text-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                  <Upload className="h-4 w-4" /> Select File
                </span>
              </label>
            )}

            <div className="mt-4">
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Or Image URL
              </label>
              <input
                type="text"
                value={image || ''}
                onChange={(e) => setImage(e.target.value || null)}
                placeholder="/images/categories/gaming-laptops.jpg or https://..."
                className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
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
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Sort Order</label>
              <input type="number" {...register('sortOrder')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <input type="checkbox" id="isFeatured" {...register('isFeatured')} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />
              <label htmlFor="isFeatured" className="text-sm font-medium text-foreground cursor-pointer">Featured Category</label>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Featured categories may appear on the homepage.</p>
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground">SEO & Meta</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Meta Title</label>
              <input {...register('seoTitle')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Defaults to category name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Meta Description</label>
              <textarea {...register('seoDescription')} rows={3} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" placeholder="Defaults to category description" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
