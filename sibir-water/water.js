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
    function go(target) {
      if (!Number.isInteger(target) || target < 0 || target >= count || target === index) return;
      index = target;
      render(index);
    }
    return { next: function () { move(1); }, prev: function () { move(-1); }, go: go };
  }

  function init(root) {
    root.querySelectorAll('[data-bk-water-gallery]').forEach(function (element) {
      if (element.dataset.bkWaterReady) return;
      var slides = Array.from(element.querySelectorAll('[data-bk-water-slide]'));
      var prev = element.querySelector('[data-bk-water-prev]');
      var next = element.querySelector('[data-bk-water-next]');
      var pagination = element.querySelector('[data-bk-water-dots]');
      var dots = Array.from(element.querySelectorAll('[data-bk-water-go]'));
      var status = element.querySelector('[data-bk-water-status]');
      if (!slides.length || !prev || !next) return;
      element.dataset.bkWaterReady = 'true';
      var initial = true;
      var gallery = createGallery(slides.length, function (index) {
        slides.forEach(function (slide, i) { slide.hidden = i !== index; });
        dots.forEach(function (dot) { dot.setAttribute('aria-pressed', String(Number(dot.dataset.bkWaterGo) === index)); });
        if (status && !initial) status.textContent = 'Фото ' + (index + 1) + ' из ' + slides.length;
        initial = false;
      });
      if (slides.length < 2) return;
      prev.hidden = false;
      next.hidden = false;
      if (pagination) pagination.hidden = false;
      dots.forEach(function (dot) {
        dot.addEventListener('click', function () { gallery.go(Number(dot.dataset.bkWaterGo)); });
      });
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
