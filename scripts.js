// Seleciona elementos do DOM
const form = document.querySelector(".form");

const dateInput = document.getElementById("date");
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

  item.classList.add("hour-selected");
  selectedHour = item.getAttribute("value");
});


// Atualiza a disponibilidade pelos agendamentos
function updateAvailableHours(date) {
  const allHourButtons = document.querySelectorAll(".hour");

  // Primeiro libera tudo
  allHourButtons.forEach((btn) => {
    btn.classList.add("hour-available");
    btn.classList.remove("hour-unavailable");
    btn.classList.remove("hour-selected");
  });

  // Buscar agendamentos da data escolhida
  const occupied = schedules.filter((s) => s.date === date);

  // Bloquear horários ocupados
  occupied.forEach((s) => {
    blockHour(s.time);
  });

  // Reset seleção
  selectedHour = null;
}


// Atualiza horários sempre que a data for modificada
dateInput.addEventListener("change", () => {
  updateAvailableHours(dateInput.value);
});


// Inserir agendamento na lista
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

  // Remover um item da lista
  li.querySelector(".cancel-icon").onclick = () => {
    li.remove();

    // remove do array
    schedules = schedules.filter(
      (s) => !(s.date === schedule.date && s.time === schedule.time)
    );

    // atualiza apenas o dia atual
    updateAvailableHours(dateInput.value);
  };
}


// Funções para bloquear e liberar horários
function blockHour(time) {
  const hourBtn = document.querySelector(`[value="${time}"]`);
  if (hourBtn) {
    hourBtn.classList.remove("hour-available");
    hourBtn.classList.add("hour-unavailable");
    hourBtn.classList.remove("hour-selected");
  }
}

function freeHour(time) {
  const hourBtn = document.querySelector(`[value="${time}"]`);
  if (hourBtn) {
    hourBtn.classList.add("hour-available");
    hourBtn.classList.remove("hour-unavailable");
    hourBtn.classList.remove("hour-selected");
  }
}


// Evio do formulário
form.onsubmit = (e) => {
  e.preventDefault();

  const date = dateInput.value;
  const client = clientInput.value.trim();

  if (!date || !client || !selectedHour) {
    alert("Preencha todos os campos e selecione um horário!");
    return;
  }

  const conflict = schedules.find(
    (s) => s.date === date && s.time === selectedHour
  );

  if (conflict) {
    alert("Este horário já está agendado para esse dia!");
    return;
  }

  const hourNumber = Number(selectedHour.split(":")[0]);
  const period =
    hourNumber <= 12 ? "morning" :
    hourNumber <= 18 ? "afternoon" :
    "night";

  const newSchedule = { date, client, time: selectedHour, period };
  schedules.push(newSchedule);

  addToPeriod(newSchedule);

  // Atualizar disponibilidade
  updateAvailableHours(date);

  alert("Agendamento realizado com sucesso!");

  clientInput.value = "";
  selectedHour = null;
};

