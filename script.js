document.body.classList.add("is-locked");

const pinForm = document.querySelector("#pin-form");
const pinInput = document.querySelector("#pin-input");
const pinGate = document.querySelector(".pin-gate");
const pinCard = document.querySelector(".pin-card");
const pinError = document.querySelector("#pin-error");
const pinDigits = [...document.querySelectorAll(".pin-digits span")];
const lockedSections = [
  document.querySelector(".site-header"),
  document.querySelector("main"),
  document.querySelector(".site-footer")
];

function updatePinDigits() {
  const activeIndex = pinInput.value.length;
  const isFocused = document.activeElement === pinInput;

  pinDigits.forEach((digit, index) => {
    digit.classList.toggle("is-filled", index < pinInput.value.length);
    digit.classList.toggle("is-active", isFocused && index === activeIndex);
  });
}

pinInput.addEventListener("focus", updatePinDigits);
pinInput.addEventListener("blur", updatePinDigits);

pinInput.addEventListener("input", () => {
  const numericPin = pinInput.value.replace(/\D/g, "").slice(0, 6);
  if (pinInput.value !== numericPin) pinInput.value = numericPin;
  pinError.textContent = "";
  pinCard.classList.remove("is-invalid");
  updatePinDigits();
});

pinForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (pinInput.value !== "030626") {
    pinError.textContent = "Esse PIN não é esse, meu amor. Tente mais uma vez.";
    pinCard.classList.remove("is-invalid");
    window.requestAnimationFrame(() => pinCard.classList.add("is-invalid"));
    pinInput.value = "";
    updatePinDigits();
    pinInput.focus();
    return;
  }

  document.body.classList.remove("is-locked");
  lockedSections.forEach((section) => {
    section.removeAttribute("aria-hidden");
    section.removeAttribute("inert");
  });
  pinGate.setAttribute("aria-hidden", "true");
  pinGate.setAttribute("inert", "");
  pinGate.classList.add("is-unlocking");
  window.setTimeout(() => pinGate.remove(), 600);
});

const memoryBelt = document.querySelector(".memory-belt");
const photoFiles = [
  ...Array.from({ length: 16 }, (_, index) =>
    `assets/photos/casal-${String(index + 1).padStart(2, "0")}.jpg`
  ),
  "assets/photos/casal-17.jpeg"
];

function createMemorySet() {
  const memorySet = document.createElement("div");
  memorySet.className = "memory-set";

  for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
    const column = document.createElement("div");
    const direction = columnIndex % 2 === 0 ? "column-up" : "column-down";
    column.className = `memory-column ${direction}`;
    column.setAttribute("aria-hidden", "true");

    if (columnIndex === 2) column.classList.add("column-third");
    if (columnIndex === 3) column.classList.add("column-fourth");

    const columnPhotos = photoFiles.filter((_, index) => index % 4 === columnIndex);

    columnPhotos.concat(columnPhotos[0]).forEach((photoPath) => {
      const card = document.createElement("article");
      const image = document.createElement("img");
      card.className = "memory-card";
      card.dataset.photo = photoPath.split("/").pop();
      image.src = photoPath;
      image.alt = "";
      image.loading = "eager";
      image.decoding = "async";
      card.append(image);
      column.append(card);
    });

    memorySet.append(column);
  }

  memorySet.setAttribute("aria-hidden", "true");
  return memorySet;
}

const firstMemorySet = createMemorySet();
memoryBelt.replaceChildren(firstMemorySet, firstMemorySet.cloneNode(true));

function updateColumnLoopDistances() {
  memoryBelt.querySelectorAll(".memory-column").forEach((column) => {
    const firstCard = column.querySelector(".memory-card");
    const gap = Number.parseFloat(window.getComputedStyle(column).rowGap);
    const photoCount = column.querySelectorAll(".memory-card").length - 1;
    const loopDistance = (firstCard.getBoundingClientRect().height + gap) * photoCount;
    column.style.setProperty("--column-loop-end", `${-loopDistance}px`);
  });
}

updateColumnLoopDistances();
window.addEventListener("resize", updateColumnLoopDistances);

const photoDecodes = [...firstMemorySet.querySelectorAll("img")].map((image) =>
  image.decode().catch((error) => {
    console.error(`Não foi possível carregar a foto ${image.src}.`, error);
  })
);

Promise.all(photoDecodes).then(() => {
  memoryBelt.classList.add("is-ready");
});

const envelopeButton = document.querySelector(".envelope-button");
const letterExperience = document.querySelector(".letter-experience");
const letterPaper = document.querySelector(".letter-paper");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

envelopeButton.addEventListener("click", () => {
  const isOpen = letterExperience.classList.toggle("is-open");
  envelopeButton.setAttribute("aria-expanded", String(isOpen));
  letterPaper.setAttribute("aria-hidden", String(!isOpen));
  envelopeButton.querySelector(".envelope-instruction").textContent = isOpen
    ? "Sua cartinha, escrita com amor"
    : "Toque no envelope para abrir";

  if (isOpen) {
    window.setTimeout(() => {
      letterPaper.scrollIntoView({
        behavior: motionPreference.matches ? "auto" : "smooth",
        block: "center"
      });
    }, motionPreference.matches ? 0 : 550);
  }
});
