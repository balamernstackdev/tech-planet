import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Share2 } from 'lucide-react';
import { products as mockProducts } from '../mocks/products';
import { ProductGallery } from '../components/product/ProductGallery';
import { ProductInfo } from '../components/product/ProductInfo';
import { ProductSpecifications } from '../components/product/ProductSpecifications';
import { ProductReviews } from '../components/product/ProductReviews';
import { ProductDetailsSkeleton } from '../components/product/ProductDetailsSkeleton';
import { Button } from '../components/ui/Button';
import { useProductDetails } from '../hooks/useProductDetails';
import { ProductPurchaseActions } from '../components/product/ProductPurchaseActions';
import { useCart } from '../store/CartContext';
import { useWishlist } from '../store/WishlistContext';
import { ProductDescription } from '../components/product/ProductDescription';
import { RelatedProducts } from '../components/product/RelatedProducts';
import { FrequentlyBoughtTogether } from '../components/product/FrequentlyBoughtTogether';
import { ProductQnA } from '../components/product/ProductQnA';
import { RecentlyViewed } from '../components/product/RecentlyViewed';
import { formatCurrency } from '../utils/currency';

export function ProductDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);
  
  const details = useProductDetails(product);

  // Load product and add to recently viewed
  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        if (!slug) return;
        const fetched = await import('../services/productService').then(m => m.productService.getProductBySlug(slug));
        setProduct(fetched);
        if (fetched) {
          details.addRecentlyViewed(fetched);
          document.title = `${fetched.name} | Tech Planet`;
          document.querySelector('meta[name="description"]')?.setAttribute("content", fetched.shortDescription || fetched.name);
        }
      } catch {
        // Backend unavailable — fall back to mock data
        const fallback = mockProducts.find(p => p.slug === slug) || null;
        setProduct(fallback);
        if (fallback) {
          details.addRecentlyViewed(fallback);
          document.title = `${fallback.name} | Tech Planet`;
          document.querySelector('meta[name="description"]')?.setAttribute("content", fallback.shortDescription || fallback.name);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
    // Scroll to top when slug changes
    window.scrollTo(0, 0);
  }, [slug, details.addRecentlyViewed]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        text: `Check out ${product?.name}`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const { addItem: addToCart } = useCart();
  const { toggleItem: toggleWishlist, isWishlisted } = useWishlist();

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      productId: product.id,
      variantId: details.selectedVariant?.id,
      quantity: details.quantity
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  if (isLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">Product Not Found</h2>
        <p className="text-muted mb-8 max-w-md">
          The product you're looking for may have been removed or is no longer available.
        </p>
        <Button onClick={() => navigate('/products')} variant="primary">
          Continue Shopping
        </Button>
      </div>
    );
  }

  // Logic for Related and Recently Viewed is now encapsulated inside the respective components

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6 pb-24 lg:pb-12">
      {/* Breadcrumb & Share */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <nav className="flex items-center text-sm text-muted-foreground whitespace-nowrap overflow-x-auto custom-scrollbar pb-1 sm:pb-0" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li><Link to="/" className="hover:text-foreground transition-colors">Home</Link></li>
            <li><ChevronRight className="h-4 w-4" /></li>
            <li><Link to={`/category/${typeof product.category === 'string' ? product.category.toLowerCase().replace(/\s+/g, '-') : (product.category?.slug || (product.category?.name || '').toLowerCase().replace(/\s+/g, '-'))}`} className="hover:text-foreground transition-colors">{typeof product.category === 'string' ? product.category : product.category?.name}</Link></li>
            <li><ChevronRight className="h-4 w-4" /></li>
            <li className="text-foreground font-medium truncate max-w-[150px] sm:max-w-[300px]" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>
        
        <button onClick={handleShare} className="flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground transition-colors self-start sm:self-auto">
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>

      {/* Main Content (Gallery + Info) */}
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-16">
        <div className="w-full lg:w-[55%]">
          <ProductGallery images={product.images || [product.image]} productName={product.name} />
        </div>
        <div className="w-full lg:w-[45%]">
          <ProductInfo 
            product={product} 
            selectedVariant={details.selectedVariant}
            onVariantSelect={details.handleVariantSelect}
            quantity={details.quantity}
            onQuantityChange={details.setQuantity}
            isWishlisted={isWishlisted(product.id)}
            onToggleWishlist={() => toggleWishlist(product.id)}
            pincode={details.pincode}
            onPincodeChange={details.setPincode}
            pincodeStatus={details.pincodeStatus}
            onPincodeCheck={details.handlePincodeCheck}
            currentPrice={details.currentPrice}
            currentMrp={details.currentMrp}
            currentStock={details.currentStock}
            currentSku={details.currentSku}
            discount={details.discount}
          />
        </div>
      </div>

      {/* Main Sections */}
      <div className="flex flex-col gap-16 mb-16">
        
        {/* Frequently Bought Together */}
        <FrequentlyBoughtTogether 
          mainProduct={{
            id: product.id,
            name: product.name,
            price: details.currentPrice,
            image:
              product.image ||
              (typeof product.images?.[0] === 'string'
                ? product.images[0]
                : product.images?.[0]?.url) ||
              '/images/placeholders/product-fallback.png',
          }}
          relatedProducts={product.relatedProducts || []}
          onAddBundleToCart={(ids) => {
            ids.forEach(id => addToCart({ productId: id, quantity: 1 }));
            alert('Bundle added to cart');
          }}
        />

        {/* Description */}
        <section id="description" className="scroll-mt-24">
          <h2 className="text-2xl font-bold mb-6">About this product</h2>
          <ProductDescription 
            shortDescription={product.shortDescription} 
            description={product.description} 
          />
        </section>

        {/* Specifications */}
        <section id="specifications" className="scroll-mt-24">
          <ProductSpecifications specifications={product.specifications || []} />
        </section>
        
        {/* Shipping & Returns */}
        <section id="shipping" className="scroll-mt-24 bg-secondary/10 p-6 sm:p-8 rounded-xl border border-border">
          <h2 className="text-2xl font-bold mb-6">Shipping & Returns</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">Shipping & Delivery</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Free shipping is available on all eligible orders over ₹5,000. 
                Standard delivery typically takes 3-5 business days.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">Returns & Replacement</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We offer a hassle-free 7-day return and replacement policy for this item in case of defects or damage during transit.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">Warranty</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                This product comes with a standard 1-year manufacturer warranty. 
                Please retain your invoice to claim warranty services.
              </p>
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="scroll-mt-24">
          <ProductReviews productId={product.id} />
        </section>

        {/* Q&A */}
        <section id="qna" className="scroll-mt-24">
          <ProductQnA questions={product.questions || []} />
        </section>
      </div>

      {/* Related Products */}
      <RelatedProducts currentProduct={product} />

      {/* Recently Viewed */}
      <RecentlyViewed currentProductId={product.id} />

      {/* Mobile Sticky Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-background border-t border-border p-3 z-40 flex items-center gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col flex-1 truncate">
          <span className="text-lg font-bold text-foreground">{formatCurrency(details.currentPrice)}</span>
          {details.currentMrp > details.currentPrice && <span className="text-xs text-muted line-through truncate">{formatCurrency(details.currentMrp)}</span>}
        </div>
        <div className="flex-[2] max-w-sm">
          <ProductPurchaseActions 
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isOutOfStock={details.currentStock === 0}
            isMobileSticky={true}
          />
        </div>
      </div>
    </div>
  );
}
