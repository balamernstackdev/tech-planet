import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Edit, Trash, Eye, EyeOff } from 'lucide-react';
import { brandService, type BrandFilters } from '../../../services/brandService';
import type { Brand } from '../../../types/brand';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

export function BrandList() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<string | null>(null);

  // Pagination & Filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  
  // Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

  const fetchBrands = async () => {
    setIsLoading(true);
    try {
      const filters: BrandFilters = { page: currentPage, limit: 10 };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;
      
      const response = await brandService.getAdminBrands(filters);
      setBrands(response.data);
      setTotalPages(response.meta.totalPages);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, [currentPage, search, statusFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === brands.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(brands.map(b => b.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkAction = async (action: 'ACTIVE' | 'INACTIVE' | 'DELETED') => {
    if (selectedIds.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      await brandService.bulkUpdateStatus(selectedIds, action);
      setSelectedIds([]);
      fetchBrands();
    } catch (err: any) {
      alert(err.message || 'Bulk action failed');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!brandToDelete) return;
    try {
      await brandService.deleteBrand(brandToDelete);
      fetchBrands();
    } catch (err: any) {
      alert(err.message || 'Failed to delete brand');
    } finally {
      setIsDeleteModalOpen(false);
      setBrandToDelete(null);
    }
  };

  const columns: ColumnDef<Brand>[] = [
    {
      header: <input type="checkbox" checked={selectedIds.length === brands.length && brands.length > 0} onChange={toggleSelectAll} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />,
      accessorKey: 'id',
      cell: (item) => <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />
    },
    {
      header: 'Brand Name',
      cell: (item) => (
        <div>
          <p className="font-bold text-foreground flex items-center gap-2">
            {item.name}
            {item.isFeatured && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-accent text-accent-foreground">Featured</span>}
          </p>
        </div>
      )
    },
    {
      header: 'Slug',
      accessorKey: 'slug'
    },
    {
      header: 'Status',
      cell: (item) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          item.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/brands/edit/${item.id}`) },
          { label: 'Delete', icon: Trash, destructive: true, onClick: () => {
            setBrandToDelete(item.id);
            setIsDeleteModalOpen(true);
          }}
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Brands</h1>
        <Link to="/admin/brands/create">
          <Button variant="primary" className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Brand
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-muted-foreground">Total Brands</p>
          <p className="text-3xl font-black mt-2">{brands.length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-success">Active</p>
          <p className="text-3xl font-black mt-2">{brands.filter(b => b.status === 'ACTIVE').length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-warning">Inactive</p>
          <p className="text-3xl font-black mt-2">{brands.filter(b => b.status === 'INACTIVE').length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-muted-foreground">Total Products</p>
          <p className="text-3xl font-black mt-2">{brands.reduce((acc, curr) => acc + (curr._count?.products || 0), 0)}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1">
          <AdminSearch onSearch={(val) => { setSearch(val); setCurrentPage(1); }} placeholder="Search brands..." />
        </div>
        <select 
          className="bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 border-l border-border pl-4">
            <span className="text-sm font-medium">{selectedIds.length} selected:</span>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('ACTIVE')} disabled={isBulkActionLoading}><Eye className="w-4 h-4 mr-1" /> Activate</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('INACTIVE')} disabled={isBulkActionLoading}><EyeOff className="w-4 h-4 mr-1" /> Deactivate</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('DELETED')} disabled={isBulkActionLoading} className="text-danger border-danger hover:bg-danger/10"><Trash className="w-4 h-4 mr-1" /> Delete</Button>
          </div>
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block">
        <AdminTable data={brands} columns={columns} isLoading={isLoading} />
      </div>

      {/* Mobile View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse h-32 bg-secondary/20 rounded-xl"></div>
          ))
        ) : brands.length === 0 ? (
          <div className="text-center py-12 bg-background rounded-xl border border-border">
            <p className="text-muted-foreground font-medium">No brands found</p>
          </div>
        ) : (
          brands.map(brand => (
            <div key={brand.id} className="bg-background p-4 rounded-xl border border-border shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked={selectedIds.includes(brand.id)} onChange={() => toggleSelect(brand.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border mt-1" />
                  <div>
                    <h3 className="font-bold text-foreground leading-tight flex items-center gap-2">
                      {brand.name}
                      {brand.isFeatured && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-accent text-accent-foreground">Featured</span>}
                    </h3>
                    <p className="text-xs text-muted-foreground font-mono mt-1">{brand.slug}</p>
                  </div>
                </div>
                <ActionMenu items={[
                  { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/brands/edit/${brand.id}`) },
                  { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setBrandToDelete(brand.id); setIsDeleteModalOpen(true); } }
                ]} />
              </div>
              <div className="flex items-center justify-between mt-2 pt-3 border-t border-border/50">
                <span className={`px-2 py-1 rounded text-[10px] font-bold ${brand.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                  {brand.status}
                </span>
                <span className="text-xs font-medium text-muted-foreground">{brand._count?.products || 0} products</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
          <div className="flex items-center px-4 font-medium text-sm">Page {currentPage} of {totalPages}</div>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</Button>
        </div>
      )}

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        title="Delete Brand"
        message="Are you sure you want to delete this brand? This action cannot be undone."
        confirmLabel="Delete"
        isDestructive={true}
        onConfirm={() => handleDelete()}
        onCancel={() => { setIsDeleteModalOpen(false); setBrandToDelete(null); }}
      />
    </div>
  );
}
