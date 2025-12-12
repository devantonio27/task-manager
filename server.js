const http = require("http");
const path = require("path");
const { URL } = require("url");

const port = 3002;
const tasks = [];

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  console.log(`Requisição recebida: ${req.method} ${pathname}`);

  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && pathname === "/tasks") {
    res.statusCode = 200;
    return res.end(JSON.stringify(tasks));
  }

  if (req.method === "POST" && pathname === "/tasks") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const newTask = JSON.parse(body);
      newTask.id = tasks.length + 1;

      tasks.push(newTask);
      res.statusCode = 201;
      res.end(JSON.stringify(newTask));
    });

    return;
  }

  if (req.method === "PUT" && pathname.startsWith("/tasks/")) {
    const id = parseInt(pathname.split("/")[2]);

    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const updatedTask = JSON.parse(body);
      const index = tasks.findIndex((task) => task.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "Tarefa não encontrada" }));
      }

      tasks[index] = { ...tasks[index], ...updatedTask, id };

      res.statusCode = 200;
      res.end(JSON.stringify(tasks[index]));
    });

    return;
  }

  if (req.method === "DELETE" && pathname.startsWith("/tasks/")) {
    const id = parseInt(pathname.split("/")[2]);

    const index = tasks.findIndex((task) => task.id === id);

    if (index === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "Tarefa não encontrada" }));
    }

    const deleted = tasks.splice(index, 1)[0];

    res.statusCode = 200;
    return res.end(JSON.stringify(deleted));
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ message: "Rota não encontrada" }));
});

server.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
