import React, { useState, useEffect, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { ActionsIndex } from '../types';
import { fetchServiceActions } from '../utils/api';

interface ActionsTableProps {
  serviceName: string | null;
  servicePath: string | null;
  onActionSelect: (actionName: string, actionPath: string) => void;
}

const ActionsTable: React.FC<ActionsTableProps> = ({ 
  serviceName, 
  servicePath, 
  onActionSelect 
}) => {
  const [actions, setActions] = useState<ActionsIndex>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    const loadActions = async () => {
      if (!servicePath) {
        setActions({});
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const actionsData = await fetchServiceActions(servicePath);
        setActions(actionsData);
        setCurrentPage(1);
        setSearchTerm('');
      } catch (err) {
        setError(`Failed to load actions for service: ${serviceName}`);
        console.error(err);
        setActions({});
      } finally {
        setLoading(false);
      }
    };

    loadActions();
  }, [servicePath, serviceName]);

  const filteredActions = useMemo(() => {
    const actionEntries = Object.entries(actions);
    if (!searchTerm) return actionEntries;
    
    return actionEntries.filter(([actionName]) => 
      actionName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [actions, searchTerm]);

  const paginatedActions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredActions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredActions, currentPage]);

  const totalPages = Math.ceil(filteredActions.length / ITEMS_PER_PAGE);

  const handleActionClick = (actionName: string, actionPath: string) => {
    onActionSelect(actionName, actionPath);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  if (!serviceName) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-8">
        <div className="text-center text-slate-400">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">No Service Selected</h3>
          <p>Please select an AWS service to view its actions.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-700 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-800 rounded-lg border border-red-700 p-6">
        <div className="text-center text-red-400">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <h2 className="text-xl font-semibold text-slate-100 mb-4">
          Actions for <span className="text-blue-400 font-mono">{serviceName}</span>
        </h2>
        
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search actions..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-600 rounded-md text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Action Name
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {paginatedActions.length > 0 ? (
              paginatedActions.map(([actionName, actionPath]) => (
                <tr key={actionName} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleActionClick(actionName, actionPath)}
                      className="text-left group"
                    >
                      <div className="font-mono text-sm text-blue-400 group-hover:text-blue-300 transition-colors">
                        {actionName}
                      </div>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleActionClick(actionName, actionPath)}
                      className="inline-flex items-center text-sm text-slate-400 hover:text-slate-300 transition-colors"
                    >
                      View Details
                      <ExternalLink className="ml-1 w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-6 py-8 text-center text-slate-400">
                  {searchTerm ? `No actions found matching "${searchTerm}"` : 'No actions available'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between">
          <div className="text-sm text-slate-400">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredActions.length)} of{' '}
            {filteredActions.length} actions
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex items-center px-3 py-1 text-sm border border-slate-600 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>
            
            <div className="flex items-center space-x-1">
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                const isCurrentPage = pageNum === currentPage;
                const showPage = 
                  pageNum === 1 || 
                  pageNum === totalPages || 
                  (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);

                if (!showPage && pageNum === 2 && currentPage > 4) {
                  return <span key={pageNum} className="text-slate-400">...</span>;
                }
                if (!showPage && pageNum === totalPages - 1 && currentPage < totalPages - 3) {
                  return <span key={pageNum} className="text-slate-400">...</span>;
                }
                if (!showPage) return null;

                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      isCurrentPage
                        ? 'bg-blue-500 text-white'
                        : 'border border-slate-600 hover:bg-slate-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex items-center px-3 py-1 text-sm border border-slate-600 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionsTable;