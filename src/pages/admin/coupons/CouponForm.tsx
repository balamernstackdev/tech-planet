import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X, Ticket, Calendar, TrendingDown, Users } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { couponService } from '../../../services/couponService';

const schema = z.object({
  code: z.string().min(3, 'Code is required').regex(/^[A-Z0-9_-]+$/, 'Must be uppercase alphanumeric without spaces'),
  name: z.string().min(3, 'Name is required'),
  description: z.string().optional(),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.coerce.number().min(0.1, 'Must be greater than 0'),
  maximumDiscount: z.coerce.number().min(0).optional().nullable(),
  minimumOrderValue: z.coerce.number().min(0).optional().nullable(),
  maximumOrderValue: z.coerce.number().min(0).optional().nullable(),
  scope: z.enum(['ALL_PRODUCTS', 'PRODUCTS', 'CATEGORIES', 'BRANDS', 'VENDOR']),
  status: z.enum(['DRAFT', 'SCHEDULED', 'ACTIVE', 'EXPIRED', 'DISABLED']),
  startsAt: z.string().min(1, 'Start date is required'),
  expiresAt: z.string().min(1, 'Expiry date is required'),
  usageLimit: z.coerce.number().min(1).optional().nullable(),
  perCustomerLimit: z.coerce.number().min(1).optional().nullable(),
  firstOrderOnly: z.boolean().optional(),
  allowCombination: z.boolean().optional(),
  excludeSaleItems: z.boolean().optional(),
}).refine(data => new Date(data.expiresAt) > new Date(data.startsAt), {
  message: "Expiry date must be after start date",
  path: ["expiresAt"]
}).refine(data => {
  if (data.discountType === 'PERCENTAGE' && data.discountValue > 100) return false;
  return true;
}, {
  message: "Percentage cannot exceed 100",
  path: ["discountValue"]
});

export function CouponForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(isEdit);

  type FormData = z.infer<typeof schema>;
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { 
      code: '', name: '', description: '', discountType: 'PERCENTAGE', discountValue: 10,
      scope: 'ALL_PRODUCTS', status: 'ACTIVE', 
      startsAt: new Date().toISOString().slice(0, 16), 
      expiresAt: new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 16),
      firstOrderOnly: false, allowCombination: false, excludeSaleItems: false
    }
  });

  const codeValue = watch('code');
  useEffect(() => {
    if (codeValue && codeValue !== codeValue.toUpperCase().trim()) {
      setValue('code', codeValue.toUpperCase().trim().replace(/\s+/g, '_'));
    }
  }, [codeValue, setValue]);

  useEffect(() => {
    if (isEdit) {
      couponService.getCouponById(id).then(coupon => {
        if (coupon) {
          reset({
            ...coupon,
            startsAt: new Date(coupon.startsAt).toISOString().slice(0, 16),
            expiresAt: new Date(coupon.expiresAt).toISOString().slice(0, 16)
          } as any);
        }
        setIsLoading(false);
      });
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data: any) => {
    try {
      const payload = {
        ...data,
        startsAt: new Date(data.startsAt).toISOString(),
        expiresAt: new Date(data.expiresAt).toISOString(),
        maximumDiscount: data.maximumDiscount || undefined,
        minimumOrderValue: data.minimumOrderValue || undefined,
        maximumOrderValue: data.maximumOrderValue || undefined,
        usageLimit: data.usageLimit || undefined,
        perCustomerLimit: data.perCustomerLimit || undefined,
      };
      
      if (isEdit) {
        await couponService.updateCoupon(id, payload);
      } else {
        await couponService.createCoupon(payload);
      }
      navigate('/admin/coupons');
    } catch (err: any) {
      alert(err.message || 'Failed to save coupon');
    }
  };

  const watchType = watch('discountType');
  const watchVal = watch('discountValue');
  const watchCode = watch('code');

  if (isLoading) return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl max-w-5xl mx-auto"></div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-border gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {isEdit ? 'Edit Coupon' : 'Create Coupon'}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate('/admin/coupons')}>
            <X className="h-4 w-4 mr-2" /> Cancel
          </Button>
          <Button variant="primary" type="submit">
            <Save className="h-4 w-4 mr-2" /> Save Coupon
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><Ticket className="h-5 w-5 text-accent" /> Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Coupon Code *</label>
                <input {...register('code')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent uppercase font-mono" placeholder="E.g. SUMMER50" />
                {errors.code && <p className="text-xs text-danger mt-1">{errors.code.message as string}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Internal Name *</label>
                <input {...register('name')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="E.g. Summer Sale 2026" />
                {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message as string}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Description (Internal)</label>
              <textarea {...register('description')} rows={2} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" />
            </div>
          </div>

          {/* Value & Rules */}
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-4 text-foreground flex items-center gap-2"><TrendingDown className="h-5 w-5 text-accent" /> Discount Rules</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Discount Type</label>
                <select {...register('discountType')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Discount Value *</label>
                <input type="number" step="0.01" {...register('discountValue')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
                {errors.discountValue && <p className="text-xs text-danger mt-1">{errors.discountValue.message as string}</p>}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border/50">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Max Discount (₹)</label>
                <input type="number" {...register('maximumDiscount')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Leave blank for none" disabled={watchType !== 'PERCENTAGE'} />
                {watchType !== 'PERCENTAGE' && <p className="text-xs text-muted-foreground mt-1">Only applicable for percentage</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Min Order Value (₹)</label>
                <input type="number" {...register('minimumOrderValue')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Leave blank for none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Max Order Value (₹)</label>
                <input type="number" {...register('maximumOrderValue')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Leave blank for none" />
              </div>
            </div>
          </div>

          {/* Scope */}
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-4 text-foreground">Applicability Scope</h3>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Apply Coupon To</label>
              <select {...register('scope')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
                <option value="ALL_PRODUCTS">Entire Store (All Products)</option>
                <option value="PRODUCTS">Specific Products</option>
                <option value="CATEGORIES">Specific Categories</option>
                <option value="BRANDS">Specific Brands</option>
              </select>
            </div>
            {watch('scope') !== 'ALL_PRODUCTS' && (
              <div className="p-4 border border-dashed border-border rounded-lg text-center text-muted-foreground text-sm">
                In a full implementation, a selector component would appear here to choose specific {watch('scope').toLowerCase()}.
                <br />
                (TargetIds logic to be integrated with robust search selectors).
              </div>
            )}
            
            <div className="space-y-2 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('firstOrderOnly')} className="w-4 h-4 text-accent border-border rounded focus:ring-accent" />
                <span className="text-sm font-medium text-foreground">First Order Only (New Customers)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('allowCombination')} className="w-4 h-4 text-accent border-border rounded focus:ring-accent" />
                <span className="text-sm font-medium text-foreground">Allow with other coupons</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('excludeSaleItems')} className="w-4 h-4 text-accent border-border rounded focus:ring-accent" />
                <span className="text-sm font-medium text-foreground">Exclude products already on sale</span>
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Validity */}
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground flex items-center gap-2"><Calendar className="h-5 w-5 text-accent" /> Validity</h3>
            
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Status</label>
              <select {...register('status')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent font-bold">
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="ACTIVE">Active</option>
                <option value="EXPIRED">Expired</option>
                <option value="DISABLED">Disabled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Starts At *</label>
              <input type="datetime-local" {...register('startsAt')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
              {errors.startsAt && <p className="text-xs text-danger mt-1">{errors.startsAt.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Expires At *</label>
              <input type="datetime-local" {...register('expiresAt')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
              {errors.expiresAt && <p className="text-xs text-danger mt-1">{errors.expiresAt.message as string}</p>}
            </div>
          </div>

          {/* Usage Limits */}
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg mb-2 text-foreground flex items-center gap-2"><Users className="h-5 w-5 text-accent" /> Usage Limits</h3>
            
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Total Usage Limit</label>
              <input type="number" {...register('usageLimit')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Leave blank for unlimited" />
              <p className="text-xs text-muted-foreground mt-1">Maximum times this coupon can be used in total across all customers.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Limit Per Customer</label>
              <input type="number" {...register('perCustomerLimit')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="Leave blank for unlimited" />
            </div>
          </div>

          {/* Preview */}
          <div className="bg-accent/10 border-2 border-accent/20 rounded-xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-accent mb-4">Live Preview</h3>
            <div className="bg-white dark:bg-black rounded-lg p-4 shadow-sm border border-border border-dashed relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/20 rounded-bl-full -z-10"></div>
              <p className="font-mono font-bold text-lg text-foreground mb-1">{watchCode || 'CODE'}</p>
              <p className="text-2xl font-black text-accent mb-2">
                {watchType === 'PERCENTAGE' ? `${watchVal || 0}% OFF` : `₹${watchVal || 0} OFF`}
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• {watch('scope').replace('_', ' ')}</li>
                {watch('minimumOrderValue') ? <li>• Min Order: ₹{watch('minimumOrderValue')}</li> : null}
                {watch('maximumDiscount') && watchType === 'PERCENTAGE' ? <li>• Max Discount: ₹{watch('maximumDiscount')}</li> : null}
                {watch('firstOrderOnly') ? <li>• First time customers only</li> : null}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
