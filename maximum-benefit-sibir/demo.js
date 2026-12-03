// Demo only: production uses the existing portal form through data-fancybox.
(() => {
  const dialog = document.querySelector('#mb-demo-contact');
  if (!dialog) return;
  document.querySelectorAll('.maximum-benefit-page [data-mb-booking]').forEach(button => {
    button.addEventListener('click', event => {event.preventDefault();event.stopPropagation();dialog.showModal();});
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
})();
