(function (global) {
  'use strict';
  function createCarousel(length, render) {
    let index = 0;
    const go = value => {
      if (!length || !Number.isFinite(value)) return;
      index = ((Math.trunc(value) % length) + length) % length;
      render(index);
    };
    go(0);
    return {get index() {return index;}, go, next: () => go(index + 1), prev: () => go(index - 1)};
  }
  function init(root) {
    root.querySelectorAll('[data-mb-carousel]').forEach(carousel => {
      if (carousel.dataset.mbReady) return;
      const slides = [...carousel.querySelectorAll('[data-mb-slide]')];
      if (!slides.length) return;
      carousel.dataset.mbReady = 'true';
      const dots = [...carousel.querySelectorAll('[data-mb-go]')];
      const status = carousel.querySelector('[data-mb-status]');
      const controller = createCarousel(slides.length, index => {
        slides.forEach((slide, i) => {
          slide.hidden = i !== index;
          slide.setAttribute('aria-hidden', String(i !== index));
          if (i !== index) slide.setAttribute('inert', '');
          else slide.removeAttribute('inert');
        });
        dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
        if (status) status.textContent = `Слайд ${index + 1} из ${slides.length}`;
      });
      carousel.querySelector('[data-mb-prev]')?.addEventListener('click', controller.prev);
      carousel.querySelector('[data-mb-next]')?.addEventListener('click', controller.next);
      dots.forEach(dot => dot.addEventListener('click', () => controller.go(Number(dot.dataset.mbGo))));
      carousel.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        event.key === 'ArrowLeft' ? controller.prev() : controller.next();
      });
      const surface = carousel.querySelector('[data-mb-swipe]');
      let pointer = null;
      surface?.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' || !event.isPrimary) return;
        pointer = {id:event.pointerId, x:event.clientX, y:event.clientY};
      });
      surface?.addEventListener('pointerup', event => {
        if (!pointer || pointer.id !== event.pointerId) return;
        const dx = event.clientX - pointer.x;
        const dy = event.clientY - pointer.y;
        pointer = null;
        if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
        dx < 0 ? controller.next() : controller.prev();
      });
      surface?.addEventListener('pointercancel', () => {pointer = null;});
      surface?.querySelectorAll('img').forEach(image => {image.draggable = false;});
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {createCarousel, init};
  if (global.document) {
    const ready = () => global.document.querySelectorAll('.maximum-benefit-page').forEach(init);
    if (global.document.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', ready, {once:true});
    else ready();
  }
})(typeof window !== 'undefined' ? window : globalThis);
