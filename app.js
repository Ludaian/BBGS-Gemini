const grid = document.getElementById("arena-grid");
const analyzeBtn = document.getElementById("analyze-btn");
const resetBtn = document.getElementById("reset-btn");
const scanBtn = document.getElementById("scan-btn");
const scanInput = document.getElementById("scan-input");
const statusCard = document.getElementById("analysis-status");
const carousel = document.getElementById("block-carousel");

const blockShapes = [
  {
    id: "1x1",
    label: "Single",
    matrix: [[1]],
  },
  {
    id: "2x2",
    label: "Square",
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  {
    id: "3x1",
    label: "Line",
    matrix: [[1, 1, 1]],
  },
  {
    id: "L",
    label: "L-Shape",
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
  },
  {
    id: "T",
    label: "T-Shape",
    matrix: [
      [1, 1, 1],
      [0, 1, 0],
    ],
  },
  {
    id: "3x3",
    label: "Mega",
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  },
];

const buildGrid = () => {
  for (let i = 0; i < 64; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    cell.addEventListener("click", () => {
      cell.classList.toggle("is-filled");
      cell.classList.remove("is-ghost");
      cell.innerHTML = "";
    });
    grid.appendChild(cell);
  }
};

const createShapeElement = (shape, size = 16) => {
  const wrapper = document.createElement("div");
  wrapper.className = "block-shape";
  wrapper.style.gridTemplateColumns = `repeat(${shape.matrix[0].length}, ${size}px)`;

  shape.matrix.forEach((row) => {
    row.forEach((cell) => {
      const block = document.createElement("span");
      block.className = "block-cell";
      if (cell === 0) {
        block.classList.add("is-empty");
      }
      wrapper.appendChild(block);
    });
  });

  return wrapper;
};

const renderCarousel = () => {
  blockShapes.forEach((shape) => {
    const item = document.createElement("div");
    item.className = "carousel__item";
    item.draggable = true;
    item.dataset.shape = shape.id;

    item.appendChild(createShapeElement(shape, 14));
    const label = document.createElement("span");
    label.textContent = shape.label;
    item.appendChild(label);

    item.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", shape.id);
    });

    item.addEventListener("click", () => {
      assignShapeToFirstAvailableSlot(shape.id);
    });

    carousel.appendChild(item);
  });
};

const assignShapeToFirstAvailableSlot = (shapeId) => {
  const slots = document.querySelectorAll(".slot");
  const emptySlot = Array.from(slots).find(
    (slot) => !slot.dataset.shape
  );
  if (emptySlot) {
    assignShapeToSlot(emptySlot, shapeId);
  }
};

const assignShapeToSlot = (slot, shapeId) => {
  const shape = blockShapes.find((item) => item.id === shapeId);
  if (!shape) return;
  slot.dataset.shape = shapeId;
  const preview = slot.querySelector(".slot__preview");
  preview.innerHTML = "";
  preview.appendChild(createShapeElement(shape, 12));
  slot.classList.remove("drag-over");
};

const enableSlotDrops = () => {
  const slots = document.querySelectorAll(".slot");
  slots.forEach((slot) => {
    slot.addEventListener("dragover", (event) => {
      event.preventDefault();
      slot.classList.add("drag-over");
    });
    slot.addEventListener("dragleave", () => {
      slot.classList.remove("drag-over");
    });
    slot.addEventListener("drop", (event) => {
      event.preventDefault();
      const shapeId = event.dataTransfer.getData("text/plain");
      assignShapeToSlot(slot, shapeId);
    });
  });
};

const clearGhosts = () => {
  grid.querySelectorAll(".cell").forEach((cell) => {
    cell.classList.remove("is-ghost");
    const label = cell.querySelector(".cell__label");
    if (label) {
      label.remove();
    }
  });
};

const markGhostMoves = () => {
  clearGhosts();
  const emptyCells = Array.from(grid.children).filter(
    (cell) => !cell.classList.contains("is-filled")
  );
  const suggestions = emptyCells.slice(0, 3);
  suggestions.forEach((cell, index) => {
    cell.classList.add("is-ghost");
    const label = document.createElement("span");
    label.className = "cell__label";
    label.textContent = String(index + 1);
    cell.appendChild(label);
  });
};

const updateStatus = (message) => {
  statusCard.querySelector("p").textContent = message;
};

const resetGrid = () => {
  grid.querySelectorAll(".cell").forEach((cell) => {
    cell.classList.remove("is-filled", "is-ghost");
    cell.innerHTML = "";
  });
  updateStatus("Grid reset. Awaiting new input.");
};

const setModeActive = (mode) => {
  document.querySelectorAll(".toggle").forEach((toggle) => {
    toggle.classList.toggle("is-active", toggle.dataset.mode === mode);
  });
};

buildGrid();
renderCarousel();
enableSlotDrops();

analyzeBtn.addEventListener("click", () => {
  markGhostMoves();
  updateStatus(
    "AI scan complete. Suggested placements marked in the arena."
  );
});

resetBtn.addEventListener("click", resetGrid);

scanBtn.addEventListener("click", () => {
  scanInput.click();
});

scanInput.addEventListener("change", (event) => {
  if (event.target.files.length > 0) {
    updateStatus("Screenshot uploaded. OCR pipeline initializing...");
  }
});

const toggles = document.querySelectorAll(".toggle");

toggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    setModeActive(toggle.dataset.mode);
    updateStatus(`Mode switched to ${toggle.dataset.mode.toUpperCase()}.`);
  });
});

setModeActive("survival");
