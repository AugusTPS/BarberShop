// Seleciona elementos do DOM
const form = document.querySelector(".form");

const dateInput = document.getElementById("date"); //pega os inputs do formulário
const clientInput = document.getElementById("client");
const hoursList = document.getElementById("hours");

const periodMorning = document.getElementById("period-morning");
const periodAfternoon = document.getElementById("period-afternoon");
const periodNight = document.getElementById("period-night");

// Armazenamento temporário em lista
let schedules = [];

// Seletor de horário
let selectedHour = null;

// Captura o clique no horário selecionado
hoursList.addEventListener("click", (event) => {
  const item = event.target;

  if (!item.classList.contains("hour-available")) return;

  // Remove seleção anterior
  document.querySelectorAll(".hour-selected")
    .forEach((el) => el.classList.remove("hour-selected"));

  // Marca o novo selecionado
  item.classList.add("hour-selected");
  selectedHour = item.getAttribute("value");
});

// ----------------------
// FUNÇÃO PARA INSERIR NO PERÍODO CORRETO
// ----------------------
function addToPeriod(schedule) {
  const li = document.createElement("li");

  li.innerHTML = `
    <strong>${schedule.time}</strong>
    <span>${schedule.client}</span>
    <img src="./src/assets/cancel.svg" alt="Cancelar" class="cancel-icon" />
  `;

  if (schedule.period === "morning") {
    periodMorning.appendChild(li);
  } else if (schedule.period === "afternoon") {
    periodAfternoon.appendChild(li);
  } else {
    periodNight.appendChild(li);
  }

  // botão cancelar
  li.querySelector(".cancel-icon").onclick = () => {
    li.remove();
    schedules = schedules.filter(s =>
      !(s.date === schedule.date && s.time === schedule.time)
    );

    // liberar horário no grid
    freeHour(schedule.time);
  };
}

// ----------------------
// FUNÇÃO PARA DESABILITAR HORÁRIO
// ----------------------
function blockHour(time) {
  const hourBtn = document.querySelector(`[value="${time}"]`);
  if (hourBtn) {
    hourBtn.classList.remove("hour-available");
    hourBtn.classList.add("hour-unavailable");
  }
}

// ----------------------
// FUNÇÃO PARA LIBERAR HORÁRIO
// ----------------------
function freeHour(time) {
  const hourBtn = document.querySelector(`[value="${time}"]`);
  if (hourBtn) {
    hourBtn.classList.add("hour-available");
    hourBtn.classList.remove("hour-unavailable");
    hourBtn.classList.remove("hour-selected");
  }
}

// ----------------------
// ENVIAR FORMULÁRIO
// ----------------------
form.onsubmit = (e) => {
  e.preventDefault();

  const date = dateInput.value;
  const client = clientInput.value.trim();

  // -------- VALIDAÇÕES --------
  if (!date || !client || !selectedHour) {
    alert("Preencha todos os campos e selecione um horário!");
    return;
  }

  // verificar se horário já foi agendado
  const conflict = schedules.find(
    (s) => s.date === date && s.time === selectedHour
  );

  if (conflict) {
    alert("Este horário já está agendado para esse dia!");
    return;
  }

  // descobrir período
  const period =
    Number(selectedHour.split(":")[0]) <= 12
      ? "morning"
      : Number(selectedHour.split(":")[0]) <= 18
      ? "afternoon"
      : "night";

  // criar objeto
  const newSchedule = {
    date,
    client,
    time: selectedHour,
    period
  };

  schedules.push(newSchedule);

  // bloquear o horário
  blockHour(selectedHour);

  // enviar para a lista lateral
  addToPeriod(newSchedule);

  alert("Agendamento realizado com sucesso!");

  // limpar seleção
  clientInput.value = "";
  selectedHour = null;
  document
    .querySelectorAll(".hour-selected")
    .forEach((el) => el.classList.remove("hour-selected"));
};
