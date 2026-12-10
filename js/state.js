const STORAGE_KEY = 'pony-upgrader-simple';

function createState() {
  return {
    balance: 2.5,
    inventory: [],
    selected: [],
    target: null,
    lastFreeSpike: 0,
  };
}

const state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || createState();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function reset() {
  Object.assign(state, createState());
  save();
}
