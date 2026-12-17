import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Edit, Trash, EyeOff, Eye, LayoutGrid, List as ListIcon, Image as ImageIcon, GitBranch, Wand2 } from 'lucide-react';
import { categoryService, type CategoryFilters } from '../../../services/categoryService';
import type { Category } from '../../../types/category';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

export function CategoryList() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'tree'>('list');

  // Pagination & Filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  
  // Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const filters: CategoryFilters = { page: currentPage, limit: 10 };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;
      
      const response = await categoryService.getAdminCategories(filters);
      setCategories(response.data);
      setTotalPages(response.meta.totalPages);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [currentPage, search, statusFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === categories.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(categories.map(c => c.id));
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
      await categoryService.bulkUpdateStatus(selectedIds, action);
      setSelectedIds([]);
      fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Bulk action failed');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await categoryService.deleteCategory(categoryToDelete);
      fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to delete category');
    } finally {
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  const columns: ColumnDef<Category>[] = [
    {
      header: <input type="checkbox" checked={selectedIds.length === categories.length && categories.length > 0} onChange={toggleSelectAll} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />,
      accessorKey: 'id',
      cell: (item) => <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />
    },
    {
      header: 'Category Name',
      cell: (item) => (
        <div>
          <p className="font-bold text-foreground">{item.name}</p>
          {item.parentId && <p className="text-xs text-muted-foreground">Subcategory</p>}
        </div>
      )
    },
    {
      header: 'Slug',
      accessorKey: 'slug'
    },
    {
      header: 'Products',
      cell: (item) => <span>{item.productCount} items</span>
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
          { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/categories/edit/${item.id}`) },
          { label: 'Delete', icon: Trash, destructive: true, onClick: () => {
            setCategoryToDelete(item.id);
            setIsDeleteModalOpen(true);
          }}
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Categories</h1>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex items-center gap-2"
            onClick={async () => {
              if (window.confirm('Are you sure you want to trigger bulk generation for missing category images?')) {
                // In a real app this would call an API
                alert('Generation started in background.');
              }
            }}
          >
            <Wand2 className="h-4 w-4" /> Generate Missing Images
          </Button>
          <Link to="/admin/categories/create">
            <Button variant="primary" className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add Category
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-muted-foreground">Total Categories</p>
          <p className="text-3xl font-black mt-2">{categories.length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-success">Active</p>
          <p className="text-3xl font-black mt-2">{categories.filter(c => c.status === 'ACTIVE').length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-warning">Inactive</p>
          <p className="text-3xl font-black mt-2">{categories.filter(c => c.status === 'INACTIVE').length}</p>
        </div>
        <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-muted-foreground">Uncategorized Products</p>
          <p className="text-3xl font-black mt-2">-</p> 
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1">
          <AdminSearch onSearch={(val) => { setSearch(val); setCurrentPage(1); }} placeholder="Search categories..." />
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
        <div className="flex bg-background border border-border rounded-lg overflow-hidden">
          <button 
            className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-secondary/20 text-foreground' : 'text-muted-foreground hover:bg-secondary/10'}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <ListIcon className="w-5 h-5" />
          </button>
          <button 
            className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-secondary/20 text-foreground' : 'text-muted-foreground hover:bg-secondary/10'}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button 
            className={`p-2 transition-colors ${viewMode === 'tree' ? 'bg-secondary/20 text-foreground' : 'text-muted-foreground hover:bg-secondary/10'}`}
            onClick={() => setViewMode('tree')}
            title="Tree View"
          >
            <GitBranch className="w-5 h-5" />
          </button>
        </div>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 border-l border-border pl-4">
            <span className="text-sm font-medium">{selectedIds.length} selected:</span>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('ACTIVE')} disabled={isBulkActionLoading}><Eye className="w-4 h-4 mr-1" /> Activate</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('INACTIVE')} disabled={isBulkActionLoading}><EyeOff className="w-4 h-4 mr-1" /> Deactivate</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('DELETED')} disabled={isBulkActionLoading} className="text-danger border-danger hover:bg-danger/10"><Trash className="w-4 h-4 mr-1" /> Delete</Button>
          </div>
        )}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse aspect-square bg-secondary/20 rounded-xl"></div>
            ))
          ) : categories.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-background rounded-xl border border-border">
              <p className="text-muted-foreground font-medium">No categories found</p>
            </div>
          ) : (
            categories.map(cat => (
              <div key={cat.id} className="bg-background rounded-xl border border-border shadow-sm overflow-hidden flex flex-col group relative">
                <div className="absolute top-2 left-2 z-10">
                  <input type="checkbox" checked={selectedIds.includes(cat.id)} onChange={() => toggleSelect(cat.id)} className="w-5 h-5 rounded text-accent focus:ring-accent border-border shadow-sm" />
                </div>
                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-background/90 backdrop-blur-sm rounded-lg p-1 shadow-sm">
                  <ActionMenu items={[
                    { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/categories/edit/${cat.id}`) },
                    { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setCategoryToDelete(cat.id); setIsDeleteModalOpen(true); } }
                  ]} />
                </div>
                <div className="aspect-video bg-secondary/10 relative overflow-hidden flex items-center justify-center">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center">
                      <ImageIcon className="w-8 h-8 opacity-50 mb-2" />
                      <span className="text-xs font-medium">No Image</span>
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <h3 className="font-bold text-foreground truncate" title={cat.name}>{cat.name}</h3>
                  <div className="flex items-center justify-between mt-auto">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${cat.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                      {cat.status}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">{cat.productCount} products</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : viewMode === 'tree' ? (
        <div className="bg-background rounded-xl border border-border p-6 shadow-sm overflow-x-auto">
          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-10 bg-secondary/20 rounded-xl w-full"></div>
              <div className="h-10 bg-secondary/20 rounded-xl w-5/6 ml-8"></div>
              <div className="h-10 bg-secondary/20 rounded-xl w-4/6 ml-16"></div>
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground font-medium">No categories found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(() => {
                const buildTree = (parentId: string | null) => {
                  return categories
                    .filter(c => (parentId ? c.parentId === parentId : !c.parentId))
                    .map(cat => (
                      <div key={cat.id} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg border border-border/50 hover:border-accent/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <input type="checkbox" checked={selectedIds.includes(cat.id)} onChange={() => toggleSelect(cat.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />
                            {cat.image && <img src={cat.image} className="w-8 h-8 rounded object-cover border border-border" alt="" />}
                            <div>
                              <h3 className="font-bold text-foreground">{cat.name}</h3>
                              <p className="text-xs text-muted-foreground">{cat.slug}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold ${cat.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                              {cat.status}
                            </span>
                            <span className="text-xs font-medium text-muted-foreground w-20 text-right">{cat.productCount} items</span>
                            <ActionMenu items={[
                              { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/categories/edit/${cat.id}`) },
                              { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setCategoryToDelete(cat.id); setIsDeleteModalOpen(true); } }
                            ]} />
                          </div>
                        </div>
                        <div className="ml-8 border-l-2 border-border/50 pl-4 space-y-2">
                          {buildTree(cat.id)}
                        </div>
                      </div>
                    ));
                };
                return buildTree(null);
              })()}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Desktop View */}
          <div className="hidden md:block">
            <AdminTable data={categories} columns={columns} isLoading={isLoading} />
          </div>

      {/* Mobile View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse h-32 bg-secondary/20 rounded-xl"></div>
          ))
        ) : categories.length === 0 ? (
          <div className="text-center py-12 bg-background rounded-xl border border-border">
            <p className="text-muted-foreground font-medium">No categories found</p>
          </div>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="bg-background p-4 rounded-xl border border-border shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked={selectedIds.includes(cat.id)} onChange={() => toggleSelect(cat.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border mt-1" />
                  <div>
                    <h3 className="font-bold text-foreground leading-tight">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground font-mono mt-1">{cat.slug}</p>
                  </div>
                </div>
                <ActionMenu items={[
                  { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/categories/edit/${cat.id}`) },
                  { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setCategoryToDelete(cat.id); setIsDeleteModalOpen(true); } }
                ]} />
              </div>
              <div className="flex items-center justify-between mt-2 pt-3 border-t border-border/50">
                <span className={`px-2 py-1 rounded text-[10px] font-bold ${cat.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                  {cat.status}
                </span>
                <span className="text-xs font-medium text-muted-foreground">{cat.productCount} products</span>
              </div>
            </div>
          ))
        )}
      </div>
      </>
      )}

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
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        confirmLabel="Delete"
        isDestructive={true}
        onConfirm={() => handleDelete()}
        onCancel={() => { setIsDeleteModalOpen(false); setCategoryToDelete(null); }}
      />
    </div>
  );
}
