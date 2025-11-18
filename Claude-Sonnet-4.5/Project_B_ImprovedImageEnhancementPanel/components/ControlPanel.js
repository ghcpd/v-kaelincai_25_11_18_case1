export default function ControlPanel({ viewMode, onViewChange }) {
  const modes = [
    { id: 'A', label: 'Original (A)', description: 'View original image' },
    { id: 'B', label: 'Enhanced (B)', description: 'View enhanced image' },
    { id: 'A|B', label: 'Compare (A|B)', description: 'Side-by-side comparison' },
  ];

  const handleKeyDown = (e, mode) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onViewChange(mode);
    }
    
    // Arrow key navigation
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const currentIndex = modes.findIndex(m => m.id === viewMode);
      let newIndex;
      
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % modes.length;
      } else {
        newIndex = (currentIndex - 1 + modes.length) % modes.length;
      }
      
      onViewChange(modes[newIndex].id);
      
      // Focus the new button
      const buttons = document.querySelectorAll('[data-view-button]');
      buttons[newIndex]?.focus();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        View Mode
      </h2>

      <div 
        className="flex flex-wrap gap-3"
        role="group"
        aria-label="Image view mode selection"
      >
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onViewChange(mode.id)}
            onKeyDown={(e) => handleKeyDown(e, mode.id)}
            data-view-button
            data-view-mode={mode.id}
            className={`
              flex-1 min-w-[140px] py-3 px-4 rounded-lg font-medium
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
              ${viewMode === mode.id
                ? 'bg-primary-600 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
              }
            `}
            aria-label={mode.description}
            aria-pressed={viewMode === mode.id}
          >
            <div className="text-center">
              <div className="font-bold">{mode.label}</div>
              <div className="text-xs mt-1 opacity-90">
                {mode.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
