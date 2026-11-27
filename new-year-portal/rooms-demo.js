// Full-page demo only; not shipped in the room-block integration archive.
(() => {
  const dialog = document.getElementById('ny-room-booking-demo');
  if (!dialog || document.getElementById('hidden_6')) return;
  document.querySelectorAll('#new-year-rooms .ny-room__book').forEach(button => {
    button.addEventListener('click', () => dialog.showModal());
  });
  dialog.querySelector('.ny-room-demo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
