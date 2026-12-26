const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const file = path.join(__dirname, "created.json");
const users = require("./users.json");
const created = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.get("/api/users", (req, res) => {
  res.json({ data: users.concat(created) });
});

app.get("/api/users/:id", (req, res) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ error: "ID должен быть целым неотрицательным числом" });
  }

  const id = Number(req.params.id);
  const user = users.concat(created).find(item => item.id === id);

  if (!user) {
    return res.status(404).json({ error: "Пользователь не найден" });
  }

  res.json({ data: user });
});

app.post("/api/users", (req, res) => {
  const { name, job } = req.body || {};

  if (typeof name !== "string" || !name.trim() || typeof job !== "string" || !job.trim()) {
    return res.status(400).json({ error: "Укажите имя и должность" });
  }

  const allUsers = users.concat(created);
  if (allUsers.length >= 1001) {
    return res.status(409).json({ error: "Свободных ID больше нет" });
  }

  let id;
  do {
    id = Math.floor(Math.random() * 1001);
  } while (allUsers.some(user => user.id === id));

  const user = { name: name.trim(), job: job.trim(), id, createdAt: new Date().toISOString() };
  fs.writeFileSync(file, JSON.stringify([...created, user], null, 2));
  created.push(user);
  res.status(201).json(user);
});

app.use((req, res) => {
  res.status(404).json({ error: "Адрес не найден" });
});

app.use((err, req, res, next) => {
  if (err.status === 400) {
    return res.status(400).json({ error: "Некорректный JSON" });
  }
  res.status(err.status || 500).json({ error: "Не удалось обработать запрос" });
});

app.listen(port, "127.0.0.1", () => {
  console.log("Сервер запущен на http://127.0.0.1:" + port);
});
