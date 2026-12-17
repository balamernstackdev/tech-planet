import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X, ArrowLeft } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { adminCustomerService } from '../../../services/customerService';
import type { AdminCustomer } from '../../../types/customer';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']),
});

type FormData = z.infer<typeof schema>;

export function CustomerEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<AdminCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!id) return;
    adminCustomerService.getCustomerById(id).then(cust => {
      if (cust) {
        setCustomer(cust);
        reset({
          name: cust.name,
          email: cust.email,
          phone: cust.phone || '',
          status: cust.status,
        });
      }
      setIsLoading(false);
    });
  }, [id, reset]);

  const onSubmit = async (data: FormData) => {
    if (!id) return;
    setIsSaving(true);
    try {
      await adminCustomerService.updateCustomer(id, data);
      navigate(`/admin/customers/${id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to update customer');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl max-w-2xl mx-auto" />;

  if (!customer) return (
    <div className="text-center py-24">
      <h2 className="text-2xl font-bold mb-4">Customer Not Found</h2>
      <Link to="/admin/customers"><Button variant="primary">Back to Customers</Button></Link>
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4 pb-4 border-b border-border">
        <button type="button" onClick={() => navigate(-1)} className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-secondary/20">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-black text-foreground">Edit Customer</h1>
          <p className="text-sm text-muted-foreground">{customer.email}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate(-1)}><X className="w-4 h-4 mr-1" /> Cancel</Button>
          <Button variant="primary" type="submit" disabled={isSaving}><Save className="w-4 h-4 mr-1" /> {isSaving ? 'Saving...' : 'Save'}</Button>
        </div>
      </div>

      <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-lg text-foreground mb-2">Basic Information</h3>
        <p className="text-sm text-muted-foreground bg-warning/10 border border-warning/30 rounded-lg px-3 py-2">
          ⚠️ Note: Changing the email address may require re-verification through the backend. Password and authentication credentials cannot be changed from this panel.
        </p>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Full Name *</label>
          <input {...register('name')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
          {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Email *</label>
          <input {...register('email')} type="email" className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
          {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Phone</label>
          <input {...register('phone')} type="tel" className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" placeholder="+91 XXXXX XXXXX" />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Account Status</label>
          <select {...register('status')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent font-medium">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          {errors.status && <p className="text-xs text-danger mt-1">{errors.status.message}</p>}
        </div>
      </div>

      <div className="bg-secondary/10 border border-border/50 rounded-xl p-4 text-sm text-muted-foreground">
        <p className="font-bold mb-1">Fields Not Editable from Admin Panel</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Password / Password hash</li>
          <li>Authentication tokens</li>
          <li>Payment credentials</li>
          <li>Customer ID (immutable)</li>
        </ul>
      </div>
    </form>
  );
}
