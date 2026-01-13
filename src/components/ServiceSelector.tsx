import React, { useState, useEffect, useMemo } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import type { ServicesIndex } from '../types';
import { fetchServices } from '../utils/api';

interface ServiceSelectorProps {
  onServiceSelect: (serviceName: string, servicePath: string) => void;
  selectedService: string | null;
}

const ServiceSelector: React.FC<ServiceSelectorProps> = ({ 
  onServiceSelect, 
  selectedService 
}) => {
  const [services, setServices] = useState<ServicesIndex>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);
        const servicesData = await fetchServices();
        setServices(servicesData);
        setError(null);
      } catch (err) {
        setError('Failed to load AWS services');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  const filteredServices = useMemo(() => {
    const serviceEntries = Object.entries(services);
    if (!searchTerm) return serviceEntries;
    
    return serviceEntries.filter(([serviceName]) => 
      serviceName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [services, searchTerm]);

  const handleServiceSelect = (serviceName: string, servicePath: string) => {
    onServiceSelect(serviceName, servicePath);
    setIsOpen(false);
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className="relative">
        <div className="w-full p-4 bg-slate-800 rounded-lg border border-slate-700">
          <div className="animate-pulse flex items-center space-x-2">
            <div className="h-4 bg-slate-600 rounded w-32"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative">
        <div className="w-full p-4 bg-red-900/20 border border-red-700 rounded-lg">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md">
      <label className="block text-sm font-medium text-slate-300 mb-2">
        AWS Service
      </label>
      
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
        >
          <span className="text-slate-100 truncate">
            {selectedService ? selectedService : 'Select AWS Service...'}
          </span>
          <ChevronDown 
            className={`w-4 h-4 text-slate-400 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`} 
          />
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-96 overflow-hidden">
            <div className="p-3 border-b border-slate-700">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-600 rounded-md text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  autoFocus
                />
              </div>
            </div>
            
            <div className="max-h-64 overflow-y-auto">
              {filteredServices.length > 0 ? (
                filteredServices.map(([serviceName, servicePath]) => (
                  <button
                    key={serviceName}
                    onClick={() => handleServiceSelect(serviceName, servicePath)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-100 border-b border-slate-700 last:border-b-0 focus:bg-slate-700 focus:outline-none transition-colors"
                  >
                    <div className="font-mono text-sm text-blue-400">{serviceName}</div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-slate-400 text-center">
                  No services found matching "{searchTerm}"
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {isOpen && (
        <div 
          className="fixed inset-0 z-5" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default ServiceSelector;