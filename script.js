const $ = id => document.getElementById(id);

let currentUser = "";
let tasks = [];
let editingId = null;

// User storage
function getUsers() {
  return JSON.parse(localStorage.getItem("taskflowUsers") || "{}");
}

function saveTasks() {
  localStorage.setItem(
    "taskflowTasks_" + currentUser,
    JSON.stringify(tasks)
  );
}

// Page switching
function showPage(id) {
  ["loginPage", "registerPage", "dashboard"].forEach(page => {
    $(page).classList.add("hidden");
  });
  $(id).classList.remove("hidden");
}

$("openRegister").onclick = e => {
  e.preventDefault();
  $("registerMessage").textContent = "";
  showPage("registerPage");
};

$("openLogin").onclick = e => {
  e.preventDefault();
  $("loginMessage").textContent = "";
  showPage("loginPage");
};

// Registration
$("registerForm").onsubmit = e => {
  e.preventDefault();

  const username = $("registerUsername").value.trim();
  const password = $("registerPassword").value;
  const users = getUsers();

  if (users[username]) {
    $("registerMessage").textContent =
      "This username already exists!";
    return;
  }

  users[username] = password;
  localStorage.setItem("taskflowUsers", JSON.stringify(users));

  $("registerMessage").textContent =
    "Account created successfully!";

  $("registerForm").reset();

  setTimeout(() => {
    $("registerMessage").textContent = "";
    $("loginUsername").value = username;
    showPage("loginPage");
  }, 1000);
};

// Login
$("loginForm").onsubmit = e => {
  e.preventDefault();

  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  const users = getUsers();

  if (users[username] && users[username] === password) {
    currentUser = username;

    tasks = JSON.parse(
      localStorage.getItem("taskflowTasks_" + currentUser) || "[]"
    );

    $("welcomeName").textContent = username;
    $("profileName").textContent = username;

    $("loginMessage").textContent = "";
    $("loginForm").reset();

    showPage("dashboard");
    renderTasks();
  } else {
    $("loginMessage").textContent =
      "Incorrect username or password!";
  }
};

// Logout
$("logoutBtn").onclick = () => {
  currentUser = "";
  tasks = [];
  showPage("loginPage");
};

// Open task form
$("addTaskBtn").onclick = () => {
  editingId = null;
  $("taskForm").reset();

  $("modalHeading").textContent = "Create New Task";
  $("taskDate").value = new Date().toISOString().slice(0, 10);

  $("taskModal").classList.remove("hidden");
};

// Close popup
function closeModal() {
  $("taskModal").classList.add("hidden");
}

$("closeModal").onclick = closeModal;

$("taskModal").onclick = e => {
  if (e.target === $("taskModal")) closeModal();
};

// Add and edit task
$("taskForm").onsubmit = e => {
  e.preventDefault();

  const details = {
    title: $("taskTitle").value.trim(),
    description: $("taskDescription").value.trim(),
    date: $("taskDate").value,
    priority: $("taskPriority").value,
    status: $("taskStatus").value
  };

  if (editingId !== null) {
    const task = tasks.find(t => t.id === editingId);
    if (task) Object.assign(task, details);
  } else {
    tasks.push({
      id: Date.now().toString(),
      ...details
    });
  }

  saveTasks();
  renderTasks();
  closeModal();
};

// Edit task
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  editingId = id;

  $("modalHeading").textContent = "Update Task";
  $("taskTitle").value = task.title;
  $("taskDescription").value = task.description;
  $("taskDate").value = task.date;
  $("taskPriority").value = task.priority;
  $("taskStatus").value = task.status;

  $("taskModal").classList.remove("hidden");
}

// Delete task
function deleteTask(id) {
  if (!confirm("Do you want to delete this task?")) return;

  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// Change task status
function changeStatus(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const statuses = ["Pending", "In Progress", "Completed"];
  const current = statuses.indexOf(task.status);

  task.status = statuses[(current + 1) % statuses.length];

  saveTasks();
  renderTasks();
}

// Search and filter
$("searchInput").oninput = renderTasks;
$("filterStatus").onchange = renderTasks;

// Dashboard and task display
function renderTasks() {
  const total = tasks.length;

  const pending = tasks.filter(
    t => t.status === "Pending"
  ).length;

  const progress = tasks.filter(
    t => t.status === "In Progress"
  ).length;

  const completed = tasks.filter(
    t => t.status === "Completed"
  ).length;

  $("totalCount").textContent = total;
  $("pendingCount").textContent = pending;
  $("progressCount").textContent = progress;
  $("completedCount").textContent = completed;

  const percent = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  $("progressPercent").textContent = percent + "%";
  $("progressBar").style.width = percent + "%";

  const search = $("searchInput").value.toLowerCase();
  const filter = $("filterStatus").value;

  const filtered = tasks.filter(task =>
    task.title.toLowerCase().includes(search) &&
    (filter === "All" || task.status === filter)
  );

  const list = $("taskList");
  list.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = total === 0
      ? "✨ No tasks yet! Add your first task."
      : "No matching tasks found.";
    list.appendChild(empty);
    return;
  }

  filtered.forEach(task => {
    const card = document.createElement("article");
    card.className = "task-card";

    const title = document.createElement("h3");
    title.textContent = "📌 " + task.title;

    const description = document.createElement("p");
    description.textContent =
      task.description || "No description added.";

    const date = document.createElement("p");
    date.textContent = "📅 Due date: " + task.date;

    const status = document.createElement("span");
    status.className = "badge " +
      task.status.toLowerCase().replace(" ", "-");
    status.textContent = task.status;

    const priority = document.createElement("span");
    priority.className = "badge";
    priority.textContent = task.priority + " Priority";

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "✎ Edit";
    edit.onclick = () => editTask(task.id);

    const change = document.createElement("button");
    change.className = "status-btn";
    change.textContent = "↻ Status";
    change.onclick = () => changeStatus(task.id);

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "✕ Delete";
    remove.onclick = () => deleteTask(task.id);

    actions.append(edit, change, remove);
    card.append(title, description, date, status, priority, actions);

    list.appendChild(card);
  });
}