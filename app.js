const STORAGE_KEY = 'todo_tasks';

// ====== 数据层 ======
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data[getTodayKey()] || [];
  } catch (_) {
    return [];
  }
}

function saveTasks(tasks) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    data[getTodayKey()] = tasks;
    const keys = Object.keys(data).sort();
    while (keys.length > 7) delete data[keys.shift()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (_) {}
}

// ====== 视图层 ======
const $ = (id) => document.getElementById(id);

function render() {
  const tasks = loadTasks();
  const list = $('taskList');
  const empty = $('emptyState');
  list.innerHTML = '';

  if (tasks.length === 0) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    tasks.forEach((text, i) => {
      const li = document.createElement('li');
      li.className = 'task-item';

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = text;

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.textContent = '×';
      del.addEventListener('click', () => {
        const t = loadTasks();
        t.splice(i, 1);
        saveTasks(t);
        render();
      });

      li.appendChild(span);
      li.appendChild(del);
      list.appendChild(li);
    });
  }
}

// ====== 弹窗逻辑 ======
function openDialog() {
  $('overlay').classList.remove('hidden');
  $('dialog').classList.remove('hidden');
  $('taskInput').value = '';
  setTimeout(() => $('taskInput').focus(), 100);
}

function closeDialog() {
  $('overlay').classList.add('hidden');
  $('dialog').classList.add('hidden');
}

function confirmTask() {
  const text = $('taskInput').value.trim();
  if (!text) return;
  const tasks = loadTasks();
  tasks.push(text);
  saveTasks(tasks);
  closeDialog();
  render();
}

// ====== 初始化 ======
document.addEventListener('DOMContentLoaded', () => {
  const d = new Date();
  const wd = ['日', '一', '二', '三', '四', '五', '六'];
  $('todayDate').textContent =
    `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${wd[d.getDay()]}`;

  render();

  $('openDialogBtn').addEventListener('click', openDialog);
  $('cancelBtn').addEventListener('click', closeDialog);
  $('overlay').addEventListener('click', closeDialog);
  $('confirmBtn').addEventListener('click', confirmTask);
  $('taskInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmTask();
  });

  // 注册 Service Worker（PWA 离线支持）
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
  }
});
