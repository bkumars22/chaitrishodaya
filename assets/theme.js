/* Chaitrishodaya theme switcher: DISABLED.
   The site always shows its default (current) colours.
   Kept as a tiny file so pages that still load it work normally. */
(function () {
  window.CSMap = function (c) { return c; };       // colours pass through unchanged
  window.CSMapNum = function (n) { return n; };
  try { localStorage.removeItem('cs-theme'); } catch (e) {}   // forget any theme a visitor picked earlier
  document.documentElement.classList.remove('cs-theming');
})();
