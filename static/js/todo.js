/**
 * LumiFlow Düzenlenebilir Yapılacaklar (To-Do) Listesi
 * Görev ekleme, tamamlama, satır içi düzenleme, silme, filtreleme
 * ve odak bloğu hedefine aktarma işlemlerini yönetir.
 */

(function initTodoList() {
  const TODO_STORAGE_KEY = "lumiflow_todos_v1";
  let todos = loadTodos();
  let currentFilter = "all";
  let editingId = null;

  const formEl = document.getElementById("todoAddForm");
  const inputEl = document.getElementById("todoNewInput");
  const listEl = document.getElementById("todoList");
  const emptyEl = document.getElementById("todoEmptyState");
  const progressBadgeEl = document.getElementById("todoProgressBadge");
  const clearDoneBtn = document.getElementById("todoClearDoneBtn");
  const filterButtons = document.querySelectorAll(".todo-filter-btn");

  if (!formEl || !inputEl || !listEl) return;

  function loadTodos() {
    try {
      const raw = localStorage.getItem(TODO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore
    }
    return [
      { id: "t1", text: "Günün en önemli odak bloğunu planla", done: false },
      { id: "t2", text: "20-20-20 göz molalarını uygula", done: false },
    ];
  }

  function saveTodos() {
    try {
      localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
    } catch (_) {
      // ignore
    }
  }

  function updateProgress() {
    const total = todos.length;
    const done = todos.filter((t) => t.done).length;
    if (progressBadgeEl) {
      progressBadgeEl.textContent = `${done} / ${total} tamamlandı`;
    }
  }

  function renderTodos() {
    updateProgress();
    listEl.innerHTML = "";

    const visible = todos.filter((t) => {
      if (currentFilter === "active") return !t.done;
      if (currentFilter === "done") return t.done;
      return true;
    });

    if (emptyEl) {
      emptyEl.hidden = visible.length > 0;
    }

    visible.forEach((todo) => {
      const li = document.createElement("li");
      li.className = `todo-item${todo.done ? " is-done" : ""}`;
      li.dataset.id = todo.id;

      const left = document.createElement("div");
      left.className = "todo-item-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = Boolean(todo.done);
      checkbox.setAttribute("aria-label", `${todo.text} tamamlandı olarak işaretle`);
      checkbox.addEventListener("change", () => {
        todo.done = checkbox.checked;
        saveTodos();
        renderTodos();
      });
      left.appendChild(checkbox);

      if (editingId === todo.id) {
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.className = "todo-edit-input";
        editInput.value = todo.text;
        editInput.maxLength = 120;

        const commitEdit = () => {
          const val = editInput.value.trim();
          if (val) todo.text = val;
          editingId = null;
          saveTodos();
          renderTodos();
        };

        editInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitEdit();
          } else if (e.key === "Escape") {
            editingId = null;
            renderTodos();
          }
        });
        editInput.addEventListener("blur", commitEdit);
        left.appendChild(editInput);
        setTimeout(() => editInput.focus(), 10);
      } else {
        const span = document.createElement("span");
        span.className = "todo-text";
        span.textContent = todo.text;
        span.title = "Düzenlemek için çift tıkla";
        span.addEventListener("dblclick", () => {
          editingId = todo.id;
          renderTodos();
        });
        left.appendChild(span);
      }

      const actions = document.createElement("div");
      actions.className = "todo-item-actions";

      const focusBtn = document.createElement("button");
      focusBtn.type = "button";
      focusBtn.className = "todo-icon-btn";
      focusBtn.textContent = "🎯";
      focusBtn.title = "Bu görevi odak hedefi yap";
      focusBtn.addEventListener("click", () => {
        const goalInput = document.getElementById("sessionGoalInput");
        if (goalInput) {
          goalInput.value = todo.text;
          goalInput.focus();
          goalInput.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "todo-icon-btn";
      editBtn.textContent = "✏️";
      editBtn.title = "Görevi düzenle";
      editBtn.addEventListener("click", () => {
        editingId = editingId === todo.id ? null : todo.id;
        renderTodos();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "todo-icon-btn";
      delBtn.textContent = "🗑️";
      delBtn.title = "Görevi sil";
      delBtn.addEventListener("click", () => {
        todos = todos.filter((item) => item.id !== todo.id);
        saveTodos();
        renderTodos();
      });

      actions.append(focusBtn, editBtn, delBtn);
      li.append(left, actions);
      listEl.appendChild(li);
    });
  }

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;
    todos.unshift({
      id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      done: false,
    });
    inputEl.value = "";
    saveTodos();
    renderTodos();
  });

  if (clearDoneBtn) {
    clearDoneBtn.addEventListener("click", () => {
      todos = todos.filter((t) => !t.done);
      saveTodos();
      renderTodos();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.todoFilter || "all";
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTodos();
    });
  });

  renderTodos();
})();
