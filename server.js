const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let tasks = [];
let nextId = 1;

app.get("/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/tasks", (req, res) => {
  const taskText = req.body?.task?.trim();

  if (!taskText) {
    return res.status(400).json({ message: "Task cannot be empty" });
  }

  const newTask = {
    id: nextId++,
    text: taskText,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  res.status(201).json({
    message: "Task added successfully",
    task: newTask,
  });
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const taskExists = tasks.some((task) => task.id === id);

  if (!taskExists) {
    return res.status(404).json({ message: "Task not found" });
  }

  tasks = tasks.filter((task) => task.id !== id);
  res.json({ message: "Task deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});