// app.js — small todo/notes app
const STORAGE_KEY = 'mjlsp-todos-v1';
let items = [];

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    items = raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load items', e);
    items = [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save items', e);
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function render() {
  const list = $('#items');
  if (!list) return;
  const showCompleted = $('#show-completed').checked;
  list.innerHTML = '';
  const visible = items.filter(it => (showCompleted ? true : !it.done));
  if (visible.length === 0) {
    list.innerHTML = '<li class="item" style="opacity:.6">No items — add something above</li>';
    return;
  }
  for (const it of visible) {
    const li = document.createElement('li');
    li.className = 'item';
    li.dataset.id = it.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!it.done;
    checkbox.title = it.done ? 'Mark as active' : 'Mark as done';

    const text = document.createElement('div');
    text.className = 'text' + (it.done ? ' done' : '');
    text.textContent = it.text;

    const meta = document.createElement('div');
    meta.className = 'meta';

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.title = 'Delete';
    delBtn.textContent = '✕';

    meta.appendChild(delBtn);
    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(meta);

    // events
    checkbox.addEventListener('change', () => {
      it.done = checkbox.checked;
      save();
      render();
    });
    delBtn.addEventListener('click', () => {
      items = items.filter(x => x.id !== it.id);
      save();
      render();
    });

    list.appendChild(li);
  }
}

function addItem(text) {
  const t = text && text.trim();
  if (!t) return;
  items.unshift({ id: uid(), text: t, done: false, createdAt: Date.now() });
  save();
  render();
}

function clearAll() {
  if (!confirm('Clear all items?')) return;
  items = [];
  save();
  render();
}

window.addEventListener('DOMContentLoaded', () => {
  load();
  render();

  const input = $('#item-input');
  const addBtn = $('#add-btn');
  const clearBtn = $('#clear-btn');
  const showCompleted = $('#show-completed');

  addBtn.addEventListener('click', () => {
    addItem(input.value);
    input.value = '';
    input.focus();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addItem(input.value);
      input.value = '';
    }
  });

  clearBtn.addEventListener('click', () => clearAll());
  showCompleted.addEventListener('change', () => render());

});
