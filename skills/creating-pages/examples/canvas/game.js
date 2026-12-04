// A small canvas game, written the way a canvas page in a pages artifact should be: the canvas is
// sized to the frame at the screen's pixel ratio, one loop advances the state by elapsed time and
// draws it, the loop stops while the page is hidden, the colors come from Amp's tokens, and
// nothing moves until the reader starts it.
const canvas = document.getElementById('game')
const context = canvas.getContext('2d')
const startButton = document.getElementById('start')
const scoreLabel = document.getElementById('score')
const bestLabel = document.getElementById('best')

// All sizes are in CSS pixels; `fit` scales the drawing to the screen's pixels.
const view = { width: 0, height: 0 }
const state = { running: false, x: 0, y: 0, vx: 0, vy: 0, paddle: 0, score: 0, best: 0 }
const keys = new Set()
const PADDLE = { width: 96, height: 10, inset: 28, speed: 620 }
const BALL = 8
let colors = readColors()

// A token's value is text such as `light-dark(#18181b, #ececee)`, which a canvas cannot paint
// with. Setting it as an element's color and reading that color back gives the color in use.
function readColors() {
	const probe = document.createElement('span')
	document.body.append(probe)
	const color = (token) => {
		probe.style.color = `var(${token})`
		return getComputedStyle(probe).color
	}
	const colors = {
		ink: color('--foreground'),
		muted: color('--border'),
		accent: color('--chart-1'),
	}
	probe.remove()
	return colors
}

function fit() {
	const ratio = window.devicePixelRatio || 1
	const box = canvas.getBoundingClientRect()
	view.width = box.width
	view.height = box.height
	canvas.width = Math.round(box.width * ratio)
	canvas.height = Math.round(box.height * ratio)
	context.setTransform(ratio, 0, 0, ratio, 0, 0)
	state.paddle = Math.min(Math.max(state.paddle, PADDLE.width / 2), view.width - PADDLE.width / 2)
	draw()
}

function serve() {
	state.x = view.width / 2
	state.y = view.height * 0.3
	state.vx = (Math.random() < 0.5 ? -1 : 1) * 90
	state.vy = 260
	state.paddle = view.width / 2
	state.score = 0
	state.running = true
	startButton.hidden = true
	canvas.focus()
	play()
}

function step(seconds) {
	const direction = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)
	state.paddle += direction * PADDLE.speed * seconds
	state.paddle = Math.min(Math.max(state.paddle, PADDLE.width / 2), view.width - PADDLE.width / 2)
	state.x += state.vx * seconds
	state.y += state.vy * seconds
	if (state.x < BALL || state.x > view.width - BALL) {
		state.x = Math.min(Math.max(state.x, BALL), view.width - BALL)
		state.vx = -state.vx
	}
	if (state.y < BALL) {
		state.y = BALL
		state.vy = -state.vy
	}
	const top = view.height - PADDLE.inset - PADDLE.height
	const onPaddle = Math.abs(state.x - state.paddle) <= PADDLE.width / 2 + BALL
	if (state.vy > 0 && state.y + BALL >= top && state.y + BALL <= top + 24 && onPaddle) {
		state.y = top - BALL
		// Each return is a little faster, and the paddle's edge sends the ball sideways.
		state.vy = -Math.min(Math.abs(state.vy) * 1.05, 900)
		state.vx += ((state.x - state.paddle) / (PADDLE.width / 2)) * 160
		state.score++
	}
	if (state.y - BALL > view.height) {
		state.running = false
		state.best = Math.max(state.best, state.score)
		startButton.textContent = 'Play Again'
		startButton.hidden = false
		startButton.focus()
	}
}

function draw() {
	context.clearRect(0, 0, view.width, view.height)
	context.fillStyle = colors.muted
	context.fillRect(0, view.height - PADDLE.inset + 8, view.width, 1)
	context.fillStyle = colors.ink
	context.beginPath()
	context.roundRect(
		state.paddle - PADDLE.width / 2,
		view.height - PADDLE.inset - PADDLE.height,
		PADDLE.width,
		PADDLE.height,
		5,
	)
	context.fill()
	context.fillStyle = colors.accent
	context.beginPath()
	context.arc(state.x, state.y, BALL, 0, Math.PI * 2)
	context.fill()
	scoreLabel.textContent = String(state.score)
	bestLabel.textContent = String(state.best)
}

let last = 0
let request = 0
function frame(now) {
	if (!state.running) return draw()
	// A long gap, such as a tab that was in the background, advances the game by one short step.
	step(Math.min((now - last) / 1000, 1 / 30))
	last = now
	draw()
	if (!document.hidden) request = requestAnimationFrame(frame)
}

// Starts the loop, or restarts it. Cancelling the frame that is still waiting keeps it to one
// loop: two would advance the game twice per frame.
function play() {
	cancelAnimationFrame(request)
	last = performance.now()
	request = requestAnimationFrame(frame)
}

new ResizeObserver(fit).observe(canvas)
document.addEventListener('visibilitychange', () => {
	if (!document.hidden && state.running) play()
})
// Amp tells the page when the reader changes theme; the drawing has to pick up the new colors.
window.addEventListener('amp:settings', () => {
	colors = readColors()
	draw()
})
canvas.addEventListener('pointermove', (event) => {
	state.paddle = event.clientX - canvas.getBoundingClientRect().left
	if (!state.running) draw()
})
window.addEventListener('keydown', (event) => {
	if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		keys.add(event.key)
		event.preventDefault()
	}
})
window.addEventListener('keyup', (event) => keys.delete(event.key))
startButton.addEventListener('click', serve)

// At rest the page shows the court with the ball in place, so a screenshot shows the game.
state.x = canvas.getBoundingClientRect().width / 2
state.y = canvas.getBoundingClientRect().height * 0.3
state.paddle = state.x
fit()
