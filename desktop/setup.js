const form = document.querySelector("form");
const field = form.querySelector("input");
const message = form.querySelector("[role=alert]");
const submit = form.querySelector("button");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  submit.disabled = true;
  try { await window.desktopSetup.connect(field.value); }
  catch {
    message.textContent = "Укажите адрес сайта с https://, без пути после домена.";
    submit.disabled = false;
  }
});
