import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { bannerService } from '../../../services/bannerService';
import type { Banner } from '../../../types/banner';
import { BannerCard } from './components/BannerCard';
import { BannerListRow } from './components/BannerListRow';
import { BannerFilters } from './components/BannerFilters';
import { Button } from '../../../components/ui/Button';
import { Plus, LayoutGrid, List as ListIcon, Image as ImageIcon } from 'lucide-react';

export function BannerList() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Scheduled' | 'Paused' | 'Expired'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setIsLoading(true);
    try {
      const data = await bannerService.getBanners();
      setBanners(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/admin/banners/edit/${id}`);
  };

  const handleDuplicate = async (id: string) => {
    try {
      await bannerService.duplicateBanner(id);
      loadBanners();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      try {
        await bannerService.deleteBanner(id);
        loadBanners();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStatusChange = async (id: string, status: Banner['status']) => {
    try {
      await bannerService.updateBannerStatus(id, status);
      loadBanners();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMove = async (id: string, direction: 'up' | 'down') => {
    const idx = banners.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= banners.length) return;

    const reordered = [...banners];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);
    setBanners(reordered.map((b, i) => ({ ...b, priority: i + 1 })));

    try {
      await bannerService.reorderBanners(reordered.map((b) => b.id));
      loadBanners();
    } catch (err) {
      console.error('Failed to reorder banners:', err);
      loadBanners();
    }
  };

  const tabs = ['All', 'Active', 'Scheduled', 'Paused', 'Expired'] as const;

  const filteredBanners = banners.filter((b) => {
    const matchesTab = activeTab === 'All' || b.status === activeTab.toUpperCase();
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.name.toLowerCase().includes(q) ||
      (b.headline || '').toLowerCase().includes(q) ||
      (b.highlightTitle || '').toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const getTabCount = (tab: string) => {
    if (tab === 'All') return banners.length;
    return banners.filter((b) => b.status === tab.toUpperCase()).length;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Banner Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage homepage hero slides, promotional badges, schedules, and display order.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/banners/create">
            <Button variant="primary" className="flex items-center gap-2 shadow-sm">
              <Plus className="h-4 w-4" /> Create Banner
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: banners.length, color: 'text-foreground' },
          { label: 'Active', value: getTabCount('Active'), color: 'text-success' },
          { label: 'Scheduled', value: getTabCount('Scheduled'), color: 'text-blue-600' },
          { label: 'Paused', value: getTabCount('Paused'), color: 'text-amber-600' },
          { label: 'Expired', value: getTabCount('Expired'), color: 'text-destructive' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-card p-4 rounded-xl border shadow-sm flex flex-col justify-center items-center md:items-start"
          >
            <span className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">
              {stat.label}
            </span>
            <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
            }`}
          >
            {tab}{' '}
            <span className="ml-1.5 px-2 py-0.5 rounded-full bg-muted text-xs">
              {getTabCount(tab)}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center relative">
        <BannerFilters onSearchChange={setSearchQuery} />

        <div className="flex items-center bg-muted/50 p-1 rounded-lg border">
          <button
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === 'grid'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === 'list'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ListIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : filteredBanners.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-card border rounded-xl border-dashed">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <ImageIcon className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No banners found</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            There are no banners matching your current filters. Create a new banner or adjust filters.
          </p>
          <Link to="/admin/banners/create">
            <Button variant="primary">Create Banner</Button>
          </Link>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'flex flex-col gap-3'
          }
        >
          {filteredBanners.map((banner, index) =>
            viewMode === 'grid' ? (
              <BannerCard
                key={banner.id}
                banner={banner}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
                onMoveUp={index > 0 ? () => handleMove(banner.id, 'up') : undefined}
                onMoveDown={
                  index < filteredBanners.length - 1
                    ? () => handleMove(banner.id, 'down')
                    : undefined
                }
              />
            ) : (
              <BannerListRow
                key={banner.id}
                banner={banner}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
                onMoveUp={index > 0 ? () => handleMove(banner.id, 'up') : undefined}
                onMoveDown={
                  index < filteredBanners.length - 1
                    ? () => handleMove(banner.id, 'down')
                    : undefined
                }
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
