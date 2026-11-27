// Run in the loaded demo's browser context after scrolling to #new-year-rooms.
// Catches missing/misplaced cards, wrong prices, broken assets, CTA and narrow-layout overflow.
(() => {
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const section = document.getElementById('new-year-rooms');
  assert(section, 'Room section is present');
  assert(section.previousElementSibling.matches('.stories'), 'Rooms follow the stories');
  assert(section.nextElementSibling.matches('.reviews'), 'Reviews follow the rooms');
  const cards = [...section.querySelectorAll('article')];
  const expected = [['8321', 8750], ['12004', 12200], ['11978', 9550], ['11980', 12450]];
  assert(cards.length === 4, 'Exactly two standards and two comforts');
  cards.forEach((card, index) => {
    assert(card.dataset.room === expected[index][0], 'Correct room category and order');
    assert(Number(card.querySelector('[data-price]').dataset.price) === expected[index][1], 'Verified festive-period price');
    const link = card.querySelector('a');
    assert(link.href === 'https://belokurikha.ru/reservation/', 'CTA uses the official booking page');
    const image = card.querySelector('img');
    assert(image.complete && image.naturalWidth > 0, 'Room image loaded');
  });
  assert(document.documentElement.scrollWidth <= innerWidth, 'No horizontal page overflow');
  section.querySelectorAll('h3,dt,.ny-room__book').forEach(element => {
    assert(element.scrollWidth <= element.clientWidth + 2, 'Room text fits without clipping');
  });
  return { passed: true, rooms: cards.length, viewport: innerWidth };
})();
