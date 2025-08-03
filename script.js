// --- Game Setup ---
const board = document.getElementById('game-board')
const scoreDisplay = document.getElementById('score')

// Get all modals and buttons
const startModal = document.getElementById('startModal')
const gameOverModal = document.getElementById('gameOverModal')
const startGameBtn = document.getElementById('startGameBtn')
const playAgainBtn = document.getElementById('playAgainBtn')

const finalScoreDisplay = document.getElementById('finalScore')
const rewardContainer = document.getElementById('reward-container')
const rewardCodeDisplay = document.getElementById('rewardCode')

const gridSizeX = 15
const gridSizeY = 10
let snake, food, direction, score, gameOver, gameInterval

// This flag prevents changing direction multiple times before the snake moves.
let changingDirection = false

// --- Game Logic ---

/**
 * Initializes or resets the game state.
 */
function setupGame() {
  snake = [{ x: 8, y: 5 }] // Start in the middle
  food = generateFood()
  direction = 'right'
  score = 0
  gameOver = false
  changingDirection = false // Reset flag on new game
  scoreDisplay.textContent = score
  gameOverModal.style.display = 'none' // Ensure game over modal is hidden
  rewardContainer.classList.add('hidden')
  clearInterval(gameInterval)
  gameInterval = setInterval(gameLoop, 150)
}

/**
 * The main loop of the game, called repeatedly by setInterval.
 */
function gameLoop() {
  if (gameOver) return

  changingDirection = false
  moveSnake()
  checkCollision()
  draw()
}

/**
 * Renders the snake and food on the game board.
 */
function draw() {
  board.innerHTML = '' // Clear previous state
  drawElement(food, 'food')
  snake.forEach((segment) => drawElement(segment, 'snake'))
}

/**
 * Creates and appends a div element for the snake or food.
 * @param {{x: number, y: number}} position - The grid position of the element.
 * @param {string} className - The CSS class ('snake' or 'food').
 */
function drawElement(position, className) {
  const element = document.createElement('div')
  element.style.gridRowStart = position.y
  element.style.gridColumnStart = position.x
  element.classList.add(className)
  board.appendChild(element)
}

/**
 * --- NEW: Shows a "+2" animation on the board ---
 * @param {{x: number, y: number}} position - The position to show the text.
 */
function showPointAnimation(position) {
  const pointText = document.createElement('div')
  pointText.innerText = '+2'
  pointText.classList.add('point-text')
  pointText.style.gridRowStart = position.y
  pointText.style.gridColumnStart = position.x
  board.appendChild(pointText)

  // Remove the element after the animation is finished (1000ms = 1s)
  setTimeout(() => {
    pointText.remove()
  }, 1000)
}

/**
 * Updates the snake's position based on the current direction.
 */
function moveSnake() {
  const head = { ...snake[0] } // Copy the head
  switch (direction) {
    case 'up':
      head.y--
      break
    case 'down':
      head.y++
      break
    case 'left':
      head.x--
      break
    case 'right':
      head.x++
      break
  }
  snake.unshift(head) // Add new head

  // Check for food consumption
  if (head.x === food.x && head.y === food.y) {
    score += 2
    scoreDisplay.textContent = score
    showPointAnimation(food) // --- UPDATED: Trigger animation ---
    food = generateFood()
  } else {
    snake.pop() // Remove tail if no food was eaten
  }
}

/**
 * Checks for collisions with walls or the snake's own body.
 */
function checkCollision() {
  const head = snake[0]

  // Wall collision
  if (head.x < 1 || head.x > gridSizeX || head.y < 1 || head.y > gridSizeY) {
    endGame()
    return
  }

  // Self collision
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      endGame()
      return
    }
  }
}

/**
 * Generates a new food item at a random position, avoiding the snake.
 * @returns {{x: number, y: number}} The position of the new food.
 */
function generateFood() {
  let newFoodPosition
  do {
    newFoodPosition = {
      x: Math.floor(Math.random() * gridSizeX) + 1,
      y: Math.floor(Math.random() * gridSizeY) + 1,
    }
  } while (
    snake &&
    snake.some(
      (segment) =>
        segment.x === newFoodPosition.x && segment.y === newFoodPosition.y
    )
  )
  return newFoodPosition
}

/**
 * Generates a random 8-character alphanumeric code.
 * @returns {string} The generated code.
 */
function generateRewardCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  // --- UPDATED: Convert the final code to uppercase ---
  return code.toUpperCase()
}

/**
 * Handles the end of the game, displays the modal and potential reward.
 */
function endGame() {
  gameOver = true
  clearInterval(gameInterval)
  finalScoreDisplay.textContent = `FINAL SCORE: ${score}`

  if (score >= 10) {
    const code = generateRewardCode()
    rewardCodeDisplay.textContent = code
    rewardContainer.classList.remove('hidden')
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } })
  }

  gameOverModal.style.display = 'flex'
}

/**
 * Changes the snake's direction based on keyboard input.
 * @param {KeyboardEvent} e - The keyboard event.
 */
function changeDirection(e) {
  if (changingDirection) return
  changingDirection = true

  const key = e.key
  const goingUp = direction === 'up'
  const goingDown = direction === 'down'
  const goingLeft = direction === 'left'
  const goingRight = direction === 'right'

  if ((key === 'ArrowUp' || key.toLowerCase() === 'w') && !goingDown) {
    direction = 'up'
  } else if ((key === 'ArrowDown' || key.toLowerCase() === 's') && !goingUp) {
    direction = 'down'
  } else if (
    (key === 'ArrowLeft' || key.toLowerCase() === 'a') &&
    !goingRight
  ) {
    direction = 'left'
  } else if (
    (key === 'ArrowRight' || key.toLowerCase() === 'd') &&
    !goingLeft
  ) {
    direction = 'right'
  }
}

// --- Event Listeners ---
document.addEventListener('keydown', changeDirection)

startGameBtn.addEventListener('click', () => {
  startModal.style.display = 'none'
  setupGame()
})

playAgainBtn.addEventListener('click', setupGame)

// Touch controls listeners
document.getElementById('btn-up').addEventListener('click', () => {
  if (direction !== 'down') direction = 'up'
})
document.getElementById('btn-down').addEventListener('click', () => {
  if (direction !== 'up') direction = 'down'
})
document.getElementById('btn-left').addEventListener('click', () => {
  if (direction !== 'right') direction = 'left'
})
document.getElementById('btn-right').addEventListener('click', () => {
  if (direction !== 'left') direction = 'right'
})
