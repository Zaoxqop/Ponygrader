const MAX_CHANCE = 90;
const MIN_CHANCE = 1;
const COMPENSATION = 0.1;
const FREE_SPIKE_COOLDOWN = 60 * 1000;
const GAME_REWARD_PER_100 = 0.05;
const MULTIPLIERS = [1.5, 2, 3, 5, 10, 20, 50];

function round(value) {
  return Math.round(value * 100) / 100;
}

function getCharacter(id) {
  return CHARACTERS.find((character) => character.id === id);
}

function getQuality(id) {
  return QUALITIES.find((quality) => quality.id === id);
}

function getPrice(characterId, qualityId) {
  return round(getCharacter(characterId).price * getQuality(qualityId).multiplier);
}

function createItem(characterId, qualityId) {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    characterId,
    qualityId,
    price: getPrice(characterId, qualityId),
  };
}

function getSelectedItems() {
  return state.inventory.filter((item) => state.selected.includes(item.id));
}

function getStake() {
  let sum = 0;
  for (const item of getSelectedItems()) {
    sum += item.price;
  }
  return round(sum);
}

function getTargets() {
  const targets = [];
  for (const character of CHARACTERS) {
    for (const quality of QUALITIES) {
      targets.push({
        key: `${character.id}:${quality.id}`,
        characterId: character.id,
        qualityId: quality.id,
        price: getPrice(character.id, quality.id),
      });
    }
  }
  return targets.sort((a, b) => a.price - b.price);
}

function getTarget() {
  return getTargets().find((target) => target.key === state.target) || null;
}

function getMultiplierTarget(stake, multiplier) {
  if (stake <= 0) {
    return null;
  }
  const wanted = stake * multiplier;
  let best = null;
  for (const target of getTargets()) {
    if (target.price <= stake || getChance(stake, target.price) < MIN_CHANCE) {
      continue;
    }
    if (!best || Math.abs(target.price - wanted) < Math.abs(best.price - wanted)) {
      best = target;
    }
  }
  if (!best || best.price < wanted * 0.7 || best.price > wanted * 1.4) {
    return null;
  }
  return best;
}

function getNextMultiplierTarget(direction) {
  const stake = getStake();
  if (stake <= 0) {
    return null;
  }
  const current = getTarget();
  const currentPrice = current && current.price > stake ? current.price : stake;
  const found = MULTIPLIERS
    .map((multiplier) => getMultiplierTarget(stake, multiplier))
    .filter((target) => target && (direction > 0 ? target.price > currentPrice : current && target.price < currentPrice));
  if (found.length === 0) {
    return null;
  }
  return direction > 0 ? found[0] : found[found.length - 1];
}

function stepMultiplier(direction) {
  const target = getNextMultiplierTarget(direction);
  if (target) {
    state.target = target.key;
    save();
  }
}

function getChance(stake, targetPrice) {
  if (stake <= 0 || targetPrice <= stake) {
    return 0;
  }
  return Math.min(MAX_CHANCE, round((stake / targetPrice) * MAX_CHANCE));
}

function getFreeSpikeWait() {
  return Math.max(0, (state.lastFreeSpike || 0) + FREE_SPIKE_COOLDOWN - Date.now());
}

function takeFreeSpike() {
  if (state.inventory.length > 0 || getFreeSpikeWait() > 0) {
    return;
  }
  state.lastFreeSpike = Date.now();
  const randomQuality = QUALITIES[Math.floor(Math.random() * QUALITIES.length)];
  const item = createItem('spike', randomQuality.id);
  state.inventory.push(item);
  state.selected.push(item.id);
  save();
}

function toggleSelected(itemId) {
  if (state.selected.includes(itemId)) {
    state.selected = state.selected.filter((id) => id !== itemId);
  } else {
    state.selected.push(itemId);
  }
  save();
}

function sellSelected() {
  state.balance = round(state.balance + getStake());
  state.inventory = state.inventory.filter((item) => !state.selected.includes(item.id));
  state.selected = [];
  save();
}

function buy(characterId) {
  const price = getPrice(characterId, 'classic');
  if (state.balance < price) {
    return;
  }
  state.balance = round(state.balance - price);
  state.inventory.push(createItem(characterId, 'classic'));
  save();
}

function setTarget(key) {
  state.target = state.target === key ? null : key;
  save();
}

function upgrade() {
  const target = getTarget();
  const stake = getStake();
  const chance = getChance(stake, target.price);
  const roll = round(Math.random() * 100);
  const success = roll < chance;
  let compensation = 0;

  state.inventory = state.inventory.filter((item) => !state.selected.includes(item.id));
  state.selected = [];
  state.target = null;

  if (success) {
    state.inventory.push(createItem(target.characterId, target.qualityId));
  } else {
    compensation = round(stake * COMPENSATION);
    state.balance = round(state.balance + compensation);
  }

  save();
  return { success, roll, chance, target, compensation };
}

function finishRun(score) {
  const reward = round((score / 100) * GAME_REWARD_PER_100);
  state.balance = round(state.balance + reward);
  state.dinoBest = Math.max(state.dinoBest || 0, score);
  save();
  return reward;
}
