
const SIZE = 8;

const cats = ["white", "orange", "black", "gray", "calico", "pink"];

const catNames = {
  white: "Nube",
  orange: "Michi",
  black: "Sombra",
  gray: "Humo",
  calico: "Canela",
  pink: "Fresa"
};

const params = new URLSearchParams(window.location.search);
const level = Math.max(1, Number(params.get("level")) || 1);

const goal = 300 + (level - 1) * 100;
const startingMoves = 25;

let board = [];
let score = 0;
let moves = startingMoves;
let selected = null;
let busy = false;
let finished = false;

let swapAnimation = [];
let matchedTiles = new Set();
let fallingTiles = new Set();

const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const movesElement = document.getElementById("moves");
const goalElement = document.getElementById("goal");
const levelLabel = document.getElementById("levelLabel");
const progressFill = document.getElementById("progressFill");

const overlay = document.getElementById("resultOverlay");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const resultScore = document.getElementById("resultScore");
const resultButton = document.getElementById("resultButton");
const mapButton = document.getElementById("mapButton");

levelLabel.textContent = "Nivel " + level;
goalElement.textContent = goal;


// ==========================================
// ILUSTRACIONES DE LOS GATITOS
// ==========================================

function catSVG(type) {
  const designs = {
    white: {
      fur: "#fff8f0",
      shadow: "#e9c8d0",
      inner: "#ffb5c9",
      belly: "#ffffff",
      eyes: `<circle cx="39" cy="49" r="4" fill="#49313c"/>
                   <circle cx="61" cy="49" r="4" fill="#49313c"/>`,
      accessory: `
                <path d="M65 22 C52 9 49 24 61 29 C48 36 62 43 70 29 C82 37 87 21 72 21 Z"
                    fill="#ff79a8" stroke="#b94d79" stroke-width="2"/>
                <circle cx="67" cy="27" r="3" fill="#ffe5ee"/>`
    },

    orange: {
      fur: "#f6a342",
      shadow: "#d87830",
      inner: "#ffd0a0",
      belly: "#fff0d9",
      eyes: `<path d="M34 49 Q39 43 44 49 M56 49 Q61 43 66 49"
                    fill="none" stroke="#59382b" stroke-width="3" stroke-linecap="round"/>`,
      accessory: `
                <path d="M35 25 L43 17 L48 28 M55 28 L62 17 L69 26"
                    fill="none" stroke="#bd642d" stroke-width="4" stroke-linecap="round"/>`
    },

    black: {
      fur: "#48404f",
      shadow: "#292433",
      inner: "#aa829c",
      belly: "#76677b",
      eyes: `<circle cx="39" cy="49" r="4" fill="#ffd66d"/>
                   <circle cx="61" cy="49" r="4" fill="#ffd66d"/>`,
      accessory: `
                <path d="M50 67 L44 75 L50 80 L56 75 Z"
                    fill="#ffd45f" stroke="#b78b32" stroke-width="2"/>
                <path d="M50 58 L50 66" stroke="#f6d47b" stroke-width="3"/>`
    },

    gray: {
      fur: "#a9a8bb",
      shadow: "#77778e",
      inner: "#e8b8ca",
      belly: "#e6e6f2",
      eyes: `<path d="M34 49 Q39 44 44 49 M56 49 Q61 44 66 49"
                    fill="none" stroke="#48465b" stroke-width="3" stroke-linecap="round"/>`,
      accessory: `
                <path d="M31 69 Q50 79 69 69 L65 83 Q50 92 35 83 Z"
                    fill="#75c8ed" stroke="#478cac" stroke-width="2"/>`
    },

    calico: {
      fur: "#fff2dd",
      shadow: "#d9b99c",
      inner: "#ffb5c9",
      belly: "#ffffff",
      eyes: `<circle cx="39" cy="49" r="4" fill="#49313c"/>
                   <circle cx="61" cy="49" r="4" fill="#49313c"/>`,
      accessory: `
                <path d="M25 27 Q31 9 46 23 Q39 34 25 27"
                    fill="#9b644c"/>
                <path d="M63 24 Q77 11 80 29 Q69 35 63 24"
                    fill="#9b644c"/>
                <circle cx="72" cy="20" r="6" fill="#ff8eb5"/>
                <circle cx="72" cy="20" r="2" fill="#fff4a8"/>`
    },

    pink: {
      fur: "#ffabc9",
      shadow: "#e477a5",
      inner: "#ffdaea",
      belly: "#fff0f6",
      eyes: `<circle cx="39" cy="49" r="4" fill="#713c57"/>
                   <circle cx="61" cy="49" r="4" fill="#713c57"/>`,
      accessory: `
                <path d="M39 23 L44 12 L51 22 L59 12 L64 23 Z"
                    fill="#ffda70" stroke="#c48a39" stroke-width="2"/>
                <circle cx="51" cy="20" r="3" fill="#fff5b4"/>`
    }
  };

  const cat = designs[type] || designs.white;

  return `
    <svg class="cat-art" viewBox="0 0 100 100"
         xmlns="http://www.w3.org/2000/svg"
         role="img" aria-label="Gatito ${catNames[type]}">

        <path d="M22 39 L24 13 Q25 8 31 14 L43 30
                 M57 30 L70 14 Q76 8 77 15 L79 39"
            fill="${cat.fur}" stroke="${cat.shadow}"
            stroke-width="4" stroke-linejoin="round"/>

        <path d="M29 27 L29 19 L37 30
                 M63 30 L72 19 L72 28"
            fill="${cat.inner}"/>

        <path d="M70 76 Q94 74 88 55 Q85 48 80 56"
            fill="none" stroke="${cat.shadow}"
            stroke-width="10" stroke-linecap="round"/>

        <path d="M70 76 Q94 74 88 55"
            fill="none" stroke="${cat.fur}"
            stroke-width="7" stroke-linecap="round"/>

        <ellipse cx="50" cy="75" rx="26" ry="20"
            fill="${cat.fur}" stroke="${cat.shadow}" stroke-width="3"/>

        <ellipse cx="50" cy="78" rx="14" ry="12"
            fill="${cat.belly}"/>

        <ellipse cx="37" cy="87" rx="10" ry="6"
            fill="${cat.fur}" stroke="${cat.shadow}" stroke-width="2"/>

        <ellipse cx="63" cy="87" rx="10" ry="6"
            fill="${cat.fur}" stroke="${cat.shadow}" stroke-width="2"/>

        <circle cx="50" cy="43" r="31"
            fill="${cat.fur}" stroke="${cat.shadow}" stroke-width="3"/>

        ${cat.accessory}
        ${cat.eyes}

        <path d="M46 57 Q50 53 54 57 L50 61 Z"
            fill="#e987a7"/>

        <path d="M50 61 Q45 68 41 63 M50 61 Q55 68 59 63"
            fill="none" stroke="#754b59"
            stroke-width="2" stroke-linecap="round"/>

        <ellipse cx="29" cy="59" rx="6" ry="3"
            fill="#ff9fb7" opacity=".65"/>

        <ellipse cx="71" cy="59" rx="6" ry="3"
            fill="#ff9fb7" opacity=".65"/>

        <circle cx="30" cy="37" r="3"
            fill="#ffffff" opacity=".8"/>
    </svg>`;
}


// ==========================================
// CREACIÓN DEL TABLERO
// ==========================================

function randomCat() {
  return cats[Math.floor(Math.random() * cats.length)];
}

function createsMatch(index, cat) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;

  if (
    col >= 2 &&
    board[index - 1] === cat &&
    board[index - 2] === cat
  ) {
    return true;
  }

  if (
    row >= 2 &&
    board[index - SIZE] === cat &&
    board[index - SIZE * 2] === cat
  ) {
    return true;
  }

  return false;
}

function createBoard() {
  board = [];

  for (let i = 0; i < SIZE * SIZE; i++) {
    let cat;

    do {
      cat = randomCat();
    } while (createsMatch(i, cat));

    board.push(cat);
  }

  render();
}


// ==========================================
// DIBUJAR TABLERO Y ANIMACIONES
// ==========================================

function render() {
  boardElement.innerHTML = "";

  board.forEach((cat, index) => {
    const tile = document.createElement("button");

    tile.className = "tile";
    tile.type = "button";
    tile.disabled = busy || finished || !cat;

    if (cat) {
      tile.innerHTML = catSVG(cat);
      tile.setAttribute("aria-label", catNames[cat]);
      tile.title = catNames[cat];
    }

    if (selected === index) {
      tile.classList.add("selected");
    }

    if (swapAnimation.includes(index)) {
      tile.classList.add("tile-swapping");
    }

    if (matchedTiles.has(index)) {
      tile.classList.add("matched");
    }

    if (fallingTiles.has(index)) {
      tile.classList.add("cat-falling");
    }

    tile.addEventListener("click", () => tap(index));

    boardElement.appendChild(tile);
  });

  updateStats();
}


// ==========================================
// ESTADÍSTICAS
// ==========================================

function updateStats() {
  scoreElement.textContent = score;
  movesElement.textContent = moves;

  const percentage = Math.min(100, (score / goal) * 100);
  progressFill.style.width = percentage + "%";
}


// ==========================================
// MOVIMIENTO DE GATITOS
// ==========================================

function adjacent(a, b) {
  const rowA = Math.floor(a / SIZE);
  const colA = a % SIZE;

  const rowB = Math.floor(b / SIZE);
  const colB = b % SIZE;

  return Math.abs(rowA - rowB) +
    Math.abs(colA - colB) === 1;
}

function swap(a, b) {
  const temp = board[a];
  board[a] = board[b];
  board[b] = temp;
}


async function tap(index) {
  if (busy || finished) return;

  if (selected === null) {
    selected = index;
    render();
    return;
  }

  if (selected === index) {
    selected = null;
    render();
    return;
  }

  if (!adjacent(selected, index)) {
    selected = index;
    render();
    return;
  }

  const first = selected;
  selected = null;

  swap(first, index);

  const matches = findMatches();

  // Movimiento inválido
  if (matches.size === 0) {
    busy = true;

    // Mostrar el intento de intercambio
    swapAnimation = [first, index];
    render();

    await wait(320);

    // Regresar los gatitos a sus posiciones originales
    swap(first, index);

    swapAnimation = [];

    render();

    // Aplicar animación de rechazo
    const tiles = boardElement.querySelectorAll(".tile");

    tiles[first].classList.add("invalid-move");
    tiles[index].classList.add("invalid-move");

    await wait(650);

    busy = false;
    render();

    return;
  }

  busy = true;
  moves--;

  swapAnimation = [first, index];
  render();

  await wait(650);

  swapAnimation = [];
  render();

  await resolveMatches();

  busy = false;
  render();

  checkEnd();
}

// ==========================================
// DETECTAR COMBINACIONES
// ==========================================

function findMatches() {
  const matches = new Set();

  // Horizontales
  for (let row = 0; row < SIZE; row++) {
    let col = 0;

    while (col < SIZE) {
      const index = row * SIZE + col;
      const cat = board[index];

      if (!cat) {
        col++;
        continue;
      }

      let end = col + 1;

      while (
        end < SIZE &&
        board[row * SIZE + end] === cat
        ) {
        end++;
      }

      if (end - col >= 3) {
        for (let c = col; c < end; c++) {
          matches.add(row * SIZE + c);
        }
      }

      col = end;
    }
  }

  // Verticales
  for (let col = 0; col < SIZE; col++) {
    let row = 0;

    while (row < SIZE) {
      const index = row * SIZE + col;
      const cat = board[index];

      if (!cat) {
        row++;
        continue;
      }

      let end = row + 1;

      while (
        end < SIZE &&
        board[end * SIZE + col] === cat
        ) {
        end++;
      }

      if (end - row >= 3) {
        for (let r = row; r < end; r++) {
          matches.add(r * SIZE + col);
        }
      }

      row = end;
    }
  }

  return matches;
}


// ==========================================
// ELIMINAR, ANIMAR Y RELLENAR
// ==========================================

async function resolveMatches() {
  let matches = findMatches();

  while (matches.size > 0) {
    score += matches.size * 10;
    updateStats();

    // Animación de desaparición
    matchedTiles = new Set(matches);

    render();
    await wait(750);

    // Eliminar gatitos combinados
    matches.forEach(index => {
      board[index] = null;
    });

    matchedTiles.clear();

    render();
    await wait(180);

    // Gravedad y relleno
    for (let col = 0; col < SIZE; col++) {
      const remaining = [];

      for (let row = SIZE - 1; row >= 0; row--) {
        const cat = board[row * SIZE + col];

        if (cat !== null) {
          remaining.push(cat);
        }
      }

      for (let row = SIZE - 1; row >= 0; row--) {
        const position = row * SIZE + col;

        board[position] =
          remaining[SIZE - 1 - row] || randomCat();
      }
    }

    // Animación de caída
    fallingTiles = new Set(
      board
        .map((cat, index) => cat ? index : null)
        .filter(index => index !== null)
    );

    render();
    await wait(750);

    fallingTiles.clear();
    render();

    await wait(180);

    matches = findMatches();
  }
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


// ==========================================
// VICTORIA Y DERROTA
// ==========================================

function checkEnd() {
  if (score >= goal) {
    winLevel();
  } else if (moves <= 0) {
    loseLevel();
  }
}

function winLevel() {
  finished = true;

  const savedLevel =
    Number(localStorage.getItem("candyCatLevel")) || 1;

  let stars = 1;

  if (score >= goal * 2) {
    stars = 3;
  } else if (score >= goal * 1.5) {
    stars = 2;
  }

  const previousStars =
    Number(localStorage.getItem("candyCatStars-" + level)) || 0;

  if (stars > previousStars) {
    localStorage.setItem("candyCatStars-" + level, stars);
  }

  if (level >= savedLevel) {
    localStorage.setItem("candyCatLevel", level + 1);
  }

  resultIcon.textContent = "🏆";
  resultTitle.textContent = "¡Nivel completado!";
  resultMessage.textContent =
    "¡Has conseguido superar el nivel " + level + "!";

  resultScore.textContent =
    "⭐".repeat(stars) + " " + score + " puntos";

  resultButton.textContent = "Volver al mapa";
  resultButton.style.display = "block";

  resultButton.onclick = () => {
    window.location.href = "../index.html";
  };

  overlay.classList.add("show");
}

function loseLevel() {
  finished = true;

  resultIcon.textContent = "😿";
  resultTitle.textContent = "¡Casi lo consigues!";
  resultMessage.textContent =
    "Te has quedado sin movimientos. ¡Inténtalo otra vez!";

  resultScore.textContent = score + " puntos";

  resultButton.textContent = "Reintentar";
  resultButton.style.display = "block";

  resultButton.onclick = () => {
    window.location.reload();
  };

  overlay.classList.add("show");
}


// ==========================================
// VOLVER AL MAPA
// ==========================================

mapButton.addEventListener("click", () => {
  window.location.href = "../index.html";
});


// ==========================================
// INICIAR PARTIDA
// ==========================================

createBoard();
