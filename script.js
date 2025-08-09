const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const roadWidth = 240;
const roadX = (canvas.width - roadWidth) / 2;
const laneCount = 3;
const laneWidth = roadWidth / laneCount;
const chickenSize = 36;
const carWidth = 46;
const carHeight = 70;
const carColors = ['#e63946','#f1c40f','#00b4d8','#e67e22','#6a4c93'];
const fps = 60;

let chicken, cars, score, gameOver, animationId;

function initGame() {
  chicken = {
    x: roadX + laneWidth * 1 + (laneWidth - chickenSize)/2,
    y: canvas.height - chickenSize - 16,
    lane: 1,
    size: chickenSize
  };
  cars = [];
  score = 0;
  gameOver = false;
  document.getElementById('game-over').classList.add('hidden');
  spawnCar();
  if (animationId) cancelAnimationFrame(animationId);
  gameLoop();
}

function drawRoad() {
  // Road
  ctx.fillStyle = '#656565';
  ctx.fillRect(roadX, 0, roadWidth, canvas.height);

  // Road lines
  for (let i = 1; i < laneCount; i++) {
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([16, 16]);
    ctx.beginPath();
    ctx.moveTo(roadX + i * laneWidth, 0);
    ctx.lineTo(roadX + i * laneWidth, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawChicken() {
  // Chicken body (circle)
  ctx.fillStyle = '#faf3dd';
  ctx.beginPath();
  ctx.arc(chicken.x + chicken.size/2, chicken.y + chicken.size/2, chicken.size/2, 0, 2 * Math.PI);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(chicken.x + chicken.size/2 - 7, chicken.y + chicken.size/2 - 3, 2, 0, 2 * Math.PI);
  ctx.arc(chicken.x + chicken.size/2 + 7, chicken.y + chicken.size/2 - 3, 2, 0, 2 * Math.PI);
  ctx.fill();

  // Beak
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.moveTo(chicken.x + chicken.size/2, chicken.y + chicken.size/2 + 4);
  ctx.lineTo(chicken.x + chicken.size/2 - 4, chicken.y + chicken.size/2 + 12);
  ctx.lineTo(chicken.x + chicken.size/2 + 4, chicken.y + chicken.size/2 + 12);
  ctx.closePath();
  ctx.fill();

  // Comb
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(chicken.x + chicken.size/2 - 6, chicken.y + chicken.size/2 - 13, 5, 0, 2 * Math.PI);
  ctx.arc(chicken.x + chicken.size/2, chicken.y + chicken.size/2 - 16, 4, 0, 2 * Math.PI);
  ctx.arc(chicken.x + chicken.size/2 + 6, chicken.y + chicken.size/2 - 13, 3, 0, 2 * Math.PI);
  ctx.fill();
}

function drawCars() {
  cars.forEach(car => {
    ctx.fillStyle = car.color;
    ctx.fillRect(car.x, car.y, carWidth, carHeight);
    // windows
    ctx.fillStyle = '#d2f6ff';
    ctx.fillRect(car.x + 8, car.y + 12, carWidth - 16, 20);
    // wheels
    ctx.fillStyle = '#333';
    ctx.fillRect(car.x + 4, car.y + 4, 8, 8);
    ctx.fillRect(car.x + carWidth - 12, car.y + 4, 8, 8);
    ctx.fillRect(car.x + 4, car.y + carHeight - 12, 8, 8);
    ctx.fillRect(car.x + carWidth - 12, car.y + carHeight - 12, 8, 8);
  });
}

function drawScore() {
  ctx.fillStyle = '#222';
  ctx.font = 'bold 24px Arial';
  ctx.fillText(`Score: ${score}`, 18, 34);
}

function spawnCar() {
  const lane = Math.floor(Math.random() * laneCount);
  const x = roadX + lane * laneWidth + (laneWidth - carWidth)/2;
  const y = -carHeight - Math.random() * 140;
  const speed = 3.5 + Math.random() * 1.5 + Math.min(score/10, 2.5);
  const color = carColors[Math.floor(Math.random()*carColors.length)];
  cars.push({ x, y, lane, speed, color });
}

function updateCars() {
  cars.forEach(car => {
    car.y += car.speed;
  });
  // Remove off-screen cars
  for (let i = cars.length-1; i >= 0; i--) {
    if (cars[i].y > canvas.height + 10) {
      cars.splice(i, 1);
      // spawn new car
      spawnCar();
    }
  }
}

function checkCollisions() {
  for (const car of cars) {
    if (car.lane === chicken.lane) {
      // AABB collision
      if (
        chicken.y < car.y + carHeight &&
        chicken.y + chicken.size > car.y &&
        chicken.x < car.x + carWidth &&
        chicken.x + chicken.size > car.x
      ) {
        return true;
      }
    }
  }
  return false;
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoad();
  drawChicken();
  drawCars();
  drawScore();

  updateCars();

  if (checkCollisions()) {
    endGame();
    return;
  }

  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  gameOver = true;
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1.0;
  document.getElementById('score').textContent = `Your score: ${score}`;
  document.getElementById('game-over').classList.remove('hidden');
}

function moveChicken(dir) {
  if (gameOver) return;
  switch(dir) {
    case 'left':
      if (chicken.lane > 0) {
        chicken.lane--;
        chicken.x = roadX + chicken.lane * laneWidth + (laneWidth - chickenSize)/2;
      }
      break;
    case 'right':
      if (chicken.lane < laneCount - 1) {
        chicken.lane++;
        chicken.x = roadX + chicken.lane * laneWidth + (laneWidth - chickenSize)/2;
      }
      break;
    case 'up':
      if (chicken.y > 0) {
        chicken.y -= 40;
        score++;
        if (chicken.y < 0) {
          chicken.y = 0;
        }
      }
      break;
    case 'down':
      if (chicken.y < canvas.height - chicken.size - 16) {
        chicken.y += 40;
        score = Math.max(score-1, 0);
      }
      break;
  }
}

document.addEventListener('keydown', e => {
  if (gameOver) return;
  if (e.key === 'ArrowLeft') moveChicken('left');
  else if (e.key === 'ArrowRight') moveChicken('right');
  else if (e.key === 'ArrowUp') moveChicken('up');
  else if (e.key === 'ArrowDown') moveChicken('down');
});

document.getElementById('restart-btn').onclick = initGame;

// Mobile swipe support
let touchStartY = null, touchStartX = null;
canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 1) {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }
});
canvas.addEventListener('touchend', e => {
  if (touchStartY === null || touchStartX === null) return;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30) moveChicken('right');
    else if (dx < -30) moveChicken('left');
  } else {
    if (dy < -30) moveChicken('up');
    else if (dy > 30) moveChicken('down');
  }
  touchStartY = null;
  touchStartX = null;
});

initGame();