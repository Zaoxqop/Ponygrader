function renderOffer(character, rerender) {
  const price = getPrice(character.id, 'classic');

  return h('div', { class: 'offer' },
    ponyImage(character.id),
    h('div', { class: 'offer__body' },
      h('h3', {}, character.name),
      h('p', { class: 'offer__title' }, `${character.title} · ${character.species}`),
      h('p', {}, character.description),
      h('p', { class: 'muted' }, `Перша поява: ${character.debut}`),
      h('a', { href: character.wiki, target: '_blank', rel: 'noopener' }, 'Стаття у Вікіпедії'),
      h('button', {
        class: 'btn btn--primary',
        disabled: state.balance < price,
        onclick: () => {
          buy(character.id);
          rerender();
        },
      }, `Купити за ${price.toFixed(2)}`),
    ),
  );
}

function renderMarket(rerender) {
  return h('section', { class: 'panel' },
    h('h2', {}, 'Маркет'),
    h('p', { class: 'muted' }, 'Усі поні продаються в класичній якості. Фото й описи — з англійської Вікіпедії.'),
    h('div', { class: 'market' }, CHARACTERS.map((character) => renderOffer(character, rerender))),
  );
}
