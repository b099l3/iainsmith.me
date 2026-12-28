'use strict';

const key = 'iainsmith-shopping-list-v1';
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const stock = all('[data-stock]');
const rows = all('[data-id]');
const checks = new Set(stock.map(row => row.dataset.stock));
const initial = Object.fromEntries(rows.map(({dataset: {id}}) =>
  [id, checks.has(id) ? 'check' : 'need']
));
const state = {...initial};
const notice = find('.notice');
const copyArea = find('.copyArea');
const hide = find('#hide');

try {
  const saved = JSON.parse(localStorage.getItem(key));
  for (const id of Object.keys(initial)) {
    if (['need', 'bought', 'have', 'check'].includes(saved?.[id])) state[id] = saved[id];
  }
} catch {
  find('#storage').hidden = false;
}

function show(mode) {
  find('#shopping').hidden = mode !== 'shopping';
  find('#stock').hidden = mode !== 'stock';
  for (const button of all('.switcher button')) {
    button.setAttribute('aria-pressed', button.dataset.mode === mode);
  }
}

function render() {
  const count = value => Object.values(state).filter(s => s === value).length;
  const pending = count('check');
  find('#checks').textContent = pending;
  find('#needed').textContent = count('need');
  find('#basket').textContent = count('bought');
  find('#progress').textContent = pending
    ? pending + ' still to check. Fresh groceries are already on the shopping list.'
    : 'Cupboard check complete. Your groceries and selected refills are ready.';
  find('#reminder').hidden = !pending;
  find('#copy').disabled = !count('need');
  find('.empty').hidden = !!(count('need') || (!hide.checked && count('bought')));
  find('.skipped').hidden = !count('have');
  for (const row of stock) {
    const value = state[row.dataset.stock];
    row.classList.toggle('have', value === 'have');
    for (const button of row.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.choice === (value === 'bought' ? 'need' : value));
    }
  }
  for (const row of rows) {
    const value = state[row.dataset.id];
    const bought = value === 'bought';
    row.hidden = value !== 'need' && (!bought || hide.checked);
    row.classList.toggle('bought', bought);
    row.querySelector('input').checked = bought;
  }
  for (const group of all('.groceryGroup')) {
    const visible = group.querySelectorAll('[data-id]:not([hidden])');
    group.hidden = !visible.length;
    group.querySelector('h3 span').textContent = visible.length;
  }
  for (const row of all('[data-back]')) row.hidden = state[row.dataset.back] !== 'have';
}

function save() {
  notice.textContent = '';
  copyArea.hidden = true;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    find('#storage').hidden = true;
  } catch {
    find('#storage').hidden = false;
  }
  render();
}

for (const button of all('[data-mode]')) {
  button.onclick = () => {
    show(button.dataset.mode);
    find('.switcher [aria-pressed=true]').focus();
  };
}
for (const button of all('[data-choice]')) {
  button.onclick = () => {
    state[button.closest('li').dataset.stock] =
      button.getAttribute('aria-pressed') === 'true' ? 'check' : button.dataset.choice;
    save();
  };
}
for (const row of rows) {
  row.querySelector('input').onchange = event => {
    state[row.dataset.id] = event.target.checked ? 'bought' : 'need';
    save();
  };
  row.querySelector('button').onclick = () => {
    state[row.dataset.id] = 'have';
    save();
  };
}
for (const row of all('[data-back]')) {
  row.querySelector('button').onclick = () => {
    state[row.dataset.back] = 'need';
    save();
  };
}
hide.onchange = render;
find('#reset').onclick = () => {
  if (!confirm('Start a new shop? This clears your stock checks and ticks.')) return;
  Object.assign(state, initial);
  hide.checked = false;
  show('stock');
  save();
  notice.textContent = 'Ready for a new shop.';
  find('.switcher button').focus();
};
find('#copy').onclick = async () => {
  const text = all('.groceryGroup').map(group => {
    const items = [...group.querySelectorAll('[data-id]')]
      .filter(row => state[row.dataset.id] === 'need')
      .map(row => '☐ ' + row.querySelector('.itemName').textContent + ' — ' +
        row.querySelector('.quantity').textContent);
    return items.length ? [group.getAttribute('aria-label'), ...items].join('\n') : '';
  }).filter(Boolean).join('\n\n');
  try {
    await navigator.clipboard.writeText(text);
    copyArea.hidden = true;
    notice.textContent = 'Remaining shopping list copied.';
  } catch {
    copyArea.value = text;
    copyArea.hidden = false;
    copyArea.select();
    notice.textContent = 'Select and copy the list above.';
  }
};
show('stock');
render();
