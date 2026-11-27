// This mock-up is confined to the demo. Production uses its existing #main-modal.
(() => {
  const dialog = document.getElementById('ny-belok-booking-demo');
  if (!dialog || document.getElementById('main-modal')) return;
  document.querySelectorAll('.new-year-page .js-theme-modal').forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      dialog.showModal();
    });
  });
  dialog.querySelector('.ny-belok-demo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
