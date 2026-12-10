function coins(value) {
  return h('span', { class: 'coins' }, value.toFixed(2));
}

function ponyImage(characterId) {
  const character = getCharacter(characterId);
  return h('img', { src: `img/ponies/${character.id}.webp`, alt: character.name });
}

function itemCard(item, options = {}) {
  const character = getCharacter(item.characterId);
  const quality = getQuality(item.qualityId);
  const className = options.selected ? 'card card--selected' : 'card';

  return h('button', { class: className, style: `--color: ${quality.color}`, onclick: options.onclick || null },
    ponyImage(item.characterId),
    h('div', { class: 'card__name' }, character.name),
    h('div', { class: 'card__quality' }, quality.name),
    h('div', { class: 'card__bottom' },
      coins(item.price),
      options.note && h('span', { class: 'card__note' }, options.note),
    ),
  );
}
