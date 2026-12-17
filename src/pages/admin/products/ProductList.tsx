import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Plus, Edit, Trash, Copy, Eye, Download, Upload, LayoutGrid, List, Wand2 } from 'lucide-react';
import { adminProductService } from '../../../services/adminProductService';
import type { Product } from '../../../types/product';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { formatCurrency } from '../../../utils/currency';
import { ProductKPIs } from '../../../components/admin/products/ProductKPIs';
import { ProductGrid } from '../../../components/admin/products/ProductGrid';

export function ProductList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [kpis, setKpis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters from URL
  const search = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';
  const statusFilter = searchParams.get('status') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('limit') || '10', 10);
  const viewMode = localStorage.getItem('adminProductView') || 'list';
  
  const [totalPages, setTotalPages] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  
  // CSV Import State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);

  const updateFilters = (newFilters: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    if (!newFilters.page) next.set('page', '1');
    setSearchParams(next);
  };

  const setViewMode = (mode: 'list' | 'grid') => {
    localStorage.setItem('adminProductView', mode);
    // trigger re-render
    setSearchParams(new URLSearchParams(searchParams)); 
  };

  const fetchKPIs = useCallback(async () => {
    try {
      const data = await adminProductService.getKPIs();
      setKpis(data);
    } catch (error) {
      console.error('Failed to fetch KPIs', error);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, meta } = await adminProductService.getProducts({
        page: currentPage,
        limit: pageSize,
        search,
        category: categoryFilter,
        status: statusFilter
      });
      setProducts(data || []);
      setTotalPages(meta?.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch admin products', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, search, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchKPIs();
  }, [fetchKPIs]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const columns: ColumnDef<Product>[] = [
    {
      header: 'Product',
      cell: (item) => (
        <div className="flex items-center gap-3 py-1">
          <div className="h-12 w-12 bg-white rounded-lg border border-border flex-shrink-0 flex items-center justify-center overflow-hidden">
            {item.images?.[0] ? (
              <img src={item.images[0]} alt={item.name} className="h-full w-full object-contain" />
            ) : (
              <span className="text-[10px] font-bold text-muted-foreground uppercase">No Img</span>
            )}
          </div>
          <div>
            <p className="font-bold text-foreground text-sm line-clamp-1">{item.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-mono text-muted-foreground">SKU: {item.sku || item.id.slice(0, 8)}</span>
              <span className="text-[10px] font-bold bg-secondary/30 px-1.5 py-0.5 rounded text-foreground">{item.brand}</span>
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      cell: (item) => <span className="text-sm">{item.category}</span>
    },
    {
      header: 'Price',
      cell: (item) => (
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{formatCurrency(item.price)}</span>
          {item.discount > 0 && <span className="text-xs text-danger font-bold">{item.discount}% OFF</span>}
        </div>
      )
    },
    {
      header: 'Stock',
      cell: (item) => (
        <div className="flex flex-col gap-1 w-24">
          <span className={`text-xs font-bold ${
            item.stock > 10 ? 'text-success' : item.stock > 0 ? 'text-warning' : 'text-danger'
          }`}>
            {item.stock} units
          </span>
          <div className="h-1 w-full bg-secondary/30 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${item.stock > 10 ? 'bg-success' : item.stock > 0 ? 'bg-warning' : 'bg-danger'}`}
              style={{ width: `${Math.min(100, (item.stock / 50) * 100)}%` }}
            ></div>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      cell: (item) => (
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
          item.status === 'ACTIVE' ? 'bg-success/10 text-success' :
          item.status === 'DRAFT' ? 'bg-warning/10 text-warning' :
          item.status === 'INACTIVE' ? 'bg-muted-foreground/10 text-muted-foreground' : 'bg-danger/10 text-danger'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'View Details', icon: Eye, onClick: () => navigate(`/admin/products/${item.id}`) },
          { label: 'Edit Product', icon: Edit, onClick: () => navigate(`/admin/products/edit/${item.id}`) },
          { label: 'Duplicate', icon: Copy, onClick: () => console.log('Duplicate') },
          { label: 'Delete', icon: Trash, destructive: true, onClick: () => {
            setProductToDelete(item.id);
            setIsDeleteModalOpen(true);
          }}
        ]} />
      )
    }
  ];

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(products.map(p => p.id));
    else setSelectedIds([]);
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) setSelectedIds(prev => [...prev, id]);
    else setSelectedIds(prev => prev.filter(item => item !== id));
  };

  const handleDelete = async () => {
    if (productToDelete) {
      await adminProductService.deleteProduct(productToDelete);
      fetchProducts();
      fetchKPIs();
    } else if (selectedIds.length > 0) {
      await adminProductService.bulkUpdateStatus(selectedIds, 'ARCHIVED');
      setSelectedIds([]);
      fetchProducts();
      fetchKPIs();
    }
    setProductToDelete(null);
  };

  const handleBulkStatus = async (status: string) => {
    if (selectedIds.length === 0) return;
    await adminProductService.bulkUpdateStatus(selectedIds, status);
    setSelectedIds([]);
    fetchProducts();
    fetchKPIs();
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,ID,Name,SKU,Category,Price,Stock,Status\n" 
      + products.map(p => `${p.id},"${p.name}",${p.sku || ''},${p.category},${p.price},${p.stock},${p.status}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `products_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsImporting(true);
    try {
      await adminProductService.importProducts(file);
      alert('Products imported successfully');
      fetchProducts();
      fetchKPIs();
    } catch (err) {
      alert('Failed to import products');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-[1920px] mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Products</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage products, pricing, inventory, images and publishing status.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            accept=".csv" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleImportCSV} 
          />
          <Button variant="outline" className="hidden sm:flex gap-2" onClick={() => fileInputRef.current?.click()} disabled={isImporting}>
            <Upload className="h-4 w-4" /> {isImporting ? 'Importing...' : 'Import Products'}
          </Button>
          <Button variant="outline" className="hidden sm:flex gap-2" onClick={handleExportCSV}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <Link to="/admin/products/images/generate">
            <Button variant="outline" className="hidden sm:flex gap-2 text-accent border-accent/20 hover:bg-accent/10">
              <Wand2 className="h-4 w-4" /> Bulk AI Images
            </Button>
          </Link>
          <Link to="/admin/products/create">
            <Button variant="primary" className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <ProductKPIs 
        kpis={kpis} 
        activeFilter={statusFilter} 
        onSelectFilter={(status) => updateFilters({ status })} 
      />

      {/* Filters & Search Toolbar */}
      <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col lg:flex-row gap-4 justify-between items-center">
        <div className="flex-1 w-full lg:w-auto">
          <AdminSearch 
            initialValue={search}
            onSearch={(val) => updateFilters({ search: val })} 
            placeholder="Search by name, SKU, brand, ID..." 
          />
        </div>
        
        <div className="flex flex-wrap sm:flex-nowrap gap-4 w-full lg:w-auto">
          <select 
            value={categoryFilter}
            onChange={(e) => updateFilters({ category: e.target.value })}
            className="text-sm bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent flex-1 sm:flex-none"
          >
            <option value="">All Categories</option>
            <option value="Laptops">Laptops</option>
            <option value="Smartphones">Smartphones</option>
            <option value="Accessories">Accessories</option>
          </select>
          
          <select 
            className="text-sm bg-secondary/10 border border-border rounded-lg py-2 px-3 outline-none focus:ring-2 focus:ring-accent"
            value={pageSize}
            onChange={(e) => updateFilters({ limit: e.target.value })}
          >
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center bg-secondary/10 border border-border rounded-lg p-1">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <List className="h-4 w-4" />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Action Sticky Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-4 z-40 bg-accent text-accent-foreground rounded-xl shadow-lg p-4 flex items-center justify-between border border-accent/20 animate-in fade-in slide-in-from-top-4">
          <span className="font-bold">{selectedIds.length} products selected</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white" onClick={() => handleBulkStatus('ACTIVE')}>
              Activate
            </Button>
            <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white" onClick={() => handleBulkStatus('DRAFT')}>
              Draft
            </Button>
            <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white border-danger/50 text-red-200 hover:bg-danger hover:text-white" onClick={() => setIsDeleteModalOpen(true)}>
              Archive
            </Button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
          <AdminTable 
            data={products} 
            columns={columns} 
            isLoading={isLoading} 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => updateFilters({ page: p.toString() })}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <ProductGrid 
            data={products}
            isLoading={isLoading}
            selectedIds={selectedIds}
            onSelectRow={handleSelectRow}
            onView={(id) => navigate(`/admin/products/${id}`)}
            onEdit={(id) => navigate(`/admin/products/edit/${id}`)}
            onDelete={(id) => { setProductToDelete(id); setIsDeleteModalOpen(true); }}
          />
          {/* Grid Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex gap-2">
                <Button variant="outline" disabled={currentPage === 1} onClick={() => updateFilters({ page: (currentPage - 1).toString() })}>Previous</Button>
                <div className="flex items-center px-4 font-bold text-sm bg-background border border-border rounded-lg">
                  {currentPage} of {totalPages}
                </div>
                <Button variant="outline" disabled={currentPage === totalPages} onClick={() => updateFilters({ page: (currentPage + 1).toString() })}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        title={productToDelete ? "Archive Product?" : "Bulk Archive Products?"}
        message={productToDelete ? "Are you sure you want to archive this product?" : `Are you sure you want to archive ${selectedIds.length} products?`}
        confirmLabel="Archive"
        isDestructive={true}
        onConfirm={handleDelete}
        onCancel={() => { setIsDeleteModalOpen(false); setProductToDelete(null); }}
      />
    </div>
  );
}
