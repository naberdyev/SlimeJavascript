var KEY_A = 65;
var KEY_D = 68;
var KEY_W = 87;

var KEY_SPACE = 32;

var KEY_LEFT  = 37;
var KEY_UP    = 38;
var KEY_RIGHT = 39;
var KEY_DOWN  = 40;
var KEY_ESC   = 27;

var CODE_TO_KEY = {
  KeyA: KEY_A,
  KeyD: KEY_D,
  KeyW: KEY_W,
  Space: KEY_SPACE,
  ArrowLeft: KEY_LEFT,
  ArrowUp: KEY_UP,
  ArrowRight: KEY_RIGHT,
  ArrowDown: KEY_DOWN,
  Escape: KEY_ESC
};

var keysDown = {};

function resolveKeyCode(e) {
  if (e.code && Object.prototype.hasOwnProperty.call(CODE_TO_KEY, e.code)) {
    return CODE_TO_KEY[e.code];
  }
  return e.keyCode || e.which;
}

function isFormControl(target) {
  if (!target || !target.tagName) return false;
  var tag = target.tagName.toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON";
}

function clearKeysDown() {
  keysDown = {};
}

window.addEventListener("keydown", function(e) {
  var key = resolveKeyCode(e);
  if (key === KEY_ESC) {
    if (!e.repeat && typeof escapeKeyDown === "function") {
      e.preventDefault();
      escapeKeyDown();
    }
    return;
  }
  var interactive = isFormControl(e.target);
  if (!interactive && (key === KEY_SPACE || key === KEY_LEFT || key === KEY_UP || key === KEY_RIGHT || key === KEY_DOWN)) {
    e.preventDefault();
  }
  if (key === KEY_SPACE) {
    if (!interactive && !e.repeat && typeof spaceKeyDown === "function") {
      spaceKeyDown();
    }
  } else if (key) {
    keysDown[key] = true;
  }
}, false);

window.addEventListener("keyup", function(e) {
  var key = resolveKeyCode(e);
  if (key && key !== KEY_SPACE && key !== KEY_ESC) {
    keysDown[key] = false;
  }
}, false);

window.addEventListener("blur", clearKeysDown, false);

document.addEventListener("visibilitychange", function() {
  if (document.hidden) {
    clearKeysDown();
  }
}, false);
