'use strict';
const tabs = Array.from(document.querySelectorAll('[role=tab]'));
function showTab(current) {
  for (const tab of tabs) {
    const on = tab === current;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
  }
}
for (const [i, tab] of tabs.entries()) {
  tab.addEventListener('click', () => showTab(tab));
  tab.addEventListener('keydown', event => {
    const next = {ArrowLeft: (i+tabs.length-1)%tabs.length, ArrowRight: (i+1)%tabs.length, Home: 0, End: tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showTab(tabs[next]);
    tabs[next].focus();
  });
}

const nav = Array.from(document.querySelectorAll('[data-go]'));
for (const button of nav) button.addEventListener('click', () => {
  for (const item of nav) {
    if (item === button) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  }
  for (const panel of document.querySelectorAll('[data-view]'))
    panel.classList.toggle('shown', panel.dataset.view === button.dataset.go);
});
const kinds = Array.from(document.querySelectorAll('[data-kind]'));
for (const button of kinds) button.addEventListener('click', () => {
  for (const item of kinds) item.setAttribute('aria-pressed', item === button);
  document.getElementById('kind-note').textContent = button.dataset.kind + ' · образец интерфейса';
});
const field = document.getElementById('diameter');
document.getElementById('sample').addEventListener('submit', event => {
  event.preventDefault();
  const status = document.getElementById('status');
  const feedback = document.getElementById("field-feedback");
  if (!field.validity.valid) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
    status.dataset.state = 'invalid';
    status.textContent = 'Введите диаметр от 0,001 до 1000 мм';
    feedback.textContent = status.textContent;
    return;
  }
  field.removeAttribute('aria-invalid');
  const diameter = field.valueAsNumber;
  for (const id of ['coord', 'coord2']) document.getElementById(id).textContent = diameter.toFixed(3);
  document.getElementById('plot-label').textContent = '⌀' + diameter;
  status.dataset.state = 'valid';
  status.textContent = 'Диаметр принят в демо';
  feedback.textContent = status.textContent;
});
