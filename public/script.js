const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyState = document.getElementById("emptyState");
const message = document.getElementById("message");

function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`;
  if (text) {
    setTimeout(() => {
      message.textContent = "";
      message.className = "message";
    }, 2500);
  }
}

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

async function loadTasks() {
  try {
    const res = await fetch("/tasks");
    const tasks = await res.json();

    taskList.innerHTML = "";

    taskCount.textContent = tasks.length;
    emptyState.style.display = tasks.length === 0 ? "block" : "none";

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item";

      li.innerHTML = `
        <div class="task-content">
          <div class="task-text">${task.text}</div>
          <div class="task-time">Added: ${formatTime(task.createdAt)}</div>
        </div>
        <button class="delete-btn" data-id="${task.id}">Delete</button>
      `;

      taskList.appendChild(li);
    });
  } catch (error) {
    showMessage("Failed to load tasks", "error");
  }
}

async function addTask(taskText) {
  try {
    const res = await fetch("/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task: taskText }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    taskInput.value = "";
    taskInput.focus();
    showMessage(data.message, "success");
    loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function deleteTask(id) {
  try {
    const res = await fetch(`/tasks/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Delete failed");
    }

    showMessage(data.message, "success");
    loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const taskText = taskInput.value.trim();

  if (!taskText) {
    showMessage("Please enter a task first.", "error");
    return;
  }

  addTask(taskText);
});

taskList.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const id = e.target.dataset.id;
    deleteTask(id);
  }
});

loadTasks();