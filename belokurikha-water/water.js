(function () {
  'use strict';

  function createGallery(count, render) {
    var index = 0;
    if (count > 0) render(index);
    function move(step) {
      if (count < 2) return;
      index = (index + step + count) % count;
      render(index);
    }
    return { next: function () { move(1); }, prev: function () { move(-1); } };
  }

  function init(root) {
    root.querySelectorAll('[data-bk-water-gallery]').forEach(function (element) {
      if (element.dataset.bkWaterReady) return;
      var slides = Array.from(element.querySelectorAll('[data-bk-water-slide]'));
      var prev = element.querySelector('[data-bk-water-prev]');
      var next = element.querySelector('[data-bk-water-next]');
      var counter = element.querySelector('[data-bk-water-counter]');
      var status = element.querySelector('[data-bk-water-status]');
      if (!slides.length || !prev || !next) return;
      element.dataset.bkWaterReady = 'true';
      var initial = true;
      var gallery = createGallery(slides.length, function (index) {
        slides.forEach(function (slide, i) { slide.hidden = i !== index; });
        if (counter) counter.textContent = (index + 1) + ' / ' + slides.length;
        if (status && !initial) status.textContent = 'Фото ' + (index + 1) + ' из ' + slides.length;
        initial = false;
      });
      if (slides.length < 2) return;
      prev.hidden = false;
      next.hidden = false;
      if (counter) counter.hidden = false;
      prev.addEventListener('click', gallery.prev);
      next.addEventListener('click', gallery.next);
      element.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') { event.preventDefault(); gallery.prev(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); gallery.next(); }
      });
      var start = null;
      element.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'touch' || event.target.closest('button')) return;
        start = { x: event.clientX, y: event.clientY };
      });
      element.addEventListener('pointerup', function (event) {
        if (!start) return;
        var dx = event.clientX - start.x, dy = event.clientY - start.y;
        start = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) gallery.next(); else gallery.prev();
        }
      });
      element.addEventListener('pointercancel', function () { start = null; });
      element.addEventListener('pointerleave', function () { start = null; });
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createGallery: createGallery, init: init };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(document); });
    else init(document);
  }
}());
