const SPIN_TIME = 4000;
let arrowAngle = 0;
let rerenderPage = null;

window.addEventListener('keydown', (event) => {
  if (event.code !== 'ArrowUp' && event.code !== 'ArrowDown') {
    return;
  }
  if (!rerenderPage || !document.querySelector('.upgrade') || document.body.classList.contains('spinning')) {
    return;
  }
  event.preventDefault();
  stepMultiplier(event.code === 'ArrowUp' ? 1 : -1);
  rerenderPage();
});

function getHint(stake, target, chance) {
  if (stake === 0) return 'Оберіть поні в інвентарі';
  if (!target) return 'Оберіть ціль';
  if (target.price <= stake) return 'Ціль має бути дорожчою за ставку';
  if (chance < MIN_CHANCE) return 'Шанс менший за 1%, оберіть дешевшу ціль';
  return '';
}

function renderUpgrade(rerender) {
  const stake = getStake();
  const target = getTarget();
  const chance = target ? getChance(stake, target.price) : 0;
  const hint = getHint(stake, target, chance);

  const arrow = h('div', { class: 'wheel__arrow', style: `transform: rotate(${arrowAngle}deg)` });
  const wheel = h('div', { class: 'wheel', style: `--chance: ${chance}%` },
    arrow,
    h('div', { class: 'wheel__center' }, `${chance.toFixed(2)}%`),
  );

  const upgradeButton = h('button', {
    class: 'btn btn--primary btn--big',
    disabled: hint !== '',
    onclick: () => {
      const result = upgrade();
      arrowAngle = arrowAngle - (arrowAngle % 360) + 360 * 5 + result.roll * 3.6;
      arrow.style.transform = `rotate(${arrowAngle}deg)`;
      document.body.classList.add('spinning');

      setTimeout(() => {
        document.body.classList.remove('spinning');
        showResult(result);
        rerender();
      }, SPIN_TIME);
    },
  }, 'Апгрейд');

  rerenderPage = rerender;

  const multiplierText = target && stake > 0 && target.price > stake
    ? `×${(target.price / stake).toFixed(2)}`
    : '×—';

  const stepButton = (direction, label) => h('button', {
    class: 'step',
    disabled: getNextMultiplierTarget(direction) === null,
    title: direction > 0 ? 'Більше (↑)' : 'Менше (↓)',
    onclick: () => {
      stepMultiplier(direction);
      rerender();
    },
  }, label);

  const stepper = h('div', { class: 'stepper' },
    stepButton(-1, '▼'),
    h('span', { class: 'stepper__value' }, multiplierText),
    stepButton(1, '▲'),
  );

  const stakeCards = getSelectedItems().map((item) => itemCard(item));

  const upgradePanel = h('section', { class: 'panel upgrade' },
    h('div', { class: 'upgrade__side' },
      h('h2', {}, 'Ставка'),
      stakeCards.length > 0 ? h('div', { class: 'stake' }, stakeCards) : h('p', { class: 'empty' }, 'Порожньо'),
      h('p', {}, 'Сума ставки: ', coins(stake)),
    ),
    h('div', { class: 'upgrade__center' },
      wheel,
      stepper,
      upgradeButton,
      h('p', { class: 'muted' }, hint),
    ),
    h('div', { class: 'upgrade__side' },
      h('h2', {}, 'Ціль'),
      target ? itemCard(target) : h('p', { class: 'empty' }, 'Не обрано'),
    ),
  );

  return h('div', { class: 'page' },
    upgradePanel,
    h('div', { class: 'columns' }, renderInventory(rerender), renderTargets(rerender)),
  );
}
