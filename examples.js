if (window.top !== window) document.body.classList.add('embedded');

const filters = document.querySelectorAll('[data-level]');
filters.forEach(button => {
  button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const level = button.dataset.level;
    document.querySelectorAll('[data-run]').forEach(run => {
      run.hidden = level !== 'all' && !run.dataset.run.split(' ').includes(level);
    });
  });
});

if (document.body.classList.contains('cafe')) {
  const hours = [...document.querySelector('#hours').children];
  function refreshHours() {
    const now = new Date();
    const day = now.getDay();
    const [from, to] = day === 0 ? [10, 16] : [8, 17];
    const hour = now.getHours();
    const next = day === 6 ? 10 : 8;
    const label = hour < from ? 'Opens today at ' + from + 'am'
      : hour < to ? 'Open until ' + (to - 12) + 'pm today'
      : 'Opens tomorrow at ' + next + 'am';
    document.querySelector('#today').textContent = label;
    hours.forEach((row, index) => row.classList.toggle('today', index === (day + 6) % 7));
  }
  refreshHours();
  if (window.top === window) setInterval(refreshHours, 60000);

  const basket = document.querySelector('dialog');
  const items = document.querySelector('#items');
  const total = document.querySelector('#total');
  const pay = document.querySelector('#pay');
  const catalogue = [...document.querySelectorAll('.products article')].map(article => ({
    name: article.querySelector('h3').textContent,
    price: Number(article.dataset.price),
    button: article.querySelector('button')
  }));
  const key = 'teatime-demo-basket-v1';
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    // The demo also works in browsers that disable storage for local files.
  }
  const quantities = catalogue.map((_, index) =>
    Number.isInteger(saved[index]) && saved[index] >= 0 && saved[index] <= 99 ? saved[index] : 0
  );
  function money(pence) {
    return '£' + (pence / 100).toFixed(2);
  }
  function storeBasket() {
    try { localStorage.setItem(key, JSON.stringify(quantities)); } catch {}
  }
  function updateBasket() {
    let cost = 0;
    items.replaceChildren();
    catalogue.forEach(({name, price, button}, index) => {
      const quantity = quantities[index];
      button.disabled = quantity >= 99;
      button.textContent = button.disabled ? '99 in basket · Limit reached' : 'Add to basket · £' + price / 100;
      if (!quantity) return;
      cost += price * quantity;
      const row = document.createElement('div');
      row.className = 'cart-line';
      const title = document.createElement('strong');
      title.textContent = name + ' · ' + money(price * quantity);
      const controls = document.createElement('div');
      function control(label, text, value) {
        const action = document.createElement('button');
        action.type = 'button';
        action.textContent = text;
        action.id = label + '-' + index;
        action.setAttribute('aria-label', label + ' ' + name);
        action.disabled = value > 99;
        action.addEventListener('click', () => {
          quantities[index] = value;
          storeBasket();
          updateBasket();
          const next = document.getElementById(action.id);
          if (next && !next.disabled) next.focus();
          else (items.querySelector('button') || basket.querySelector('.close')).focus();
        });
        controls.append(action);
        return action;
      }
      control('Decrease', '−', quantity - 1);
      const count = document.createElement('span');
      count.textContent = quantity;
      controls.append(count);
      control('Increase', '+', quantity + 1);
      control('Remove', 'Remove', 0).className = 'remove';
      row.append(title, controls);
      items.append(row);
    });
    document.querySelector('#count').textContent = quantities.reduce((sum, n) => sum + n, 0);
    pay.hidden = cost === 0;
    total.textContent = cost ? 'Total ' + money(cost) : 'Your basket is empty.';
  }
  function showBasket() {
    updateBasket();
    basket.showModal();
  }
  catalogue.forEach(({button}, index) => {
    button.addEventListener('click', () => {
      if (quantities[index] < 99) quantities[index]++;
      storeBasket();
      showBasket();
    });
  });
  document.querySelector('#basket').addEventListener('click', showBasket);
  document.querySelectorAll('.close').forEach(button => button.addEventListener('click', () => basket.close()));
  pay.addEventListener('click', () => {
    quantities.fill(0);
    storeBasket();
    updateBasket();
    total.textContent = 'Demo complete. No payment taken or order placed.';
    basket.querySelector('.close').focus();
  });
  updateBasket();
}
