const navigation = document.querySelector('#navigation');
const menu = document.querySelector('.hamburger');
function showNav(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', event => {
  const open = !navigation.classList.contains('open');
  showNav(open);
  if (open && event.detail === 0) navigation.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    showNav(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target) && !menu.contains(event.target)) showNav(false);
});
function switchGroup(selector, activate) {
  const group = document.querySelectorAll(selector);
  group.forEach(button => button.addEventListener('click', () => {
    group.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    activate(button);
  }));
}
// Carry the chosen accent between local pages even when file storage is unavailable.
const params = new URLSearchParams(location.search);
function applyColour(colour) {
  document.documentElement.dataset.ink = colour;
  const knot = document.querySelector('.knot');
  if (knot) {
    knot.src = colour === 'blue' ? 'assets/knot.webp' : 'assets/knot-' + colour + '.webp';
    knot.alt = 'Glossy ' + colour + ' three-dimensional knot';
  }
  document.querySelectorAll('a[href]').forEach(link => {
    const [path, query] = link.getAttribute('href').split('?');
    if (!path.endsWith('.html') || path === 'teatime.html' || path === 'pace.html') return;
    const options = new URLSearchParams(query);
    if (colour === 'blue') options.delete('ink');
    else options.set('ink', colour);
    link.setAttribute('href', path + (options.size ? '?' + options : ''));
  });
}
switchGroup('[data-colour]', button => applyColour(button.dataset.colour));
const ink = params.get('ink');
if (['orange', 'purple', 'green'].includes(ink)) {
  applyColour(ink);
  document.querySelectorAll('[data-colour]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.colour === ink));
  });
}

// Each preview is the actual example page, scaled from a laptop or phone viewport.
const projects = document.querySelector('.projects');
if (projects) {
  const screens = document.querySelectorAll('.screen');
  function fitPreviews() {
    screens.forEach(screen => {
      const frame = screen.querySelector('iframe');
      const scale = screen.clientWidth / frame.offsetWidth;
      frame.style.transform = 'scale(' + scale + ')';
      if (scale) frame.style.height = Math.ceil(screen.clientHeight / scale + 2) + 'px';
    });
  }
  switchGroup('[data-size]', button => {
    projects.dataset.view = button.dataset.size;
    fitPreviews();
  });
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(fitPreviews);
    screens.forEach(screen => resize.observe(screen));
  } else {
    window.addEventListener('resize', fitPreviews);
  }
  fitPreviews();
}

const brief = document.querySelector('#brief');
if (brief) {
  const result = document.querySelector('#result');
  const draft = document.querySelector('#draft');
  const statusLine = document.querySelector('#status');
  const plan = document.querySelector('#plan');
  const business = document.querySelector('#business');
  const idea = document.querySelector('#idea');
  const goal = document.querySelector('#goal');
  const mail = document.querySelector('#mail');
  const contactLink = document.querySelector('#delivery a');

  function editBrief() {
    brief.hidden = false;
    result.hidden = true;
  }
  function suggestGoal() {
    if (plan.value === 'Online shop') goal.value = 'Sell products online';
    else if (goal.value === 'Sell products online') goal.value = 'Get more enquiries';
  }
  plan.addEventListener('change', suggestGoal);
  const requestedPlan = params.get('plan');
  if ([...plan.options].some(option => option.value === requestedPlan)) {
    plan.value = requestedPlan;
    suggestGoal();
  }
  document.querySelector('#edit').addEventListener('click', () => {
    editBrief();
    business.focus();
  });
  business.addEventListener('input', () => {
    business.setCustomValidity(business.value.trim() ? '' : 'Please enter a business name.');
  });
  brief.addEventListener('submit', event => {
    event.preventDefault();
    const questions = [...brief.querySelectorAll('[name="question"]:checked')].map(input => input.value);
    const request = {
      'One page': 'Could you quote for a one-page website?',
      'Business': 'Could you quote for a site with up to five pages?',
      'Online shop': 'Could you give me a quote for an online shop?',
      'Redesign': 'How much would it cost to redesign my current website?',
      'Help me choose': 'What sort of site would you recommend and how much would it cost?'
    }[plan.value];
    const purpose = {
      'Get more enquiries': 'I’d like to get more enquiries through my website.',
      'Show directions': 'I’d like customers to be able to get directions to my business.',
      'Show a menu or prices': 'I’d like to put my menu or price list online.',
      'Sell products online': 'Customers need to be able to order and pay online.'
    }[goal.value];
    const extras = questions.length > 2
      ? 'Could you also let me know the following?\n' + questions.map(item => '• ' + item).join('\n')
      : questions.length ? 'Could you also tell me ' + questions.join(' and ') + '?' : '';
    draft.value = [
      'Hi,',
      ['I run ' + business.value.trim() + '.', purpose].filter(Boolean).join(' '),
      idea.value.trim(),
      request,
      extras,
      'Thanks'
    ].filter(Boolean).join('\n\n');
    mail.href = contactLink.href + '?subject=Website%20enquiry&body=' + encodeURIComponent(draft.value);
    mail.hidden = false;
    brief.hidden = true;
    result.hidden = false;
    statusLine.textContent = 'Nothing has been sent yet. Open the draft in your email app to send it.';
    draft.focus();
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      statusLine.textContent = 'Message copied. You can paste it into an email.';
    } catch {
      draft.focus();
      draft.select();
      statusLine.textContent = 'The message is selected. Choose Copy, then paste it into an email.';
    }
  });
  document.querySelector('#save').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([draft.value], {type:'text/plain;charset=utf-8'}));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'Clearframe-enquiry.txt';
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    statusLine.textContent = 'Check your downloads for the draft. Nothing has been sent.';
  });
}
