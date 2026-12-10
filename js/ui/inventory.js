function freeSpikeLabel(wait) {
  return wait > 0 ? `Безкоштовний Spike через ${Math.ceil(wait / 1000)} с` : 'Безкоштовний Spike';
}

function renderInventory(rerender) {
  const items = [...state.inventory].sort((a, b) => b.price - a.price);
  const isEmpty = items.length === 0;
  const wait = getFreeSpikeWait();

  const freeButton = h('button', {
    class: 'btn btn--green',
    disabled: !isEmpty || wait > 0,
    title: 'Доступний, коли інвентар порожній і мине час очікування',
    onclick: () => {
      takeFreeSpike();
      rerender();
    },
  }, freeSpikeLabel(wait));

  if (wait > 0) {
    const timer = setInterval(() => {
      if (!freeButton.isConnected) {
        clearInterval(timer);
        return;
      }
      const left = getFreeSpikeWait();
      freeButton.textContent = freeSpikeLabel(left);
      if (left === 0) {
        freeButton.disabled = state.inventory.length > 0;
        clearInterval(timer);
      }
    }, 250);
  }

  const sellButton = h('button', {
    class: 'btn',
    disabled: state.selected.length === 0,
    onclick: () => {
      sellSelected();
      rerender();
    },
  }, `Продати вибрані за ${getStake().toFixed(2)}`);

  const cards = items.map((item) => itemCard(item, {
    selected: state.selected.includes(item.id),
    onclick: () => {
      toggleSelected(item.id);
      rerender();
    },
  }));

  return h('section', { class: 'panel' },
    h('div', { class: 'panel__head' }, h('h2', {}, 'Інвентар'), freeButton),
    h('div', { class: 'panel__head' }, sellButton),
    isEmpty
      ? h('p', { class: 'empty' }, 'Інвентар порожній. Заберіть безкоштовного Spike або купіть поні в маркеті.')
      : h('div', { class: 'grid' }, cards),
  );
}
