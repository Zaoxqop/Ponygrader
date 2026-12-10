function renderTargets(rerender) {
  const stake = getStake();
  const targets = getTargets().filter((target) => target.price > stake);

  const cards = targets.map((target) => itemCard(target, {
    selected: state.target === target.key,
    note: stake > 0 ? `${getChance(stake, target.price).toFixed(2)}%` : null,
    onclick: () => {
      setTarget(target.key);
      rerender();
    },
  }));

  return h('section', { class: 'panel' },
    h('div', { class: 'panel__head' }, h('h2', {}, 'Цілі')),
    h('div', { class: 'grid' }, cards),
  );
}
