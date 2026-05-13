(() => {
  const STORAGE_KEY = "testup.todos";
  const THEME_KEY = "testup.theme";

  const form = document.getElementById("todoForm");
  const input = document.getElementById("todoInput");
  const list = document.getElementById("todoList");
  const counter = document.getElementById("counter");
  const clearBtn = document.getElementById("clearCompleted");
  const themeBtn = document.getElementById("themeToggle");
  const filters = document.querySelectorAll(".filter");

  let todos = loadTodos();
  let currentFilter = "all";

  initTheme();
  render();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    todos.push({
      id: Date.now() + Math.random().toString(36).slice(2, 8),
      text,
      done: false,
    });
    input.value = "";
    save();
    render();
  });

  list.addEventListener("click", (e) => {
    const item = e.target.closest("[data-id]");
    if (!item) return;
    const id = item.dataset.id;

    if (e.target.matches(".todo-item__checkbox")) {
      const todo = todos.find((t) => t.id === id);
      if (todo) todo.done = e.target.checked;
      save();
      render();
    }

    if (e.target.matches(".todo-item__delete")) {
      todos = todos.filter((t) => t.id !== id);
      save();
      render();
    }
  });

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    save();
    render();
  });

  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme || "light";
    const next = current === "light" ? "dark" : "light";
    setTheme(next);
  });

  function render() {
    const filtered = todos.filter((t) => {
      if (currentFilter === "active") return !t.done;
      if (currentFilter === "completed") return t.done;
      return true;
    });

    list.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent =
        currentFilter === "all"
          ? "No tasks yet. Add one above!"
          : `No ${currentFilter} tasks.`;
      list.appendChild(empty);
    } else {
      for (const todo of filtered) {
        list.appendChild(createTodoElement(todo));
      }
    }

    const remaining = todos.filter((t) => !t.done).length;
    counter.textContent = `${remaining} item${remaining === 1 ? "" : "s"} left`;
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.done ? " is-done" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-item__checkbox";
    checkbox.checked = todo.done;

    const text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;

    const del = document.createElement("button");
    del.className = "todo-item__delete";
    del.setAttribute("aria-label", "Delete task");
    del.textContent = "×";

    li.append(checkbox, text, del);
    return li;
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function loadTodos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    themeBtn.querySelector(".theme-toggle__icon").textContent =
      theme === "dark" ? "☀️" : "🌙";
  }
})();
