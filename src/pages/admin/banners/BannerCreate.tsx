import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BannerForm } from './components/BannerForm';
import { BannerLivePreview } from './components/BannerLivePreview';
import type { Banner } from '../../../types/banner';
import { Button } from '../../../components/ui/Button';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { bannerService } from '../../../services/bannerService';

export function BannerCreate() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [initialData, setInitialData] = useState<Partial<Banner> | undefined>(undefined);
  const [formData, setFormData] = useState<Partial<Banner>>({});
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    bannerService
      .getBanner(id)
      .then((banner) => {
        if (!cancelled && banner) {
          setInitialData(banner);
          setFormData(banner);
        }
      })
      .catch((err) => {
        console.error('Failed to load banner:', err);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (data: Partial<Banner>) => {
    if (!data.desktopImage) {
      alert('Please upload or provide a desktop product showcase image.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (isEditMode && id) {
        await bannerService.updateBanner(id, data);
      } else {
        await bannerService.createBanner(data);
      }
      navigate('/admin/banners');
    } catch (err: any) {
      console.error(err);
      alert(err?.message || 'Failed to save banner');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/banners');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="p-2 hover:bg-muted rounded-full transition-colors"
            aria-label="Back to banners"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {isEditMode ? 'Edit Banner' : 'Create Banner'}
            </h1>
            <p className="text-muted-foreground text-sm">
              {isEditMode
                ? 'Update banner copy, promotional badge, schedule, and product showcase images.'
                : 'Design and publish a new promotional hero banner.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleBack}>
            Cancel
          </Button>
          <Button
            variant="primary"
            className="flex items-center gap-2"
            onClick={() =>
              document
                .getElementById('banner-form')
                ?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
            }
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSubmitting ? 'Saving...' : isEditMode ? 'Update Banner' : 'Save & Publish'}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="flex flex-col xl:flex-row gap-8 items-start">
          {/* Form Column */}
          <div className="w-full xl:w-1/2 2xl:w-5/12 flex-shrink-0">
            <BannerForm
              initialData={initialData}
              onSubmit={handleSubmit}
              onDataChange={setFormData}
            />
          </div>

          {/* Live Preview Column (Sticky) */}
          <div className="w-full xl:w-1/2 2xl:w-7/12 sticky top-6 h-[calc(100vh-8rem)]">
            <BannerLivePreview data={formData} />
          </div>
        </div>
      )}
    </div>
  );
}
