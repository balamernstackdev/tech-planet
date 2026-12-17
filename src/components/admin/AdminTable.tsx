import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown } from 'lucide-react';

export interface ColumnDef<T> {
  header: React.ReactNode;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
}

interface AdminTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  // Pagination
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  // Selection
  selectedIds?: string[];
  onSelectAll?: (checked: boolean) => void;
  onSelectRow?: (id: string, checked: boolean) => void;
  idKey?: keyof T; // e.g. 'id'
}

export function AdminTable<T>({
  data,
  columns,
  isLoading,
  emptyMessage = 'No records found.',
  onRowClick,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  selectedIds,
  onSelectAll,
  onSelectRow,
  idKey = 'id' as keyof T
}: AdminTableProps<T>) {

  const hasSelection = !!onSelectAll && !!onSelectRow;
  const isAllSelected = data.length > 0 && selectedIds?.length === data.length;

  return (
    <div className="bg-background rounded-xl border border-border overflow-hidden shadow-sm flex flex-col w-full">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-secondary/10 border-b border-border text-muted-foreground uppercase text-xs font-bold tracking-wider">
            <tr>
              {hasSelection && (
                <th className="hidden md:table-cell px-4 py-3 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="rounded border-border text-accent focus:ring-accent"
                    checked={isAllSelected}
                    onChange={(e) => onSelectAll(e.target.checked)}
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th key={idx} className="hidden md:table-cell px-4 py-3">
                  <div className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && <ArrowUpDown className="h-3 w-3 cursor-pointer hover:text-foreground" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              [...Array(5)].map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {hasSelection && <td className="px-4 py-4"><div className="h-4 w-4 bg-secondary rounded"></div></td>}
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-4">
                      <div className="h-4 bg-secondary rounded w-3/4"></div>
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (hasSelection ? 1 : 0)} className="px-6 py-12 text-center">
                  <p className="text-muted-foreground text-base">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              data.map((item, rIdx) => {
                const itemId = String(item[idKey]);
                const isSelected = selectedIds?.includes(itemId);

                return (
                  <tr 
                    key={rIdx} 
                    className={`block md:table-row border-b border-border md:border-none mb-4 md:mb-0 hover:bg-secondary/5 transition-colors ${onRowClick ? 'cursor-pointer' : ''} ${isSelected ? 'bg-accent/5' : ''}`}
                    onClick={() => onRowClick?.(item)}
                  >
                    {hasSelection && (
                      <td className="block md:table-cell px-4 py-3 md:w-12 text-left md:text-center" onClick={e => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          className="rounded border-border text-accent focus:ring-accent"
                          checked={isSelected}
                          onChange={(e) => onSelectRow(itemId, e.target.checked)}
                        />
                      </td>
                    )}
                    {columns.map((col, cIdx) => (
                      <td key={cIdx} data-label={col.header} className="block md:table-cell px-4 py-2 md:py-3 before:content-[attr(data-label)] before:block before:md:hidden before:text-xs before:uppercase before:text-muted-foreground before:font-bold before:mb-1">
                        <div className="flex items-center">
                           {col.cell ? col.cell(item) : (col.accessorKey ? String(item[col.accessorKey] || '') : '')}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!isLoading && data.length > 0 && onPageChange && (
        <div className="px-4 py-3 border-t border-border flex items-center justify-between bg-secondary/5">
          <div className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{currentPage}</span> of <span className="font-medium text-foreground">{totalPages}</span>
          </div>
          <div className="flex gap-1">
            <button 
              disabled={currentPage <= 1}
              onClick={() => onPageChange(1)}
              className="p-1 rounded hover:bg-secondary/20 disabled:opacity-50 text-muted-foreground hover:text-foreground"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button 
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="p-1 rounded hover:bg-secondary/20 disabled:opacity-50 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button 
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="p-1 rounded hover:bg-secondary/20 disabled:opacity-50 text-muted-foreground hover:text-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button 
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(totalPages)}
              className="p-1 rounded hover:bg-secondary/20 disabled:opacity-50 text-muted-foreground hover:text-foreground"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
