// Stellar Drift — input: keyboard and mouse, read by the world each frame.
// Keys are named for what they do, not the physical key, so the world never
// touches a key code.

export function makeInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    harvest: false,
    clicked: null,
    confirm: false,
    restart: false,
  };
}

const KEY_MAP = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  KeyE: "harvest",
};

export function bindInput(input, canvas, onConfirm, onRestart) {
  window.addEventListener("keydown", (event) => {
    const name = KEY_MAP[event.code];
    if (name) {
      input[name] = true;
      event.preventDefault();
      return;
    }
    if (event.code === "Enter" || event.code === "Space") {
      input.confirm = true;
      if (onConfirm) onConfirm();
      event.preventDefault();
      return;
    }
    if (event.code === "KeyR") {
      input.restart = true;
      if (onRestart) onRestart();
    }
  });
  window.addEventListener("keyup", (event) => {
    const name = KEY_MAP[event.code];
    if (name) input[name] = false;
  });
  canvas.addEventListener("mousedown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.clicked = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  });
  window.addEventListener("blur", () => {
    input.left = false;
    input.right = false;
    input.up = false;
    input.down = false;
    input.harvest = false;
  });
}
