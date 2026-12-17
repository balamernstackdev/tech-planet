import { useState, useEffect } from 'react';
import type { Banner } from '../../../../types/banner';
import { Input } from '../../../../components/ui/Input';
import { BannerImageUploader } from './BannerImageUploader';

interface BannerFormProps {
  initialData?: Partial<Banner>;
  onSubmit: (data: Partial<Banner>) => void;
  onDataChange: (data: Partial<Banner>) => void;
}

const DEFAULT_FORM_STATE: Partial<Banner> = {
  eyebrow: 'TECH PLANET',
  status: 'ACTIVE',
  isActive: true,
  priority: 1,
  targetType: 'All Customers',
  placement: 'Homepage Hero',
  ctaText: 'Shop Now',
  ctaUrl: '/products',
  textAlign: 'Left',
  verticalAlign: 'Center',
};

export function BannerForm({ initialData, onSubmit, onDataChange }: BannerFormProps) {
  const [formData, setFormData] = useState<Partial<Banner>>({
    ...DEFAULT_FORM_STATE,
    ...initialData,
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      const merged = { ...DEFAULT_FORM_STATE, ...initialData };
      setFormData(merged);
      onDataChange(merged);
    }
  }, [initialData?.id]);

  const handleChange = (field: keyof Banner, value: any) => {
    const updated: Partial<Banner> = { ...formData, [field]: value };
    if (field === 'status') {
      updated.isActive = value === 'ACTIVE' || value === 'SCHEDULED';
    }
    setFormData(updated);
    onDataChange(updated);
  };

  const handleDateChange = (field: 'startAt' | 'endAt', value: string) => {
    if (!value) {
      handleChange(field, undefined);
      return;
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      handleChange(field, parsed.toISOString());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form id="banner-form" onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Basic Information */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">1. Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Banner Name *</label>
            <Input
              required
              placeholder="Homepage Hero — Latest Tech"
              value={formData.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Brand Eyebrow Label</label>
            <Input
              placeholder="TECH PLANET"
              value={formData.eyebrow || ''}
              onChange={(e) => handleChange('eyebrow', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <select
              className="w-full text-sm border rounded-md p-2 bg-background h-10"
              value={formData.status || 'ACTIVE'}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="ACTIVE">Active</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="PAUSED">Paused (Inactive)</option>
              <option value="DRAFT">Draft (Inactive)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Display Order (1 = First)</label>
            <Input
              type="number"
              min="1"
              required
              value={formData.priority || 1}
              onChange={(e) => handleChange('priority', parseInt(e.target.value, 10) || 1)}
            />
          </div>
        </div>
      </div>

      {/* 2. Headline, Description & CTA */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">2. Hero Content & CTA</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Main Heading *</label>
            <Input
              required
              placeholder="Latest Tech for"
              value={formData.headline || ''}
              onChange={(e) => handleChange('headline', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Highlighted Heading (Blue Gradient)</label>
            <Input
              placeholder="Work, Play & More"
              value={formData.highlightTitle || ''}
              onChange={(e) => handleChange('highlightTitle', e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              rows={2}
              className="w-full text-sm border rounded-md p-2.5 bg-background resize-none"
              placeholder="Explore laptops, gaming gear, accessories and the latest technology from top brands at great prices."
              value={formData.subheadline || ''}
              onChange={(e) => handleChange('subheadline', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">CTA Button Text</label>
            <Input
              placeholder="Shop Now"
              value={formData.ctaText || ''}
              onChange={(e) => handleChange('ctaText', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">CTA Destination URL</label>
            <Input
              placeholder="/products"
              value={formData.ctaUrl || ''}
              onChange={(e) => handleChange('ctaUrl', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 3. Promotional Badge */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <div className="mb-4 border-b pb-2">
          <h2 className="text-lg font-semibold">3. Promotional Badge (Optional)</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Floating yellow promotional badge displayed above the product showcase. Leave empty to hide.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Top Label</label>
            <Input
              placeholder="UP TO"
              value={formData.badgeLabel || ''}
              onChange={(e) => handleChange('badgeLabel', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Discount Value</label>
            <Input
              placeholder="40%"
              value={formData.badgeValue || ''}
              onChange={(e) => handleChange('badgeValue', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Bottom Label</label>
            <Input
              placeholder="OFF"
              value={formData.badgeSubtext || ''}
              onChange={(e) => handleChange('badgeSubtext', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 4. Product Showcase Images */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">4. Banner Product Images</h2>
        <div className="space-y-6">
          <BannerImageUploader
            label="Desktop Product Showcase Image *"
            recommendedSize="1200 × 900 (4:3)"
            value={formData.desktopImage || null}
            onChange={(val) => handleChange('desktopImage', val || '')}
          />
          <BannerImageUploader
            label="Mobile Product Showcase Image (Dedicated)"
            recommendedSize="800 × 600 (4:3)"
            value={formData.mobileImage || null}
            onChange={(val) => handleChange('mobileImage', val || '')}
          />
          <div className="space-y-2">
            <label className="text-sm font-medium">Image Alt Text (Accessibility & SEO)</label>
            <Input
              placeholder="Modern laptop, curved monitor, gaming headset, RGB mechanical keyboard and accessories"
              value={formData.altText || ''}
              onChange={(e) => handleChange('altText', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 5. Placement & Schedule */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">5. Placement & Schedule</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Placement</label>
            <select
              className="w-full text-sm border rounded-md p-2 bg-background h-10"
              value={formData.placement || 'Homepage Hero'}
              onChange={(e) => handleChange('placement', e.target.value)}
            >
              <option value="Homepage Hero">Homepage Hero</option>
              <option value="Homepage Promotional">Homepage Promotional</option>
              <option value="Category Page">Category Page</option>
              <option value="Product Listing">Product Listing</option>
              <option value="Product Detail">Product Detail</option>
              <option value="Offers Page">Offers Page</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Start Date (Optional)</label>
            <Input
              type="datetime-local"
              value={formData.startAt ? formData.startAt.slice(0, 16) : ''}
              onChange={(e) => handleDateChange('startAt', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">End Date (Optional)</label>
            <Input
              type="datetime-local"
              value={formData.endAt ? formData.endAt.slice(0, 16) : ''}
              onChange={(e) => handleDateChange('endAt', e.target.value)}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
