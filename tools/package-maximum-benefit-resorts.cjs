const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const repo = path.resolve(__dirname, '..');
const portal = path.join(repo, 'maximum-benefit-portal');
const resorts = [
  {key:'belokurikha', name:'Белокуриха', site:'https://www.belokurikha-san.ru/', accent:'#3ab5e9', hover:'#269fd2', link:'#1688ba', focus:'#14658c', width:1200, phone:'88007075183', displayPhone:'8 800 707 51 83'},
  {key:'katun', name:'Катунь', site:'https://www.katun-san.ru/', accent:'#009e6a', hover:'#00895c', link:'#009e6a', focus:'#006747', width:1400, phone:'88007075186', displayPhone:'8 800 707 51 86'},
  {key:'sibir', name:'Сибирь', site:'https://sibir-san.ru/', accent:'#f55361', hover:'#e74352', link:'#f55361', focus:'#a92a38', width:1296, phone:'88007075184', displayPhone:'8 800 707 51 84'},
];

function build(outputRoot = repo) {
  const original = fs.readFileSync(path.join(portal, 'index.html'), 'utf8');
  const main = original.match(/<main class="maximum-benefit-page"[\s\S]*?<\/main>/)?.[0];
  if (!main) throw new Error('Approved portal main is missing');
  const baseCss = fs.readFileSync(path.join(portal, 'styles.css'), 'utf8');
  const responsive = fs.readFileSync(path.join(__dirname, 'maximum-benefit-resort-responsive.css'), 'utf8');
  for (const resort of resorts) {
    const slug = `maximum-benefit-${resort.key}`;
    const root = path.join(outputRoot, slug);
    fs.mkdirSync(root, {recursive:true});
    const selector = `.maximum-benefit-page--${resort.key}`;
    const booking = resort.key === 'sibir'
      ? 'class="mb-button" data-fancybox data-src="#popup-5"'
      : 'class="mb-button js-theme-modal" data-modal-target="main-modal" data-modal-caption="Оставить заявку"';
    const fragment = main
      .replace('<main class="maximum-benefit-page"', `<div class="maximum-benefit-page maximum-benefit-page--${resort.key}"`)
      .replace(/<\/main>$/, '</div>')
      .replaceAll('<a class="mb-button" href="#popup_header" data-fancybox data-mb-booking aria-haspopup="dialog">Оставить заявку</a>', `<button type="button" ${booking} data-mb-booking aria-haspopup="dialog">Оставить заявку</button>`);
    let widths = `${selector}{max-width:${resort.width}px}`;
    if (resort.key === 'sibir') widths += `\n@media(max-width:1399px){${selector}{max-width:1116px}}\n@media(max-width:1199px){${selector}{max-width:936px}}\n@media(max-width:991px){${selector}{max-width:696px}}\n@media(max-width:767px){${selector}{max-width:100%}}`;
    const css = (baseCss + '\n' + responsive)
      .replaceAll('.maximum-benefit-page', selector)
      .replaceAll('#3ab5e9', resort.accent)
      .replaceAll('#269fd2', resort.hover)
      .replaceAll('#1688ba', resort.link)
      .replaceAll('#14658c', resort.focus) + '\n' + widths + '\n';
    fs.writeFileSync(path.join(root, 'page-content.html'), fragment + '\n');
    fs.writeFileSync(path.join(root, 'styles.css'), css);
    fs.copyFileSync(path.join(portal, 'script.js'), path.join(root, 'script.js'));
    const assets = new Set([
      ...[...fragment.matchAll(/(?:src|href)="(\.\/assets\/[^"#]+)"/g)].map(m=>m[1]),
      ...[...css.matchAll(/url\(['"]?(\.\/assets\/[^)'" ]+)/g)].map(m=>m[1]),
    ]);
    for (const asset of assets) {
      fs.mkdirSync(path.dirname(path.join(root, asset)), {recursive:true});
      fs.copyFileSync(path.join(portal, asset), path.join(root, asset));
    }
    const popupInstructions = resort.key === 'sibir'
      ? 'Штатный Fancybox: `data-fancybox data-src="#popup-5"`. Это окно используется на действующей странице новогодней акции Сибири. На новой странице должен быть подключён тот же штатный блок формы и Fancybox. Если шаблон выдал форме другой ID, заменить `#popup-5` во всех четырёх кнопках на фактический ID.'
      : 'Штатное окно `#main-modal`: класс `js-theme-modal`, `data-modal-target="main-modal"`, `data-modal-caption="Оставить заявку"`. Вставить фрагмент сервером до инициализации штатного `/js/script.js`; на странице должны оставаться форма `#main-modal`, её подложка и штатные обработчики. Не подгружать фрагмент после инициализации без повторной привязки штатного обработчика.';
    const widthNote = resort.key === 'sibir'
      ? '1296 px внутри контейнера 1320 px с отступами по 12 px; на меньших экранах — 1116 / 936 / 696 px, ниже 768 px — по доступной ширине'
      : `${resort.width} px максимум, по доступной ширине родительской колонки`;
    const readme = `# Сезон максимальной выгоды — санаторий «${resort.name}»

[Демка](https://kirschmunk.github.io/Kurort-Food/${slug}/) · [Исходники ZIP](https://kirschmunk.github.io/Kurort-Food/${slug}/developer.zip)

## Установка

1. На сайте ${resort.site} оставить штатные шапку, главный экран, блоки акций/путёвок и подвал. Из архива использовать только содержимое папки **${slug}**.
2. Загрузить **styles.css**, **script.js** и **assets** в папку **/${slug}/** на своём сайте.
3. В **page-content.html** заменить все **./assets/** на **/${slug}/assets/**. Вставить содержимое после штатного главного экрана в HTML-шаблон, **без визуального редактора и автоматического добавления p/br**. Старый фрагмент удалить перед заменой.
4. Подключить после стилей сайта:

\`\`\`html
<link rel="stylesheet" href="/${slug}/styles.css?v=20261203">
<script src="/${slug}/script.js?v=20261203" defer></script>
\`\`\`

5. ${popupInstructions} Не подключать новую форму и не заменять кнопку переходом на онлайн-бронирование. Окончательно проверить открытие штатного попапа после установки в CMS, без отправки заявки.
6. Не добавлять дополнительные внутренние отступы самому фрагменту: он занимает ширину родительской колонки и ограничивается собственным максимумом. Использовать стандартную колонку сайта с её штатными внешними отступами. При узкой колонке карточки сами перестраиваются в один столбец. Очистить кеш страницы после обновления.

## Что сохранено и изменено

- Содержание, фотографии, календарь, шрифт Acrom, размеры текста и структура — из утверждённой страницы портала. Условия и категории номеров в этой задаче не пересматривались.
- Цвет кнопок, маркеров и активных точек: **${resort.accent}**; ссылок: **${resort.link}**. Текст кнопок белый. Белые фоны сохранены.
- Ширина: ${widthNote}. Стили ограничены классом **maximum-benefit-page--${resort.key}**, соседние блоки сайта не затрагиваются.
- Два слайдера: 3 повышения категории и 5 фотографий досуга. Галерея досуга остаётся на всю ширину колонки. Стрелки, точки, клавиатура и свайп сохранены.
- «Особая программа» открывает исходный календарь января–февраля 2027 в новой вкладке, файл не изменён.
- Демо-окно заявки ничего не отправляет. **index.html**, **demo.css** и **demo.js** нужны только демке и в архив для CMS не входят.

Проверка разработчиком: все фото и календарь загружаются; 4 кнопки открывают штатную форму; у кнопок белый текст и скругления; на телефоне нет горизонтальной прокрутки; соседние блоки не изменились.

Использованы согласованные цвета. Белый текст на цветных кнопках может не достигать WCAG AA для небольшого текста; палитра и оформление сохранены по запросу.
`;
    fs.writeFileSync(path.join(root, 'README.md'), readme);
    const demo = original.replace(main, `<main>${fragment}</main>`)
      .replace('Сезон максимальной выгоды — Курорт Белокуриха', `Сезон максимальной выгоды — санаторий «${resort.name}»`)
      .replace('На портале эта кнопка откроет штатную форму обратного звонка.', `На сайте санатория «${resort.name}» эта кнопка откроет штатную форму заявки.`)
      .replace('tel:88007075182', `tel:${resort.phone}`).replace('8 800 707 51 82', resort.displayPhone)
      .replaceAll(/\?v=20261202[^" ]*/g, '?v=20261203');
    fs.writeFileSync(path.join(root, 'index.html'), demo);
    const demoCss = fs.readFileSync(path.join(portal, 'demo.css'), 'utf8').replace('#0876a5', resort.link) + '\nbody{padding:0 12px}\n';
    fs.writeFileSync(path.join(root, 'demo.css'), demoCss);
    fs.copyFileSync(path.join(portal, 'demo.js'), path.join(root, 'demo.js'));
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-resort-zip-'));
    try {
      const pkg = path.join(stage, slug);
      fs.mkdirSync(pkg);
      for (const file of ['page-content.html','styles.css','script.js','README.md']) fs.copyFileSync(path.join(root, file), path.join(pkg, file));
      for (const asset of assets) {
        fs.mkdirSync(path.dirname(path.join(pkg, asset)), {recursive:true});
        fs.copyFileSync(path.join(root, asset), path.join(pkg, asset));
      }
      // Stable timestamps make repeated builds byte-identical.
      const list = [];
      function collect(dir) {
        for (const name of fs.readdirSync(dir).sort()) {
          const file = path.join(dir, name);
          if (fs.statSync(file).isDirectory()) collect(file);
          else {fs.utimesSync(file, new Date('2000-01-01T00:00:00Z'), new Date('2000-01-01T00:00:00Z')); list.push(path.relative(stage,file));}
        }
      }
      collect(pkg);
      const zip = path.join(stage, 'developer.zip');
      execFileSync('zip', ['-Xq', zip, ...list], {cwd:stage});
      fs.copyFileSync(zip, path.join(root, 'developer.zip'));
    } finally {fs.rmSync(stage, {recursive:true, force:true});}
    console.log(`Built ${slug}`);
  }
}
if (require.main === module) build();
module.exports = {build};
