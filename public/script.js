const buttons = document.querySelectorAll("nav button");
const form = document.querySelector("form");
const userId = document.querySelector("#userId");
const method = document.querySelector("#method");
const path = document.querySelector("#path");
const statusText = document.querySelector("#status");
const output = document.querySelector("pre");
let action = "single";

function updatePath() {
  path.textContent = "/api/users";
  if (action === "single") {
    path.textContent += "/" + encodeURIComponent(userId.value);
  }
}

userId.addEventListener("input", updatePath);

for (const button of buttons) {
  button.addEventListener("click", () => {
    action = button.dataset.action;
    for (const item of buttons) {
      item.setAttribute("aria-pressed", item === button);
    }
    document.querySelector("#single").hidden = action !== "single";
    userId.disabled = action !== "single";
    document.querySelector("#create").hidden = action !== "create";
    method.textContent = action === "create" ? "POST" : "GET";
    method.classList.toggle("post", action === "create");
    updatePath();
    output.textContent = "Отправьте запрос, чтобы получить ответ.";
    statusText.textContent = "";
  });
}

async function sendRequest() {
  const options = { method: method.textContent };
  if (action === "create") {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify({
      name: document.querySelector("#name").value,
      job: document.querySelector("#job").value
    });
  }

  try {
    const response = await fetch(path.textContent, options);
    const data = await response.json();
    statusText.textContent = response.status + " " + response.statusText;
    statusText.classList.toggle("error", !response.ok);
    output.textContent = JSON.stringify(data, null, 2);
    output.scrollTop = 0;
  } catch {
    statusText.textContent = "";
    output.textContent = "Не удалось получить ответ от сервера.";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendRequest();
});

sendRequest();
