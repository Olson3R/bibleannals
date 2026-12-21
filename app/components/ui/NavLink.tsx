'use client';

import Link from 'next/link';
import { useUrlParams } from '../../contexts/UrlParamsContext';

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  additionalParams?: Record<string, string>;
  preserveFilter?: boolean;
}

/**
 * Navigation Link component that preserves date filter query parameters
 */
export function NavLink({ 
  href, 
  children, 
  className, 
  additionalParams,
  preserveFilter = true 
}: NavLinkProps) {
  const searchParams = useUrlParams();
  
  // Build URL with preserved filter parameters
  const url = preserveFilter ? (() => {
    // Simple approach: append current query params to href
    const currentParams = new URLSearchParams();
    
    // Add current date filter params
    const minYear = searchParams.get('minYear');
    const maxYear = searchParams.get('maxYear');
    const minEra = searchParams.get('minEra');
    const maxEra = searchParams.get('maxEra');
    
    if (minYear) currentParams.set('minYear', minYear);
    if (maxYear) currentParams.set('maxYear', maxYear);
    if (minEra) currentParams.set('minEra', minEra);
    if (maxEra) currentParams.set('maxEra', maxEra);
    
    // Add any additional parameters
    if (additionalParams) {
      Object.entries(additionalParams).forEach(([key, value]) => {
        currentParams.set(key, value);
      });
    }
    
    // Combine href with query string
    // The query has to come before any #hash, or the browser reads it as part of the hash
    const [path, hash] = href.split('#');
    const separator = path.includes('?') ? '&' : '?';
    const queryString = currentParams.toString();
    const finalUrl = queryString ? `${path}${separator}${queryString}${hash ? `#${hash}` : ''}` : href;
    return finalUrl;
  })() : href;

  return (
    <Link href={url} className={className}>
      {children}
    </Link>
  );
}