const STORAGE_KEY = "simple-todo-tasks";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const emptyMessage = document.querySelector("#empty-message");
const taskCount = document.querySelector("#task-count");
const filters = document.querySelectorAll(".filter");
let activeFilter = "all";
let tasks = loadTasks();

// Đọc danh sách công việc đã lưu và bỏ qua dữ liệu không đúng định dạng.
function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedTasks)) return [];
    return savedTasks.filter(task =>
      task &&
      typeof task.id === "string" &&
      typeof task.text === "string" &&
      typeof task.completed === "boolean"
    );
  } catch (error) {
    console.error("Could not load saved tasks.", error);
    return [];
  }
}

// Lưu danh sách công việc hiện tại vào localStorage để giữ lại sau khi tải lại trang.
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks.", error);
  }
}

// Lọc và hiển thị công việc, trạng thái trống và số việc chưa hoàn thành.
function renderTasks() {
  list.replaceChildren();
  const visibleTasks = tasks.filter(task => {
    if (activeFilter === "active") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " is-complete" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => {
      // Cập nhật trạng thái hoàn thành rồi lưu và vẽ lại danh sách.
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const removeButton = document.createElement("button");
    removeButton.className = "delete-button";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Delete "${task.text}"`);
    removeButton.addEventListener("click", () => {
      // Xóa công việc được chọn, sau đó lưu thay đổi và cập nhật giao diện.
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, text, removeButton);
    list.append(item);
  });

  const remaining = tasks.filter(task => !task.completed).length;
  taskCount.innerHTML = `<strong>${remaining} ${remaining === 1 ? "task" : "tasks"} left</strong>`;
  emptyState.hidden = visibleTasks.length !== 0;
  list.hidden = visibleTasks.length === 0;

  if (tasks.length === 0) {
    emptyMessage.textContent = "Nothing on your list yet. Add a task to get started.";
  } else if (activeFilter === "active" && visibleTasks.length === 0) {
    emptyMessage.textContent = "All caught up. You have no active tasks.";
  } else if (activeFilter === "completed" && visibleTasks.length === 0) {
    emptyMessage.textContent = "No completed tasks yet.";
  }
}

// Thêm công việc mới khi gửi biểu mẫu; tự xóa khoảng trắng thừa và chuyển về bộ lọc Tất cả.
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text,
    completed: false
  });
  input.value = "";
  activeFilter = "all";
  filters.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
  });
  saveTasks();
  renderTasks();
  input.focus();
});

// Chuyển giữa các bộ lọc Tất cả, Đang làm và Đã xong.
filters.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach(filterButton => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });
    renderTasks();
  });
});

// Xóa tất cả công việc đã hoàn thành.
document.querySelector("#clear-completed").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

// Hiển thị danh sách ban đầu, bao gồm cả dữ liệu đã lưu trước đó.
renderTasks();
