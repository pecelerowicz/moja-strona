const button = document.getElementById("helloBtn");
const message = document.getElementById("message");

button.addEventListener("click", () => {
  message.textContent = "Działa! Twoja strona ma już JavaScript 🚀";
});