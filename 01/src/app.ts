import fs from "fs/promises";
import express from "express";

const app = express();

app.use(express.json());

app.get("/todos", async (req, res) => {
  const todo = JSON.parse(await fs.readFile("./data/todo.json", "utf-8"));
  res.status(200).json(todo);
});

app.get("/todos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const todos = JSON.parse(await fs.readFile("./data/todo.json", "utf-8"));
  const todo = todos.find((t: { id: number }) => t.id === id);
  res.status(200).json({ data: todo });
});

app.post("/todos", async (req, res) => {
  const previous_todos = JSON.parse(
    await fs.readFile("./data/todo.json", "utf-8"),
  );

  const new_todos_id = previous_todos[previous_todos.length - 1]?.id + 1 || 1;

  const newTodo = {
    id: new_todos_id,
    "to-do": req.body["to-do"],
  };

  previous_todos.push(newTodo);

  await fs.writeFile(
    "./data/todo.json",
    JSON.stringify(previous_todos, null, 2),
  );

  res.status(201).json({ message: "Todo created", data: newTodo });
});

const PORT = 4000;

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
