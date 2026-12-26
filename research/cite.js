'use strict';
(() => {
  const button = document.querySelector('.citebar button');
  const ref = document.getElementById('reftext');
  const live = document.querySelector('.feedback');
  if (!button || !ref || !live) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ref.textContent.trim());
      live.textContent = button.dataset.done;
    } catch (_) {
      const r = document.createRange();
      r.selectNodeContents(ref);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      live.textContent = button.dataset.manual;
    }
  });
})();
