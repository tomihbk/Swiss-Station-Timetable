// Applies the saved (or system) theme before first paint to avoid a flash. Loaded synchronously from index.html.
try {
  var t = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.classList.add(t);
  document.documentElement.style.colorScheme = t;
} catch (e) {}
