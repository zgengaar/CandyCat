
const TOTAL_LEVELS = 20;
const MOVES_PER_LEVEL = 25;
const BASE_OBJECTIVE = 300;

const desktopPositions = [
  [150, 500],
  [300, 650],
  [460, 520],
  [610, 690],
  [760, 510],
  [880, 350],
  [1030, 500],
  [1190, 350],
  [1340, 520],
  [1490, 390],
  [1610, 610],
  [1750, 450],
  [1900, 620],
  [2050, 450],
  [2180, 610],
  [2250, 350],
  [2050, 200],
  [1850, 300],
  [1650, 180],
  [1450, 290]
];

const levelsContainer = document.getElementById("levels-container");
const mapViewport = document.getElementById("map-viewport");

const pathShadow = document.getElementById("path-shadow");
const pathLine = document.getElementById("path-line");
const pathDashes = document.getElementById("path-dashes");

const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const progressMessage = document.getElementById("progress-message");

const worldIndicator = document.getElementById("world-indicator");

const previousWorldButton = document.getElementById("previous-world");
const nextWorldButton = document.getElementById("next-world");

let currentLevel = Number(localStorage.getItem("candyCatLevel")) || 1;
currentLevel = Math.max(1, Math.min(currentLevel, TOTAL_LEVELS));

let activeWorld = Math.floor((currentLevel - 1) / 5);
let selectedLevel = null;
let levelModal = null;

const worlds = [
  { name: "Pueblo Felino", start: 1, end: 5, scroll: 0 },
  { name: "Bosque de los Dulces", start: 6, end: 10, scroll: 620 },
  { name: "Reino de los Copitos", start: 11, end: 15, scroll: 1250 },
  { name: "Islas Gatunas", start: 16, end: 20, scroll: 1900 }
];

// ========================================
// ESTRELLAS Y PROGRESO
// ========================================

function getStars(level) {
  return Number(localStorage.getItem(`candyCatStars-${level}`)) || 0;
}

function getCompletedLevels() {
  let completed = 0;

  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    if (getStars(i) > 0) completed++;
  }

  return completed;
}

function createStars(amount) {
  let html = "";

  for (let i = 1; i <= 3; i++) {
    html += `<span class="${i <= amount ? "filled" : "empty"}">★</span>`;
  }

  return html;
}

function getObjective(level) {
  return BASE_OBJECTIVE + (level - 1) * 100;
}

// ========================================
// MODAL DE PREPARACIÓN
// ========================================

function createLevelModal() {
  if (levelModal) return;

  levelModal = document.createElement("div");
  levelModal.className = "level-modal-overlay";
  levelModal.setAttribute("aria-hidden", "true");

  levelModal.innerHTML = `
    <div
      class="level-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-modal-title"
    >
      <button
        class="level-modal-close"
        type="button"
        aria-label="Cerrar ventana"
      >×</button>

      <div class="level-modal-header">
        <span class="level-modal-eyebrow">PREPÁRATE PARA JUGAR</span>
        <h2 id="level-modal-title">Nivel 1</h2>
        <p class="level-modal-subtitle">
          ¡Una nueva aventura te espera!
        </p>
      </div>

      <div class="level-modal-mascot">
        <img src="assets/mochi.svg" alt="Mochi">
        <div class="mascot-speech">¡Tú puedes!</div>
      </div>

      <section class="level-objective">
        <div class="section-heading">
          <span>OBJETIVO DEL NIVEL</span>
        </div>

        <div class="objective-content">
          <div class="objective-icon">★</div>
          <div class="objective-description">
            <strong class="objective-score">300 puntos</strong>
            <span>
              Consigue esta puntuación para completar el nivel
            </span>
          </div>
        </div>
      </section>

      <div class="level-moves">
        <div class="moves-icon">↻</div>
        <div class="moves-description">
          <strong>${MOVES_PER_LEVEL} movimientos</strong>
          <span>
            Úsalos sabiamente para alcanzar tu objetivo
          </span>
        </div>
      </div>

      <section class="level-boosters">
        <div class="section-heading">
          <span>OBJETOS ESPECIALES</span>
          <small>PRÓXIMAMENTE</small>
        </div>

        <div class="booster-list">
          <div class="booster-card">
            <div class="booster-art yarn-art">✦</div>
            <strong>Bola de lana</strong>
            <small>Explosión de área</small>
            <span class="booster-status">Próximamente</span>
          </div>

          <div class="booster-card">
            <div class="booster-art fish-art">✧</div>
            <strong>Pez arcoíris</strong>
            <small>Combinación especial</small>
            <span class="booster-status">Próximamente</span>
          </div>

          <div class="booster-card">
            <div class="booster-art paw-art">✦</div>
            <strong>Huella dorada</strong>
            <small>Potenciador especial</small>
            <span class="booster-status">Próximamente</span>
          </div>
        </div>
      </section>

      <div class="level-modal-actions">
        <button class="level-back-button" type="button">
          Volver al mapa
        </button>

        <button class="level-play-button" type="button">
          ¡JUGAR! <span>➜</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(levelModal);

  levelModal.querySelector(".level-modal-close")
    .addEventListener("click", closeLevelModal);

  levelModal.querySelector(".level-back-button")
    .addEventListener("click", closeLevelModal);

  levelModal.querySelector(".level-play-button")
    .addEventListener("click", () => {
      if (selectedLevel === null) return;

      window.location.href =
        `levels/game.html?level=${selectedLevel}`;
    });

  levelModal.addEventListener("click", (event) => {
    if (event.target === levelModal) {
      closeLevelModal();
    }
  });
}

function openLevelModal(level) {
  if (level > currentLevel || level < 1) return;

  createLevelModal();
  selectedLevel = level;

  const objective = getObjective(level);

  levelModal.querySelector("#level-modal-title").textContent =
    `Nivel ${level}`;

  levelModal.querySelector(".objective-score").textContent =
    `${objective.toLocaleString("es-CL")} puntos`;

  const subtitle = levelModal.querySelector(".level-modal-subtitle");

  subtitle.textContent = getStars(level) > 0
    ? "¡Puedes volver a intentarlo y mejorar tu puntuación!"
    : "¡Una nueva aventura te espera!";

  levelModal.classList.add("visible");
  levelModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  levelModal.querySelector(".level-modal-close").focus();
}

function closeLevelModal() {
  if (!levelModal) return;

  levelModal.classList.remove("visible");
  levelModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  selectedLevel = null;
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLevelModal();
});

// ========================================
// CREAR NODOS DE NIVELES
// ========================================

function createNode(level, position) {
  const [x, y] = position;

  const unlocked = level <= currentLevel;
  const completed = getStars(level) > 0;
  const stars = getStars(level);

  const node = document.createElement("a");

  node.className = "level-node";

  if (!unlocked) {
    node.classList.add("locked");
  } else if (completed) {
    node.classList.add("completed");
  } else {
    node.classList.add("current");
  }

  node.style.left = `${x}px`;
  node.style.top = `${y}px`;

  node.href = unlocked
    ? `levels/game.html?level=${level}`
    : "#";

  node.setAttribute(
    "aria-label",
    unlocked
      ? `Abrir nivel ${level}`
      : `Nivel ${level} bloqueado`
  );

  node.addEventListener("click", (event) => {
    event.preventDefault();

    if (unlocked) {
      openLevelModal(level);
    }
  });

  const mascot = level === currentLevel
    ? `
      <div class="current-mascot">
        <img
          src="assets/mochi.svg"
          alt="Mochi"
          draggable="false"
        >
      </div>
    `
    : "";

  const lock = !unlocked
    ? `<span class="lock-icon">🔒</span>`
    : "";

  const icon = completed ? "✓" : level;

  const caption = completed
    ? "¡Completado!"
    : level === currentLevel
      ? "¡JUGAR!"
      : `Nivel ${level}`;

  node.innerHTML = `
    ${mascot}

    <div class="node-shell">
      <span class="level-number">${icon}</span>
      ${lock}
    </div>

    <div class="node-stars">
      ${createStars(stars)}
    </div>

    <div class="node-caption">
      ${caption}
    </div>
  `;

  return node;
}

// ========================================
// CAMINO
// ========================================

function createPath() {
  if (!pathShadow || !pathLine || !pathDashes) return;

  const points = desktopPositions;

  let path = `M ${points[0][0]} ${points[0][1]}`;

  for (let i = 1; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];

    const middleX = (current[0] + next[0]) / 2;
    const middleY = (current[1] + next[1]) / 2;

    path += ` Q ${current[0]} ${current[1]} ${middleX} ${middleY}`;
  }

  const last = points[points.length - 1];
  path += ` T ${last[0]} ${last[1]}`;

  pathShadow.setAttribute("d", path);
  pathLine.setAttribute("d", path);
  pathDashes.setAttribute("d", path);
}

function createLevels() {
  if (!levelsContainer) return;

  levelsContainer.innerHTML = "";

  desktopPositions.forEach((position, index) => {
    levelsContainer.appendChild(
      createNode(index + 1, position)
    );
  });
}

// ========================================
// PROGRESO
// ========================================

function updateProgress() {
  if (!progressText || !progressFill || !progressMessage) return;

  const completed = getCompletedLevels();
  const percentage = (completed / TOTAL_LEVELS) * 100;

  progressText.textContent = `${completed} / ${TOTAL_LEVELS}`;
  progressFill.style.width = `${percentage}%`;

  if (completed === 0) {
    progressMessage.textContent =
      "¡Tu aventura está por comenzar!";
  } else if (completed === TOTAL_LEVELS) {
    progressMessage.textContent =
      "¡Has conquistado CandyCat! 🏆";
  } else {
    progressMessage.textContent =
      `¡Ya completaste ${completed} niveles! 🐾`;
  }
}

// ========================================
// MUNDOS Y DESPLAZAMIENTO
// ========================================

function updateWorldIndicator() {
  if (!worldIndicator) return;

  worldIndicator.textContent = `Mundo ${activeWorld + 1} de 4`;
}

function scrollToWorld(index) {
  if (!mapViewport) return;

  activeWorld = Math.max(0, Math.min(index, worlds.length - 1));

  mapViewport.scrollTo({
    left: worlds[activeWorld].scroll,
    behavior: "smooth"
  });

  updateWorldIndicator();
}

function scrollToCurrentLevel() {
  if (!mapViewport) return;

  const position = desktopPositions[currentLevel - 1];
  if (!position) return;

  const targetX = Math.max(
    0,
    position[0] - mapViewport.clientWidth / 2
  );

  mapViewport.scrollTo({
    left: targetX,
    behavior: "smooth"
  });

  activeWorld = Math.floor((currentLevel - 1) / 5);
  updateWorldIndicator();
}

function updateWorldFromScroll() {
  if (!mapViewport) return;

  const scrollPosition = mapViewport.scrollLeft;

  let closestWorld = 0;
  let closestDistance = Infinity;

  worlds.forEach((world, index) => {
    const distance = Math.abs(scrollPosition - world.scroll);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestWorld = index;
    }
  });

  activeWorld = closestWorld;
  updateWorldIndicator();
}

// ========================================
// BOTONES DE MUNDOS
// ========================================

if (previousWorldButton) {
  previousWorldButton.addEventListener("click", () => {
    scrollToWorld(activeWorld - 1);
  });
}

if (nextWorldButton) {
  nextWorldButton.addEventListener("click", () => {
    scrollToWorld(activeWorld + 1);
  });
}

if (mapViewport) {
  mapViewport.addEventListener("scroll", updateWorldFromScroll);
}

// ========================================
// ARRASTRAR MAPA
// ========================================

let isDragging = false;
let dragStartX = 0;
let initialScroll = 0;

if (mapViewport) {
  mapViewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") return;
    if (event.target.closest(".level-node")) return;

    isDragging = true;
    dragStartX = event.clientX;
    initialScroll = mapViewport.scrollLeft;

    mapViewport.setPointerCapture(event.pointerId);
  });

  mapViewport.addEventListener("pointermove", (event) => {
    if (!isDragging) return;

    mapViewport.scrollLeft =
      initialScroll - (event.clientX - dragStartX);
  });

  mapViewport.addEventListener("pointerup", () => {
    isDragging = false;
  });

  mapViewport.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  mapViewport.addEventListener("lostpointercapture", () => {
    isDragging = false;
  });
}

// ========================================
// ACTUALIZAR MAPA
// ========================================

function refreshMap() {
  currentLevel = Number(localStorage.getItem("candyCatLevel")) || 1;

  currentLevel = Math.max(
    1,
    Math.min(currentLevel, TOTAL_LEVELS)
  );

  activeWorld = Math.floor((currentLevel - 1) / 5);

  createLevels();
  updateProgress();
  updateWorldIndicator();
}

// ========================================
// INICIALIZACIÓN
// ========================================

createPath();
refreshMap();

window.addEventListener("load", () => {
  setTimeout(scrollToCurrentLevel, 250);
});

window.addEventListener("focus", refreshMap);
