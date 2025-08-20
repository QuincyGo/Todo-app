const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("themeToggle");

// Load saved tasks from localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = localStorage.getItem("filter") || "all"; // all | active | completed
let selectedTaskIndex = null; // index in original tasks array
const statusOptions = [
  { key: "completed", color: "#bbf7d0" }, // green
  { key: "pending", color: "#fff7b3" },   // yellow
  { key: "not_completed", color: "#fecaca" } // red
];

// Normalize legacy tasks (migrate color to status if needed)
tasks = tasks.map((t) => {
  const task = { ...t };
  if (!("status" in task)) {
    if (task.completed) {
      task.status = "completed";
    } else if (task.color && task.color.toLowerCase() === "#fecaca") {
      task.status = "not_completed";
    } else {
      task.status = "pending";
    }
  }
  return task;
});

// Theme init
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
let theme = localStorage.getItem("theme") || (prefersDark ? "dark" : "light");
if (theme === "dark") {
  document.body.classList.add("dark");
}
updateThemeToggleText();

// Render tasks to UI
function renderTasks() {
  taskList.innerHTML = ""; // clear list

  // set active state on filter buttons
  if (filterButtons && filterButtons.length) {
    filterButtons.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });
  }

  tasks.forEach((task, index) => {
    if (currentFilter === "active" && task.completed) return;
    if (currentFilter === "completed" && !task.completed) return;
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");
    li.tabIndex = 0;
    const effectiveStatus = task.completed ? "completed" : (task.status || "pending");
    const statusDef = statusOptions.find(s => s.key === effectiveStatus) || statusOptions[1];
    li.style.backgroundColor = statusDef.color;

    // Task text
    const span = document.createElement("span");
    span.textContent = task.text;
    span.addEventListener("click", () => { selectedTaskIndex = index; toggleTask(index); });
    li.appendChild(span);

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", () => deleteTask(index));
    li.appendChild(delBtn);

    // Status color swatches (green=completed, yellow=pending, red=not_completed)
    const swatches = document.createElement("div");
    swatches.className = "color-swatches";
    statusOptions.forEach((opt) => {
      const sw = document.createElement("button");
      const isSelected = effectiveStatus === opt.key;
      sw.className = "color-swatch" + (isSelected ? " selected" : "");
      sw.style.backgroundColor = opt.color;
      sw.title = opt.key.replace("_", " ");
      sw.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (opt.key === "completed") {
          tasks[index].completed = true;
          tasks[index].status = "completed";
        } else if (opt.key === "pending") {
          tasks[index].completed = false;
          tasks[index].status = "pending";
        } else if (opt.key === "not_completed") {
          tasks[index].completed = false;
          tasks[index].status = "not_completed";
        }
        saveTasks();
        renderTasks();
      });
      swatches.appendChild(sw);
    });
    li.appendChild(swatches);

    // Focus handling for keyboard delete
    li.addEventListener("focus", () => { selectedTaskIndex = index; });

    taskList.appendChild(li);
  });
}

// Add new task
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({ text, completed: false, status: "pending" });
  taskInput.value = "";
  saveTasks();
  renderTasks();
}

// Toggle complete
function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  // Adjust status color to reflect completion
  if (tasks[index].completed) {
    tasks[index].status = "completed";
  } else {
    // If previously completed, revert to pending by default
    if (tasks[index].status === "completed") {
      tasks[index].status = "pending";
    }
  }
  saveTasks();
  renderTasks();
}

// Delete task
function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

// Clear all completed tasks
function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Event listeners
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

// Keyboard: Delete to remove selected task
document.addEventListener("keydown", (e) => {
  if (e.key === "Delete" && selectedTaskIndex !== null) {
    deleteTask(selectedTaskIndex);
    selectedTaskIndex = null;
  }
});

// Filters
if (filterButtons && filterButtons.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      localStorage.setItem("filter", currentFilter);
      renderTasks();
    });
  });
}

// Theme toggle
themeToggle && themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  theme = isDark ? "dark" : "light";
  localStorage.setItem("theme", theme);
  updateThemeToggleText();
});

function updateThemeToggleText() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
}

// Initial render
// Initial filter state on UI
if (filterButtons && filterButtons.length) {
  filterButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === currentFilter);
  });
}

renderTasks();
