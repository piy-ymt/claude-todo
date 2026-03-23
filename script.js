'use strict';

class TodoApp {
  constructor() {
    this.todos = this._load();
    this.filter = 'all';
    this.dragSrcId = null;

    this._bindElements();
    this._bindEvents();
    this._renderDate();
    this.render();
  }

  // ── Data ──────────────────────────────────────────────────────────────────

  _load() {
    try {
      return JSON.parse(localStorage.getItem('todos') || '[]');
    } catch {
      return [];
    }
  }

  _save() {
    localStorage.setItem('todos', JSON.stringify(this.todos));
  }

  _add(text) {
    text = text.trim();
    if (!text) return;
    this.todos.push({ id: Date.now(), text, completed: false });
    this._save();
    this.render();
  }

  _toggle(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this._save();
      this.render();
    }
  }

  _delete(id) {
    this.todos = this.todos.filter(t => t.id !== id);
    this._save();
    this.render();
  }

  _updateText(id, text) {
    text = text.trim();
    if (!text) { this._delete(id); return; }
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.text = text;
      this._save();
    }
  }

  _clearCompleted() {
    this.todos = this.todos.filter(t => !t.completed);
    this._save();
    this.render();
  }

  _reorder(fromId, toId) {
    if (fromId === toId) return;
    const from = this.todos.findIndex(t => t.id === fromId);
    const to   = this.todos.findIndex(t => t.id === toId);
    if (from === -1 || to === -1) return;
    const [item] = this.todos.splice(from, 1);
    this.todos.splice(to, 0, item);
    this._save();
    this.render();
  }

  // ── Render ────────────────────────────────────────────────────────────────

  _filtered() {
    if (this.filter === 'active')    return this.todos.filter(t => !t.completed);
    if (this.filter === 'completed') return this.todos.filter(t =>  t.completed);
    return this.todos;
  }

  render() {
    const list = this._filtered();

    this.listEl.innerHTML = '';
    list.forEach(todo => {
      const li = this._createItem(todo);
      this.listEl.appendChild(li);
    });

    const active = this.todos.filter(t => !t.completed).length;
    this.countEl.textContent = `${active} 件未完了`;
    this.clearBtn.style.display = this.todos.some(t => t.completed) ? '' : 'none';
  }

  _createItem(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;
    li.draggable = true;

    // Checkbox circle
    const check = document.createElement('div');
    check.className = 'todo-check';
    check.addEventListener('click', () => this._toggle(todo.id));

    // Text (inline-editable)
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;
    span.addEventListener('dblclick', () => this._startEdit(span, todo.id));

    // Delete button
    const del = document.createElement('button');
    del.className = 'todo-delete';
    del.innerHTML = '&times;';
    del.title = '削除';
    del.addEventListener('click', () => this._delete(todo.id));

    // Drag events
    li.addEventListener('dragstart', e => {
      this.dragSrcId = todo.id;
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => li.classList.add('dragging'), 0);
    });
    li.addEventListener('dragend', () => {
      li.classList.remove('dragging');
      document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });
    li.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      li.classList.add('drag-over');
    });
    li.addEventListener('drop', e => {
      e.preventDefault();
      this._reorder(this.dragSrcId, todo.id);
    });

    li.append(check, span, del);
    return li;
  }

  _startEdit(span, id) {
    span.contentEditable = 'true';
    span.focus();

    // Move cursor to end
    const range = document.createRange();
    range.selectNodeContents(span);
    range.collapse(false);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);

    const finish = () => {
      span.contentEditable = 'false';
      this._updateText(id, span.textContent);
    };

    span.addEventListener('blur', finish, { once: true });
    span.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); span.blur(); }
      if (e.key === 'Escape') { e.preventDefault(); this.render(); }
    }, { once: true });
  }

  // ── Setup ─────────────────────────────────────────────────────────────────

  _bindElements() {
    this.form     = document.getElementById('add-form');
    this.input    = document.getElementById('new-todo');
    this.listEl   = document.getElementById('todo-list');
    this.countEl  = document.getElementById('count');
    this.clearBtn = document.getElementById('clear-completed');
    this.dateEl   = document.getElementById('date');
  }

  _bindEvents() {
    this.form.addEventListener('submit', e => {
      e.preventDefault();
      this._add(this.input.value);
      this.input.value = '';
    });

    this.clearBtn.addEventListener('click', () => this._clearCompleted());

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.render();
      });
    });
  }

  _renderDate() {
    const d = new Date();
    this.dateEl.textContent = d.toLocaleDateString('ja-JP', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new TodoApp());
