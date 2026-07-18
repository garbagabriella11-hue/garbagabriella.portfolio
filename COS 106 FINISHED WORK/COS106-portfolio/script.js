/* =========================================================
   COS 106 Term Project — shared script.js
   Covers: event handling, DOM manipulation, arrays/functions,
   form validation, dynamic content, task management system
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  initNav();
  initTypedIntro();
  initSkillBars();
  initPlanner();
  initContactForm();
  initYear();
});

/* ---------- Mobile nav toggle (event handling + DOM manipulation) ---------- */
function initNav() {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', function () {
    var isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  links.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Typed terminal intro on homepage (dynamic content) ---------- */
function initTypedIntro() {
  var target = document.getElementById('typed-output');
  if (!target) return;

  var lines = [
    'name: "Gabriella Garba"',
    'course: "B.Sc. Cybersecurity"',
    'status: "Open to internships"'
  ];

  var lineIndex = 0;
  var charIndex = 0;

  function typeNext() {
    if (lineIndex >= lines.length) {
      target.innerHTML += '<span class="cursor">&nbsp;</span>';
      return;
    }
    var current = lines[lineIndex];
    target.textContent = lines.slice(0, lineIndex).join('\n') +
      (lineIndex > 0 ? '\n' : '') + current.slice(0, charIndex);

    charIndex++;
    if (charIndex <= current.length) {
      setTimeout(typeNext, 35);
    } else {
      lineIndex++;
      charIndex = 0;
      setTimeout(typeNext, 400);
    }
  }
  typeNext();
}

/* ---------- Animate skill bars into view (DOM manipulation) ---------- */
function initSkillBars() {
  var bars = document.querySelectorAll('.skill-bar-fill');
  if (!bars.length) return;
  bars.forEach(function (bar) {
    var value = bar.getAttribute('data-value') || '0';
    setTimeout(function () {
      bar.style.width = value + '%';
    }, 150);
  });
}

function initYear() {
  var el = document.getElementById('current-year');
  if (el) el.textContent = new Date().getFullYear();
}

/* =========================================================
   Academic Planner — interactive task management system
   Requirements covered: add, complete, delete tasks;
   arrays + functions; DOM manipulation; event handling;
   dynamic content updates. Persisted with localStorage so
   the planner still works fully offline / without a backend.
   ========================================================= */

var STORAGE_KEY = 'cos106_planner_tasks';
var taskArray = [];       // the required "array" holding task objects
var currentFilter = 'all';

function initPlanner() {
  var form = document.getElementById('task-form');
  if (!form) return; // not on this page

  taskArray = loadTasks();

  form.addEventListener('submit', handleAddTask);

  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      renderTasks();
    });
  });

  renderTasks();
}

function loadTasks() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : sampleTasks();
  } catch (e) {
    return sampleTasks();
  }
}

function sampleTasks() {
  return [
    { id: cryptoId(), title: 'Submit COS 106 term project', due: nextDays(3), priority: 'high', done: false },
    { id: cryptoId(), title: 'Read chapter 4 — CSS Grid', due: nextDays(1), priority: 'medium', done: false },
    { id: cryptoId(), title: 'Register for next semester courses', due: nextDays(10), priority: 'low', done: true }
  ];
}

function nextDays(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function cryptoId() {
  return 't' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(taskArray));
  } catch (e) {
    /* storage unavailable — task list still works for this session */
  }
}

function handleAddTask(event) {
  event.preventDefault();

  var titleInput = document.getElementById('task-title');
  var dueInput = document.getElementById('task-due');
  var priorityInput = document.getElementById('task-priority');

  var title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  var newTask = {
    id: cryptoId(),
    title: title,
    due: dueInput.value || nextDays(0),
    priority: priorityInput.value || 'medium',
    done: false
  };

  taskArray.push(newTask); // array operation
  saveTasks();
  renderTasks();

  titleInput.value = '';
  dueInput.value = '';
  priorityInput.value = 'medium';
  titleInput.focus();
}

function toggleTask(id) {
  taskArray = taskArray.map(function (t) {
    if (t.id === id) t.done = !t.done;
    return t;
  });
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  taskArray = taskArray.filter(function (t) { return t.id !== id; }); // array function
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  if (currentFilter === 'active') return taskArray.filter(function (t) { return !t.done; });
  if (currentFilter === 'done') return taskArray.filter(function (t) { return t.done; });
  return taskArray;
}

function renderTasks() {
  var list = document.getElementById('task-list');
  var emptyState = document.getElementById('empty-state');
  var countTotal = document.getElementById('count-total');
  var countDone = document.getElementById('count-done');
  if (!list) return;

  var visible = getFilteredTasks();

  list.innerHTML = ''; // clear before re-render (dynamic content update)

  if (visible.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
  }

  visible
    .slice()
    .sort(function (a, b) { return a.due < b.due ? -1 : 1; })
    .forEach(function (task) {
      var item = document.createElement('div');
      item.className = 'task-item' + (task.done ? ' done' : '');

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', 'Mark "' + task.title + '" as completed');
      checkbox.addEventListener('change', function () { toggleTask(task.id); });

      var textWrap = document.createElement('div');
      var titleEl = document.createElement('div');
      titleEl.className = 'task-title';
      titleEl.textContent = task.title;
      var dueEl = document.createElement('div');
      dueEl.className = 'task-due';
      dueEl.textContent = 'Due ' + task.due;
      textWrap.appendChild(titleEl);
      textWrap.appendChild(dueEl);

      var priorityEl = document.createElement('span');
      priorityEl.className = 'priority ' + task.priority;
      priorityEl.textContent = task.priority;

      var actions = document.createElement('div');
      actions.className = 'task-actions';
      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn delete';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', function () { deleteTask(task.id); });
      actions.appendChild(delBtn);

      item.appendChild(checkbox);
      item.appendChild(textWrap);
      item.appendChild(priorityEl);
      item.appendChild(actions);
      list.appendChild(item);
    });

  if (countTotal) countTotal.textContent = taskArray.length;
  if (countDone) countDone.textContent = taskArray.filter(function (t) { return t.done; }).length;
}

/* =========================================================
   Contact form validation
   Requirements covered: no empty fields, valid email format,
   phone contains digits only.
   ========================================================= */

function initContactForm() {
  var form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var valid = true;

    valid = validateRequired('field-name', 'Please enter your name.') && valid;
    valid = validateEmail('field-email') && valid;
    valid = validatePhone('field-phone') && valid;
    valid = validateRequired('field-message', 'Please enter a message.') && valid;

    var status = document.getElementById('form-status');
    if (valid) {
      status.textContent = 'Thanks! Your message has been captured (demo only — no server is connected).';
      status.className = 'success';
      form.reset();
    } else {
      status.textContent = 'Please fix the highlighted fields and try again.';
      status.className = 'fail';
    }
  });

  // live validation as the user leaves a field
  ['field-name', 'field-email', 'field-phone', 'field-message'].forEach(function (id) {
    var input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', function () {
      if (id === 'field-email') validateEmail(id);
      else if (id === 'field-phone') validatePhone(id);
      else validateRequired(id, 'This field is required.');
    });
  });
}

function fieldWrap(id) {
  var input = document.getElementById(id);
  return input ? input.closest('.field') : null;
}

function setFieldError(id, message) {
  var wrap = fieldWrap(id);
  if (!wrap) return;
  wrap.classList.add('invalid');
  var msg = wrap.querySelector('.error-msg');
  if (msg) msg.textContent = message;
}

function clearFieldError(id) {
  var wrap = fieldWrap(id);
  if (!wrap) return;
  wrap.classList.remove('invalid');
}

function validateRequired(id, message) {
  var input = document.getElementById(id);
  if (!input) return true;
  if (input.value.trim() === '') {
    setFieldError(id, message);
    return false;
  }
  clearFieldError(id);
  return true;
}

function validateEmail(id) {
  var input = document.getElementById(id);
  if (!input) return true;
  var value = input.value.trim();
  var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (value === '') {
    setFieldError(id, 'Please enter your email address.');
    return false;
  }
  if (!pattern.test(value)) {
    setFieldError(id, 'Please enter a valid email address (e.g. name@example.com).');
    return false;
  }
  clearFieldError(id);
  return true;
}

function validatePhone(id) {
  var input = document.getElementById(id);
  if (!input) return true;
  var value = input.value.trim();
  var pattern = /^[0-9]+$/;
  if (value === '') {
    setFieldError(id, 'Please enter your phone number.');
    return false;
  }
  if (!pattern.test(value)) {
    setFieldError(id, 'Phone number should contain digits only (no spaces or symbols).');
    return false;
  }
  clearFieldError(id);
  return true;
}
