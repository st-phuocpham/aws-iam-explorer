import type { ServicesIndex, ActionsIndex } from '../types';

// Cache for API responses to avoid duplicate requests
const cache = new Map<string, any>();

// Fetch the services index with caching
export const fetchServices = async (): Promise<ServicesIndex> => {
  const cacheKey = 'services-master';
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const response = await fetch('/json/services-master.json');
  if (!response.ok) {
    throw new Error('Failed to fetch services');
  }
  
  const data = await response.json();
  cache.set(cacheKey, data);
  return data;
};

// Fetch actions for a specific service with caching
export const fetchServiceActions = async (servicePath: string): Promise<ActionsIndex> => {
  if (cache.has(servicePath)) {
    return cache.get(servicePath);
  }

  const response = await fetch(servicePath);
  if (!response.ok) {
    throw new Error(`Failed to fetch actions for service: ${servicePath}`);
  }
  
  const data = await response.json();
  cache.set(servicePath, data);
  return data;
};

// Fetch detail for a specific action with caching
export const fetchActionDetail = async (actionPath: string): Promise<any> => {
  if (cache.has(actionPath)) {
    return cache.get(actionPath);
  }

  const response = await fetch(actionPath);
  if (!response.ok) {
    throw new Error(`Failed to fetch action detail: ${actionPath}`);
  }
  
  const data = await response.json();
  cache.set(actionPath, data);
  return data;
};

// Clear cache function for memory management
export const clearCache = () => {
  cache.clear();
};