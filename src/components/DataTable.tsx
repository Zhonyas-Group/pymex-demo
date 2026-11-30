/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, Edit2, Trash2, Eye } from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  sortValue?: (row: T) => string | number | null | undefined;
}

interface DataTableProps<T> {
  id?: string;
  columnas: ColumnDef<T>[];
  filas: T[];
  paginacionConfig?: { pageSize: number };
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  canDelete?: (row: T) => boolean;
  onView?: (row: T) => void;
  onRowClick?: (row: T) => void;
  getRowClickLabel?: (row: T) => string;
  editLabel?: string;
  deleteLabel?: string;
  viewLabel?: string;
  showActionLabels?: boolean;
  emptyMessage?: string;
  /**
   * Optional mobile card renderer. When provided, the table is hidden on
   * mobile (`< sm`) and rows are shown as a responsive grid of cards instead,
   * avoiding horizontal scroll. Desktop keeps the regular table untouched.
   */
  renderCard?: (row: T) => React.ReactNode;
  /** Grid classes for the mobile card layout (defaults to a 2-column grid). */
  cardGridClassName?: string;
  /**
   * Breakpoint at which the table replaces the card layout: 'sm' (cards below
   * 640px) or 'lg' (cards below 1024px, covering phones + tablets). Default 'lg'.
   */
  cardBreakpoint?: 'sm' | 'lg';
}

export default function DataTable<T extends { id: string | number }>({
  id,
  columnas,
  filas,
  paginacionConfig = { pageSize: 10 },
  onEdit,
  onDelete,
  canDelete,
  onView,
  onRowClick,
  getRowClickLabel,
  editLabel = 'Editar',
  deleteLabel = 'Eliminar',
  viewLabel = 'Ver detalles',
  showActionLabels = false,
  emptyMessage = 'No se encontraron registros.',
  renderCard,
  cardGridClassName,
  cardBreakpoint = 'lg'
}: DataTableProps<T>) {
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Sorting logic
  const handleSort = (key: string) => {
    if (sortField === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(key);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset page to first
  };

  const sortedRows = useMemo(() => {
    if (!sortField) return filas;

    const sorted = [...filas];
    const column = columnas.find(col => col.key === sortField);
    sorted.sort((a: any, b: any) => {
      let valA = column?.sortValue ? column.sortValue(a) : a[sortField];
      let valB = column?.sortValue ? column.sortValue(b) : b[sortField];

      // Handle nested or undefined keys
      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      // Number comparison
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      // Date comparison or string comparison (locale-aware)
      const strA = String(valA);
      const strB = String(valB);
      const cmp = strA.localeCompare(strB, 'es', { sensitivity: 'base' });
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [filas, sortField, sortDirection, columnas]);

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / paginacionConfig.pageSize));
  const paginatedRows = useMemo(() => {
    const startIdx = (currentPage - 1) * paginacionConfig.pageSize;
    return sortedRows.slice(startIdx, startIdx + paginacionConfig.pageSize);
  }, [sortedRows, currentPage, paginacionConfig.pageSize]);

  // Adjust page if bounds exceeded
  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const hasActions = onEdit || onDelete || onView;
  // Full literal class strings so Tailwind's JIT includes them.
  const tableVisibilityClass = cardBreakpoint === 'sm' ? 'hidden sm:block' : 'hidden lg:block';
  const cardVisibilityClass = cardBreakpoint === 'sm' ? 'sm:hidden' : 'lg:hidden';
  const isInteractiveTarget = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('button, a, input, select, textarea, [role="button"]'));

  return (
    <div id={id || 'custom-data-table'} className="w-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className={renderCard ? `${tableVisibilityClass} overflow-x-auto` : 'overflow-x-auto'}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-txt-secondary uppercase tracking-wider">
              {columnas.map(col => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={sortField === col.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                  className="px-4 py-4 whitespace-nowrap sm:px-6"
                >
                  {col.sortable !== false ? (
                  <button type="button" onClick={() => handleSort(col.key)} className="flex items-center gap-1.5 rounded text-left hover:text-txt-primary">
                    {col.label}
                      <span className="text-gray-400" aria-hidden="true">
                        {sortField === col.key ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 hover:text-gray-600" />
                        )}
                      </span>
                  </button>
                  ) : <span>{col.label}</span>}
                </th>
              ))}
              {hasActions && <th scope="col" className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">Acciones</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columnas.length + (hasActions ? 1 : 0)}
                  className="px-4 sm:px-6 py-10 text-center text-txt-secondary text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick ? (getRowClickLabel?.(row) || viewLabel) : undefined}
                  onClick={(event) => {
                    if (onRowClick && !isInteractiveTarget(event.target)) onRowClick(row);
                  }}
                  onKeyDown={(event) => {
                    if (!onRowClick || isInteractiveTarget(event.target)) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }}
                  className={`hover:bg-gray-50/50 transition-colors ${onRowClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40' : ''}`}
                >
                  {columnas.map(col => (
                    <td key={col.key} className="px-4 sm:px-6 py-4 text-txt-primary font-medium whitespace-nowrap">
                      {col.render ? col.render(row) : (row as any)[col.key]}
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex justify-end items-center gap-2">
                        {onView && (
                          <button
                            type="button"
                            onClick={() => onView(row)}
                            className="inline-flex items-center p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title={viewLabel}
                            aria-label={viewLabel}
                          >
                            <Eye className="w-4 h-4" />
                            {showActionLabels && <span className="ml-1 text-xs font-semibold">{viewLabel}</span>}
                          </button>
                        )}
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(row)}
                            className="inline-flex items-center p-1.5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title={editLabel}
                            aria-label={editLabel}
                          >
                            <Edit2 className="w-4 h-4" />
                            {showActionLabels && <span className="ml-1 text-xs font-semibold">{editLabel}</span>}
                          </button>
                        )}
                        {onDelete && (canDelete?.(row) ?? true) && (
                          <button
                            type="button"
                            onClick={() => onDelete(row)}
                            className="inline-flex items-center p-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                            title={deleteLabel}
                            aria-label={deleteLabel}
                          >
                            <Trash2 className="w-4 h-4" />
                            {showActionLabels && <span className="ml-1 text-xs font-semibold">{deleteLabel}</span>}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile/tablet card layout (only when a card renderer is provided) */}
      {renderCard && (
        <div className={cardVisibilityClass}>
          {paginatedRows.length === 0 ? (
            <div className="px-4 py-10 text-center text-txt-secondary text-sm">
              {emptyMessage}
            </div>
          ) : (
            <div className={cardGridClassName || 'grid grid-cols-2 gap-3 p-3 bg-gray-50/40'}>
              {paginatedRows.map((row, rowIndex) => (
                <div
                  key={row.id || rowIndex}
                  role={onRowClick ? 'button' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick ? (getRowClickLabel?.(row) || viewLabel) : undefined}
                  onClick={(event) => {
                    if (onRowClick && !isInteractiveTarget(event.target)) onRowClick(row);
                  }}
                  onKeyDown={(event) => {
                    if (!onRowClick || isInteractiveTarget(event.target)) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }}
                  className={`flex flex-col rounded-2xl border border-gray-100 bg-white p-3 shadow-sm ${onRowClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40' : ''}`}
                >
                  <div className="flex-1">{renderCard(row)}</div>
                  {hasActions && (
                    <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-gray-100 pt-2">
                      {onView && (
                        <button
                          type="button"
                          onClick={() => onView(row)}
                          className="inline-flex items-center p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title={viewLabel}
                          aria-label={viewLabel}
                        >
                          <Eye className="w-4 h-4" />
                          {showActionLabels && <span className="ml-1 text-xs font-semibold">{viewLabel}</span>}
                        </button>
                      )}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="inline-flex items-center p-1.5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title={editLabel}
                          aria-label={editLabel}
                        >
                          <Edit2 className="w-4 h-4" />
                          {showActionLabels && <span className="ml-1 text-xs font-semibold">{editLabel}</span>}
                        </button>
                      )}
                      {onDelete && (canDelete?.(row) ?? true) && (
                        <button
                          type="button"
                          onClick={() => onDelete(row)}
                          className="inline-flex items-center p-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          title={deleteLabel}
                          aria-label={deleteLabel}
                        >
                          <Trash2 className="w-4 h-4" />
                          {showActionLabels && <span className="ml-1 text-xs font-semibold">{deleteLabel}</span>}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pagination controls */}
      {filas.length > paginacionConfig.pageSize && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-4 py-4 sm:flex-row sm:px-6">
          <div className="text-xs text-txt-secondary font-medium">
            Mostrando <span className="font-semibold text-txt-primary">{Math.min(filas.length, (currentPage - 1) * paginacionConfig.pageSize + 1)}</span> a{' '}
            <span className="font-semibold text-txt-primary">{Math.min(filas.length, currentPage * paginacionConfig.pageSize)}</span> de{' '}
            <span className="font-semibold text-txt-primary">{filas.length}</span> registros
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold px-3 py-1 bg-white border border-gray-200 rounded-lg shadow-sm">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
