function showResult(result) {
  const title = result.success ? 'Апгрейд успішний!' : 'Не пощастило';
  const text = result.success
    ? 'Нова поні вже в інвентарі.'
    : `Ставка згоріла. Компенсація: ${result.compensation.toFixed(2)} монети.`;

  const overlay = h('div', { class: 'overlay' },
    h('div', { class: result.success ? 'modal modal--win' : 'modal modal--lose' },
      h('h2', {}, title),
      h('p', {}, text),
      result.success && itemCard(result.target),
      h('p', { class: 'muted' }, `Випало ${result.roll.toFixed(2)}, потрібно менше ${result.chance.toFixed(2)}`),
      h('button', { class: 'btn btn--primary', onclick: () => overlay.remove() }, 'Добре'),
    ),
  );

  document.body.append(overlay);
}
