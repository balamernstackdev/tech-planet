import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Edit, ArrowLeft, Copy, Eye, Archive, BarChart3, Activity, Settings, Box, Image as ImageIcon, Tag, FileText, ShoppingCart, Globe, Upload, Wand2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { adminProductService } from '../../../services/adminProductService';
import { productService } from '../../../services/productService';
import type { Product } from '../../../types/product';
import { formatCurrency } from '../../../utils/currency';
import { ActionMenu } from '../../../components/admin/ActionMenu';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchProduct = async () => {
    if (!id) return;
    setIsLoading(true);
    const data = await adminProductService.getProduct(id);
    setProduct(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const handleGenerateImage = async () => {
    if (!product) return;
    setIsGenerating(true);
    try {
      await productService.generateImage(product.id);
      await fetchProduct();
    } catch (error) {
      console.error('Failed to generate image', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl max-w-7xl mx-auto mt-6"></div>;
  if (!product) return <div className="text-center py-12 text-muted-foreground font-medium">Product not found. It may have been deleted.</div>;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'pricing', label: 'Pricing', icon: Tag },
    { id: 'inventory', label: 'Inventory', icon: Box },
    { id: 'variants', label: 'Variants', icon: Settings },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'seo', label: 'SEO', icon: Globe },
    { id: 'activity', label: 'Activity', icon: Activity }
  ];

  return (
    <div className="max-w-[1920px] mx-auto space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 bg-background/95 backdrop-blur z-30 pt-4 pb-4 border-b border-border">
        <div className="flex items-center gap-4">
          <Link to="/admin/products" className="p-2 rounded-full hover:bg-secondary/20 text-muted-foreground transition-colors border border-border bg-background">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-foreground flex-1 line-clamp-1">{product.name}</h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                product.status === 'ACTIVE' ? 'bg-success/10 text-success' :
                product.status === 'DRAFT' ? 'bg-warning/10 text-warning' :
                product.status === 'INACTIVE' ? 'bg-muted-foreground/10 text-muted-foreground' : 'bg-danger/10 text-danger'
              }`}>
                {product.status || 'UNKNOWN'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">SKU: {product.sku || product.id.slice(0, 8)}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" className="hidden sm:flex" onClick={() => window.open(`/product/${product.slug}`, '_blank')}>
            <Eye className="h-4 w-4 mr-2" /> Preview
          </Button>
          <Button variant="primary" onClick={() => navigate(`/admin/products/edit/${product.id}`)}>
            <Edit className="h-4 w-4 mr-2" /> Edit Product
          </Button>
          <ActionMenu items={[
            { label: 'Duplicate', icon: Copy, onClick: () => {} },
            { label: 'Archive', icon: Archive, destructive: true, onClick: () => {} }
          ]} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-56 flex-shrink-0">
          <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 pb-2 lg:pb-0 hide-scrollbar sticky top-28">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-secondary/20 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1 space-y-6">
                <div className="bg-white rounded-xl border border-border p-4 shadow-sm flex items-center justify-center aspect-square">
                  {product.images && product.images.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} className="max-w-full max-h-full object-contain" />
                  ) : (
                    <span className="text-sm font-bold text-muted-foreground uppercase">No Image</span>
                  )}
                </div>
                
                <div className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
                  <h3 className="font-bold text-foreground border-b border-border pb-2">Quick Stats</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Selling Price</p>
                      <p className="font-black text-lg text-foreground">{formatCurrency(product.price)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Current Stock</p>
                      <p className={`font-black text-lg ${product.stock > 10 ? 'text-success' : product.stock > 0 ? 'text-warning' : 'text-danger'}`}>
                        {product.stock}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground font-medium mb-1">Brand & Category</p>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 bg-secondary/30 rounded text-xs font-bold text-foreground">{product.brand}</span>
                      <span className="px-2 py-1 bg-secondary/30 rounded text-xs font-bold text-foreground">{product.category}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
                  <h3 className="font-bold text-foreground border-b border-border pb-3 mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-accent" /> Full Description
                  </h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="text-foreground whitespace-pre-line leading-relaxed">{product.description}</p>
                  </div>
                </div>
                
                {product.specifications && product.specifications.length > 0 && (
                  <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
                    <h3 className="font-bold text-foreground border-b border-border pb-3 mb-4 flex items-center gap-2">
                      <Settings className="h-5 w-5 text-accent" /> Specifications
                    </h3>
                    <div className="space-y-6">
                      {product.specifications.map((specGroup, idx) => (
                        <div key={idx}>
                          <h4 className="font-bold text-sm uppercase text-muted-foreground mb-3">{specGroup.title}</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
                            {specGroup.specifications.map((spec, sIdx) => (
                              <div key={sIdx} className="flex flex-col border-b border-border/50 pb-2">
                                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-bold mb-1">{spec.label}</span>
                                <span className="text-sm text-foreground font-medium">{spec.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pricing Tab */}
          {activeTab === 'pricing' && (
            <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
              <h3 className="font-bold text-foreground border-b border-border pb-3 mb-6 flex items-center gap-2">
                <Tag className="h-5 w-5 text-accent" /> Pricing Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="p-4 bg-secondary/10 rounded-xl border border-border text-center">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">MRP</p>
                  <p className="text-2xl font-medium text-muted-foreground line-through">{formatCurrency(product.mrp)}</p>
                </div>
                <div className="p-4 bg-accent/5 rounded-xl border border-accent/20 text-center ring-1 ring-accent/10">
                  <p className="text-xs font-bold text-accent uppercase tracking-wider mb-2">Selling Price</p>
                  <p className="text-3xl font-black text-accent">{formatCurrency(product.price)}</p>
                </div>
                <div className="p-4 bg-success/5 rounded-xl border border-success/20 text-center">
                  <p className="text-xs font-bold text-success uppercase tracking-wider mb-2">Discount</p>
                  <p className="text-3xl font-black text-success">{Math.round(((product.mrp - product.price) / product.mrp) * 100)}%</p>
                </div>
              </div>
            </div>
          )}

          {/* Images Tab */}
          {activeTab === 'images' && (
            <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-6">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-accent" /> Product Images
                </h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="hidden sm:flex" disabled={isGenerating}>
                    <Upload className="h-4 w-4 mr-2" /> Upload Image
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleGenerateImage} disabled={isGenerating}>
                    <Wand2 className={`h-4 w-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} /> 
                    {isGenerating ? 'Generating...' : 'Generate AI Image'}
                  </Button>
                </div>
              </div>
              {product.images && product.images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {product.images.map((img, i) => (
                    <div key={i} className="aspect-square bg-white border border-border rounded-xl p-2 relative group flex items-center justify-center">
                      <img src={img} alt={`${product.name} ${i}`} className="max-w-full max-h-full object-contain" />
                      {i === 0 && <span className="absolute bottom-2 left-2 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded shadow">PRIMARY</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No images uploaded.</p>
              )}
            </div>
          )}

          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
              <h3 className="font-bold text-foreground border-b border-border pb-3 mb-6 flex items-center gap-2">
                <Box className="h-5 w-5 text-accent" /> Inventory Status
              </h3>
              <div className="flex items-center justify-between p-4 bg-secondary/10 rounded-xl border border-border max-w-sm">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Available Stock</p>
                  <p className={`text-3xl font-black mt-1 ${product.stock > 10 ? 'text-success' : product.stock > 0 ? 'text-warning' : 'text-danger'}`}>
                    {product.stock} <span className="text-sm font-medium text-muted-foreground">units</span>
                  </p>
                </div>
                <div className="text-right">
                  <Button variant="outline" size="sm" onClick={() => navigate(`/admin/products/edit/${product.id}#section-inventory`)}>Adjust Stock</Button>
                </div>
              </div>
            </div>
          )}

          {/* Other Tabs Placeholder */}
          {['variants', 'orders', 'analytics', 'seo', 'activity'].includes(activeTab) && (
            <div className="bg-background rounded-xl border border-border p-12 shadow-sm text-center">
              <div className="mx-auto w-16 h-16 bg-secondary/30 rounded-full flex items-center justify-center mb-4">
                {activeTab === 'analytics' && <BarChart3 className="h-8 w-8 text-muted-foreground" />}
                {activeTab === 'orders' && <ShoppingCart className="h-8 w-8 text-muted-foreground" />}
                {activeTab === 'activity' && <Activity className="h-8 w-8 text-muted-foreground" />}
                {activeTab === 'seo' && <Globe className="h-8 w-8 text-muted-foreground" />}
                {activeTab === 'variants' && <Settings className="h-8 w-8 text-muted-foreground" />}
              </div>
              <h3 className="text-lg font-bold text-foreground capitalize mb-2">{activeTab}</h3>
              <p className="text-sm text-muted-foreground">This section is currently under development or no data is available.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
