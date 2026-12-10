const app = document.getElementById('app');

const pages = {
  upgrade: { title: 'Апгрейд', render: renderUpgrade },
  market: { title: 'Маркет', render: renderMarket },
  game: { title: 'Гра', render: renderGame },
};

let currentPage = 'upgrade';

function renderHeader() {
  const tabs = Object.entries(pages).map(([id, page]) => h('button', {
    class: id === currentPage ? 'tab tab--active' : 'tab',
    onclick: () => {
      currentPage = id;
      render();
    },
  }, page.title));

  const resetButton = h('button', {
    class: 'btn',
    onclick: () => {
      if (confirm('Скинути весь прогрес?')) {
        reset();
        render();
      }
    },
  }, 'Скинути');

  return h('header', { class: 'header' },
    h('div', { class: 'logo' }, 'Pony', h('b', {}, 'Upgrader')),
    h('nav', { class: 'tabs' }, tabs),
    h('div', { class: 'balance' }, 'Баланс: ', coins(state.balance)),
    resetButton,
  );
}

function render() {
  app.replaceChildren(
    renderHeader(),
    h('main', { class: 'main' }, pages[currentPage].render(render)),
  );
}

render();
