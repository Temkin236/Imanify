// Runs before the first paint, so a saved light theme never flashes dark.
(function () {
  try {
    var saved = localStorage.getItem('imanify:theme');
    var old = localStorage.getItem('imanify-theme'); // Key used before version 2.
    if (!saved && old) {
      saved = JSON.stringify(old === 'light' ? 'light' : 'dark');
      localStorage.setItem('imanify:theme', saved);
      localStorage.removeItem('imanify-theme');
    }
    var theme = saved === '"light"' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', theme === 'light' ? '#EEF5F6' : '#071B24');
  } catch (error) {
    // Storage is blocked. The dark default in the page already applies.
  }
})();
