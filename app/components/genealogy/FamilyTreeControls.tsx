'use client';

interface FamilyTreeControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleDates: () => void;
  onLayoutChange: (layout: 'vertical' | 'horizontal' | 'radial') => void;
  currentLayout: 'vertical' | 'horizontal' | 'radial';
  showDates: boolean;
}

export function FamilyTreeControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleDates,
  onLayoutChange,
  currentLayout,
  showDates,
}: FamilyTreeControlsProps) {
  return (
    <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-2 flex flex-col gap-1">
        <button
          onClick={onZoomIn}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="Zoom In"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </button>
        
        <button
          onClick={onZoomOut}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="Zoom Out"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
        
        <button
          onClick={onResetView}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="Reset View"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showDates}
            onChange={onToggleDates}
            className="rounded"
          />
          <span>Show Dates</span>
        </label>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-2">
        <div className="text-xs font-semibold mb-1 text-gray-600 dark:text-gray-400">Layout</div>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => onLayoutChange('vertical')}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              currentLayout === 'vertical'
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Vertical
          </button>
          <button
            onClick={() => onLayoutChange('horizontal')}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              currentLayout === 'horizontal'
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Horizontal
          </button>
          <button
            onClick={() => onLayoutChange('radial')}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              currentLayout === 'radial'
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Radial
          </button>
        </div>
      </div>
    </div>
  );
}