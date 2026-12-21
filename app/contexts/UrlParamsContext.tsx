'use client';

import { createContext, Suspense, useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const UrlParamsContext = createContext<URLSearchParams>(new URLSearchParams());

function UrlParamsReader({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => onChange(new URLSearchParams(searchParams.toString())), [searchParams, onChange]);
  return null;
}

/**
 * Shares the URL's query parameters with the whole app.
 *
 * In a static export, any component calling useSearchParams makes Next.js drop everything up to
 * the nearest Suspense boundary from the built HTML, leaving search engines a "Loading..." page.
 * Only the empty reader above pays that price.
 */
export function UrlParamsProvider({ children }: { children: React.ReactNode }) {
  const [params, setParams] = useState(() => new URLSearchParams());
  return (
    <UrlParamsContext.Provider value={params}>
      <Suspense fallback={null}>
        <UrlParamsReader onChange={setParams} />
      </Suspense>
      {children}
    </UrlParamsContext.Provider>
  );
}

/** Query parameters of the current page. Empty in the built HTML, then filled in by the browser. */
export function useUrlParams(): URLSearchParams {
  return useContext(UrlParamsContext);
}
