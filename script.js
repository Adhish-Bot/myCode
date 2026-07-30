const gameArea = document.getElementById("gameArea");
const bucket = document.getElementById("bucket");
const bucketFace = document.getElementById("bucketFace");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startButton = document.getElementById("startButton");

const moveSpeed = 7;
const dropSpeed = 3;
const spawnInterval = 900;
const maxTime = 60;
let bucketX = 0;
let keys = {
  ArrowLeft: false,
  ArrowRight: false,
};
let drops = [];
let lastTime = 0;
let spawnTimer = 0;
let score = 0;
let timeLeft = maxTime;
let isRunning = false;
let countdownTimerId = null;
let animationFrameId = null;

function updateScore() {
  scoreDisplay.textContent = score;
  scoreDisplay.classList.remove("score-flash");
  void scoreDisplay.offsetWidth;
  scoreDisplay.classList.add("score-flash");
  window.setTimeout(() => scoreDisplay.classList.remove("score-flash"), 220);
}

function updateTimer() {
  timerDisplay.textContent = timeLeft;
}

function showBucketExpression(face) {
  bucketFace.textContent = face;
  window.clearTimeout(showBucketExpression.timeoutId);
  showBucketExpression.timeoutId = window.setTimeout(() => {
    bucketFace.textContent = "🙂";
  }, 250);
}

function moveBucket(delta) {
  if (keys.ArrowLeft) {
    bucketX -= moveSpeed * delta;
  }

  if (keys.ArrowRight) {
    bucketX += moveSpeed * delta;
  }

  const maxX = gameArea.clientWidth - bucket.offsetWidth;
  bucketX = Math.max(0, Math.min(bucketX, maxX));
  bucket.style.left = `${bucketX}px`;
}

function createDrop() {
  const type = Math.random() < 0.5 ? "clean" : "dirty";
  const drop = document.createElement("div");
  drop.className = `drop drop-${type}`;

  const size = 16;
  const x = Math.random() * Math.max(1, gameArea.clientWidth - size);
  const y = -size;

  drop.style.left = `${x}px`;
  drop.style.top = `${y}px`;

  gameArea.appendChild(drop);
  drops.push({ element: drop, x, y, size, type });
}

function updateDrops(delta) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const drop = drops[i];
    drop.y += dropSpeed * delta;
    drop.element.style.top = `${drop.y}px`;

    const bucketTop = gameArea.clientHeight - bucket.offsetHeight - 18;
    const bucketBottom = gameArea.clientHeight - 18;
    const bucketLeft = bucket.offsetLeft;
    const bucketRight = bucket.offsetLeft + bucket.offsetWidth;

    const hitBucket =
      drop.y + drop.size > bucketTop &&
      drop.y < bucketBottom &&
      drop.x + drop.size > bucketLeft &&
      drop.x < bucketRight;

    if (hitBucket) {
      if (drop.type === "clean") {
        score += 1;
        showBucketExpression("😄");
      } else {
        score = Math.max(0, score - 1);
        showBucketExpression("😦");
      }

      updateScore();
      drop.element.remove();
      drops.splice(i, 1);
      continue;
    }

    if (drop.y > gameArea.clientHeight) {
      drop.element.remove();
      drops.splice(i, 1);
    }
  }
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function showOverlay(title, message, buttonLabel) {
  overlayTitle.textContent = title;
  overlayText.innerHTML = message;
  startButton.textContent = buttonLabel;
  overlay.classList.remove("hidden");
}

function resetBucketPosition() {
  const maxX = Math.max(0, gameArea.clientWidth - bucket.offsetWidth);
  bucketX = Math.min(maxX / 2, maxX);
  bucket.style.left = `${bucketX}px`;
}

function clearDrops() {
  drops.forEach((drop) => drop.element.remove());
  drops = [];
}

function startCountdown() {
  clearTimeout(countdownTimerId);

  countdownTimerId = window.setTimeout(function tick() {
    if (!isRunning) {
      return;
    }

    timeLeft -= 1;
    updateTimer();

    if (timeLeft <= 0) {
      timeLeft = 0;
      updateTimer();
      endGame();
      return;
    }

    countdownTimerId = window.setTimeout(tick, 1000);
  }, 1000);
}

function endGame() {
  isRunning = false;
  clearTimeout(countdownTimerId);
  bucketFace.textContent = "😴";
  showOverlay(
    "GAME OVER",
    `<strong>Final Score</strong><br>${score}<br><br>Every drop counts. Thank you for supporting clean water.`,
    "Play Again"
  );
}

function animate(timestamp) {
  if (!isRunning) {
    return;
  }

  if (!lastTime) {
    lastTime = timestamp;
  }

  const delta = (timestamp - lastTime) / 16.67;
  lastTime = timestamp;

  moveBucket(delta);

  spawnTimer += delta * 16.67;
  if (spawnTimer >= spawnInterval) {
    createDrop();
    spawnTimer = 0;
  }

  updateDrops(delta);
  animationFrameId = window.requestAnimationFrame(animate);
}

function startGame() {
  timeLeft = maxTime;
  score = 0;
  isRunning = true;
  spawnTimer = 0;
  lastTime = 0;
  clearDrops();
  updateScore();
  updateTimer();
  resetBucketPosition();
  bucketFace.textContent = "🙂";
  hideOverlay();
  clearTimeout(countdownTimerId);
  if (animationFrameId) {
    window.cancelAnimationFrame(animationFrameId);
  }
  startCountdown();
  animationFrameId = window.requestAnimationFrame(animate);
}

function handleKeyDown(event) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    keys[event.key] = true;
    event.preventDefault();
  }
}

function handleKeyUp(event) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    keys[event.key] = false;
  }
}

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
window.addEventListener("resize", resetBucketPosition);
startButton.addEventListener("click", startGame);

updateScore();
updateTimer();
resetBucketPosition();
showOverlay("Ready to Play?", "Catch as many drops as you can before the timer runs out.", "Start Game");
