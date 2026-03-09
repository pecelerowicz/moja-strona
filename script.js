const schema = {
  name: "",
  email: "",
  city: ""
};

const fields = {
  name: document.getElementById("name"),
  email: document.getElementById("email"),
  city: document.getElementById("city")
};

const jsonOutput = document.getElementById("jsonOutput");
const copyBtn = document.getElementById("copyBtn");

function generateJson() {
  const result = {
    ...schema,
    name: fields.name.value,
    email: fields.email.value,
    city: fields.city.value
  };

  jsonOutput.textContent = JSON.stringify(result, null, 2);
}

Object.values(fields).forEach((input) => {
  input.addEventListener("input", generateJson);
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(jsonOutput.textContent);
    copyBtn.textContent = "Skopiowano!";
    setTimeout(() => {
      copyBtn.textContent = "Kopiuj";
    }, 1500);
  } catch (error) {
    copyBtn.textContent = "Błąd";
    setTimeout(() => {
      copyBtn.textContent = "Kopiuj";
    }, 1500);
  }
});

generateJson();