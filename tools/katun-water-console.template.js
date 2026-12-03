/* Temporary visual preview only. Paste the complete generated file into the
   browser Console on katun-san.ru. No site data is read, sent or saved.
   Images/fonts load from the published demo. Reload the page to undo. */
(() => {
const previewDocument = __PREVIEW_DOCUMENT__;
  const id = 'katun-water-temporary-preview';
  const previous = document.getElementById(id);
  if (previous && typeof previous.removePreview === 'function') previous.removePreview();
  else if (previous) { console.warn('Preview ID is already in use; nothing changed.'); return; }
  const host = document.createElement('div');
  host.id = id;
  host.style.cssText = 'all:initial;display:block;box-sizing:border-box;width:calc(100% - 24px);max-width:1400px;margin:32px auto;background:#fff;';
  const shadow = host.attachShadow({ mode: 'open' });
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;font:14px/1.5 Arial,sans-serif;color:#333;background:#fff;';
  const label = document.createElement('span');
  label.textContent = 'Временный просмотр блока Катуни — изменения видны только вам';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Убрать просмотр';
  close.style.cssText = 'flex-shrink:0;border:1px solid #009e6a;border-radius:8px;background:#fff;color:#007a52;padding:8px 12px;font:14px Arial,sans-serif;cursor:pointer;';
  bar.append(label, close);
  const frame = document.createElement('iframe');
  frame.title = 'Временный просмотр блока термальной воды Катуни';
  frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
  frame.referrerPolicy = 'no-referrer';
  frame.style.cssText = 'display:block;width:100%;height:900px;border:0;background:#fff;';
  frame.srcdoc = previewDocument;
  function resize(event) {
    if (event.source !== frame.contentWindow || !event.data || event.data.type !== 'katun-water-preview-height') return;
    const height = event.data.height;
    if (typeof height === 'number' && Number.isFinite(height) && height > 0 && height < 20000) frame.style.height = Math.ceil(height) + 'px';
  }
  host.removePreview = () => { window.removeEventListener('message', resize); host.remove(); };
  close.addEventListener('click', host.removePreview);
  window.addEventListener('message', resize);
  shadow.append(bar, frame);
  const footer = document.querySelector('#footer, footer');
  if (footer) footer.before(host);
  else document.body.append(host);
  host.scrollIntoView({ block: 'start', behavior: 'instant' });
  console.info('Блок Катуни добавлен только в эту вкладку. Удаление: «Убрать просмотр» или обновление страницы.');
})();
