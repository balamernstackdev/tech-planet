import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { useCheckout } from '../../store/CheckoutContext';
import type { ContactInfo } from '../../types/checkout';

const phoneRegex = /^(\+91[\-\s]?)?[0]?(91)?[789]\d{9}$/;

const contactSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(phoneRegex, 'Please enter a valid Indian mobile number'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactInformation() {
  const { contactInfo, setContactInfo } = useCheckout();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: contactInfo || {
      fullName: '',
      email: '',
      phone: ''
    }
  });

  const onSubmit = (data: ContactFormValues) => {
    setContactInfo(data);
  };

  return (
    <div className="bg-background border border-border rounded-lg p-5 sm:p-6 shadow-sm mb-6">
      <h3 className="text-lg font-bold text-foreground mb-4">Contact Information</h3>
      
      {contactInfo ? (
        <div className="flex justify-between items-start">
          <div className="space-y-1 text-sm text-foreground">
            <p className="font-semibold">{contactInfo.fullName}</p>
            <p>{contactInfo.email}</p>
            <p>{contactInfo.phone}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setContactInfo(null as unknown as ContactInfo)}>
            Edit
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-fullname" className="block text-sm font-medium text-foreground mb-1">
                Full Name <span className="text-danger">*</span>
              </label>
              <input 
                id="contact-fullname"
                {...register('fullName')} 
                className={`w-full bg-background border ${errors.fullName ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "fullname-error" : undefined}
              />
              {errors.fullName && <p id="fullname-error" className="text-xs text-danger mt-1">{errors.fullName.message}</p>}
            </div>
            
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-foreground mb-1">
                Email Address <span className="text-danger">*</span>
              </label>
              <input 
                id="contact-email"
                type="email"
                {...register('email')} 
                className={`w-full bg-background border ${errors.email ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && <p id="email-error" className="text-xs text-danger mt-1">{errors.email.message}</p>}
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="contact-phone" className="block text-sm font-medium text-foreground mb-1">
                Mobile Number <span className="text-danger">*</span>
              </label>
              <input 
                id="contact-phone"
                type="tel"
                placeholder="+91"
                {...register('phone')} 
                className={`w-full bg-background border ${errors.phone ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
              />
              {errors.phone && <p id="phone-error" className="text-xs text-danger mt-1">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              Continue
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
