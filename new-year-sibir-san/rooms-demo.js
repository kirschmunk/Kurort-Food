// Preview only. Do not install this file: production already has Fancybox and #popup-5.
(() => {
  const dialog=document.getElementById('ny-sibir-booking-demo');
  if(!dialog || document.getElementById('popup-5')) return;
  document.querySelectorAll('.new-year-page [data-src="#popup-5"]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();dialog.showModal();}));
  dialog.querySelector('.ny-sibir-demo-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
})();
