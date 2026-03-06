// Utility to detect browser support for backdrop-filter
export const checkBackdropFilterSupport = () => {
  return CSS.supports('backdrop-filter', 'blur(10px)') || 
         CSS.supports('-webkit-backdrop-filter', 'blur(10px)');
};

// Apply fallback styles if needed
export const applyBackdropFallback = () => {
  if (!checkBackdropFilterSupport()) {
    document.documentElement.style.setProperty('--card-bg', 'rgba(32, 32, 48, 0.95)');
  } else {
    document.documentElement.style.setProperty('--card-bg', 'rgba(255, 255, 255, 0.08)');
  }
};