'use strict'

// ===== Questions =====
const QUESTIONS = [
  // Claude Code
  {
    category: 'Claude Code',
    text: 'What file does Claude Code read at startup to understand a project\'s conventions and commands?',
    answers: ['README.md', 'CLAUDE.md', '.env', 'package.json'],
    correct: 1
  },
  {
    category: 'Claude Code',
    text: 'Which Claude Code feature lets you run shell commands automatically before or after tool calls?',
    answers: ['Subagents', 'Hooks', 'Slash commands', 'MCP servers'],
    correct: 1
  },
  {
    category: 'Claude Code',
    text: 'What prefix do you type in the Claude Code prompt to run a shell command directly in the session?',
    answers: ['$ command', '! command', '> command', '# command'],
    correct: 1
  },
  {
    category: 'Claude Code',
    text: 'Claude Code\'s "subagent" architecture is useful primarily because it:',
    answers: [
      'Writes code faster than the main agent',
      'Protects the main context window and enables parallel work',
      'Has access to the internet by default',
      'Uses a different AI model under the hood'
    ],
    correct: 1
  },
  {
    category: 'Claude Code',
    text: 'What is the MCP acronym short for in Claude Code\'s tool ecosystem?',
    answers: [
      'Multi-Context Protocol',
      'Managed Compute Process',
      'Model Context Protocol',
      'Module Composition Pipeline'
    ],
    correct: 2
  },
  {
    category: 'Claude Code',
    text: 'Which agent type in Claude Code is specialized for exploring codebases quickly?',
    answers: ['general-purpose', 'Plan', 'Explore', 'statusline-setup'],
    correct: 2
  },
  {
    category: 'Claude Code',
    text: 'In a CLAUDE.md NEVER list, the main purpose is to:',
    answers: [
      'Document known bugs',
      'List commands Claude should never forget to run',
      'Set hard constraints on Claude\'s behavior',
      'Specify the project\'s test framework'
    ],
    correct: 2
  },
  // AI Concepts
  {
    category: 'AI & LLMs',
    text: 'What does "context window" refer to in large language models?',
    answers: [
      'The physical screen the model runs on',
      'The maximum amount of text the model can process at once',
      'The number of parameters in the model',
      'The GPU memory available for inference'
    ],
    correct: 1
  },
  {
    category: 'AI & LLMs',
    text: 'RAG stands for:',
    answers: [
      'Recursive Augmented Generation',
      'Retrieval-Augmented Generation',
      'Real-time Agent Guidance',
      'Ranked Answer Generation'
    ],
    correct: 1
  },
  {
    category: 'AI & LLMs',
    text: 'Which technique feeds model outputs back as inputs to improve multi-step reasoning?',
    answers: ['Fine-tuning', 'Embeddings', 'Chain-of-thought prompting', 'Quantization'],
    correct: 2
  },
  {
    category: 'AI & LLMs',
    text: 'Anthropic\'s primary safety research technique, used to train Claude, is called:',
    answers: ['RLHF only', 'Constitutional AI', 'Direct Preference Optimization', 'Adversarial training'],
    correct: 1
  },
  // Web Dev
  {
    category: 'Web Dev',
    text: 'Which Web API lets you play audio without any external libraries?',
    answers: ['MediaStream API', 'WebSocket API', 'Web Audio API', 'WebGL API'],
    correct: 2
  },
  {
    category: 'Web Dev',
    text: 'localStorage data persists until:',
    answers: [
      'The browser tab is closed',
      'The user clears it or it is deleted via code',
      'The user\'s session expires',
      'The page refreshes'
    ],
    correct: 1
  },
  {
    category: 'Web Dev',
    text: 'What does CSS `transform: translateX(-6px)` do?',
    answers: [
      'Rotates the element 6 degrees',
      'Scales the element by 6%',
      'Moves the element 6px to the left',
      'Adds a 6px left margin'
    ],
    correct: 2
  },
  {
    category: 'Web Dev',
    text: 'The XSS vulnerability acronym stands for:',
    answers: [
      'External Script Scripting',
      'Cross-Site Scripting',
      'Cross-Source Security',
      'XML Script Substitution'
    ],
    correct: 1
  },
  // General knowledge
  {
    category: 'General',
    text: 'How many bits are in one byte?',
    answers: ['4', '16', '8', '32'],
    correct: 2
  },
  {
    category: 'General',
    text: 'Which data structure follows the LIFO (Last In, First Out) principle?',
    answers: ['Queue', 'Linked list', 'Stack', 'Heap'],
    correct: 2
  },
  {
    category: 'General',
    text: 'What does "idempotent" mean in the context of HTTP methods?',
    answers: [
      'The request can only be made once',
      'Calling the operation multiple times produces the same result as calling it once',
      'The response is always cached',
      'The method requires authentication'
    ],
    correct: 1
  },
  {
    category: 'General',
    text: 'Big O notation O(log n) is associated with which classic algorithm?',
    answers: ['Bubble sort', 'Linear search', 'Binary search', 'Merge sort'],
    correct: 2
  },
  {
    category: 'General',
    text: 'Which Git command creates a new branch and switches to it in one step?',
    answers: ['git branch new-branch', 'git checkout new-branch', 'git switch -c new-branch', 'git new-branch'],
    correct: 2
  }
]

const LETTERS = ['A', 'B', 'C', 'D']
const TIMER_BY_DIFFICULTY = { easy: 20, medium: 15, hard: 10 }
const BASE_POINTS = 100
const MAX_LEADERBOARD = 10

// ===== State =====
const state = {
  difficulty: 'medium',
  playerName: '',
  questions: [],
  current: 0,
  score: 0,
  streak: 0,
  maxStreak: 0,
  correctCount: 0,
  startTime: 0,
  timerInterval: null,
  timeLeft: 15,
  answered: false,
  totalTime: 0,
  lastEntryIndex: -1
}

// ===== DOM refs =====
const $ = id => document.getElementById(id)

const screens = {
  start: $('screen-start'),
  quiz: $('screen-quiz'),
  results: $('screen-results')
}

// ===== Leaderboard =====
function loadLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem('quiz_leaderboard') || '[]')
  } catch { return [] }
}

function saveLeaderboard(entries) {
  localStorage.setItem('quiz_leaderboard', JSON.stringify(entries))
}

function addLeaderboardEntry(entry) {
  const lb = loadLeaderboard()
  lb.push(entry)
  lb.sort((a, b) => b.score - a.score || a.time - b.time)
  const trimmed = lb.slice(0, MAX_LEADERBOARD)
  saveLeaderboard(trimmed)
  return trimmed.findIndex(e =>
    e.score === entry.score &&
    e.name === entry.name &&
    e.time === entry.time &&
    e.difficulty === entry.difficulty
  )
}

// ===== Screen transitions =====
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'))
  screens[name].classList.add('active')
}

// ===== Start screen =====
function initStartScreen() {
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('selected'))
      btn.classList.add('selected')
      state.difficulty = btn.dataset.diff
    })
  })
  document.querySelector('[data-diff="medium"]').classList.add('selected')

  $('start-btn').addEventListener('click', startGame)
  $('name-input').addEventListener('keydown', e => { if (e.key === 'Enter') startGame() })
}

// ===== Game logic =====
function startGame() {
  const nameVal = $('name-input').value.trim()
  state.playerName = nameVal || 'Anonymous'
  state.questions = shuffle([...QUESTIONS]).slice(0, 10)
  state.current = 0
  state.score = 0
  state.streak = 0
  state.maxStreak = 0
  state.correctCount = 0
  state.startTime = Date.now()
  state.answered = false

  showScreen('quiz')
  renderQuestion()
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function renderQuestion() {
  const q = state.questions[state.current]
  const totalQ = state.questions.length
  const timerMax = TIMER_BY_DIFFICULTY[state.difficulty]

  // Progress bar
  const pct = (state.current / totalQ) * 100
  $('progress-fill').style.width = pct + '%'

  // Meta
  $('stat-score').textContent = state.score
  $('stat-streak').textContent = state.streak
  updateStreakBanner()

  // Question
  $('question-number').textContent = `Question ${state.current + 1} of ${totalQ} · ${q.category}`
  $('question-text').textContent = q.text

  // Answers — shuffle display order but track correct
  const indices = shuffle([0, 1, 2, 3])
  const grid = $('answers-grid')
  grid.innerHTML = ''

  indices.forEach((origIdx, displayIdx) => {
    const btn = document.createElement('button')
    btn.className = 'answer-btn'
    btn.dataset.orig = origIdx

    const letterSpan = document.createElement('span')
    letterSpan.className = 'answer-letter'
    letterSpan.textContent = LETTERS[displayIdx]

    const textNode = document.createTextNode(q.answers[origIdx])

    btn.appendChild(letterSpan)
    btn.appendChild(textNode)
    btn.addEventListener('click', () => handleAnswer(origIdx, btn))
    grid.appendChild(btn)
  })

  // Timer
  state.answered = false
  state.timeLeft = timerMax
  startTimer(timerMax)
}

function startTimer(max) {
  clearInterval(state.timerInterval)
  updateTimerDisplay(max, max)

  state.timerInterval = setInterval(() => {
    state.timeLeft--
    updateTimerDisplay(state.timeLeft, max)

    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval)
      handleTimeout()
    }
  }, 1000)
}

function updateTimerDisplay(current, max) {
  const circumference = 2 * Math.PI * 22 // r=22
  const arc = $('timer-arc')
  const label = $('timer-label')
  const fraction = current / max
  const offset = circumference * (1 - fraction)

  arc.style.strokeDasharray = circumference
  arc.style.strokeDashoffset = offset
  label.textContent = current

  const urgent = current <= 5
  arc.classList.toggle('urgent', urgent)
  label.classList.toggle('urgent', urgent)
}

function handleTimeout() {
  if (state.answered) return
  state.answered = true
  state.streak = 0
  updateStreakBanner()

  // Reveal correct answer
  document.querySelectorAll('.answer-btn').forEach(btn => {
    btn.disabled = true
    if (parseInt(btn.dataset.orig) === state.questions[state.current].correct) {
      btn.classList.add('correct')
    }
  })

  showPointsPop(0, false)
  setTimeout(advanceQuestion, 1200)
}

function handleAnswer(chosenIdx, btn) {
  if (state.answered) return
  state.answered = true
  clearInterval(state.timerInterval)

  const q = state.questions[state.current]
  const isCorrect = chosenIdx === q.correct

  // Disable all buttons, highlight result
  document.querySelectorAll('.answer-btn').forEach(b => {
    b.disabled = true
    const orig = parseInt(b.dataset.orig)
    if (orig === q.correct) b.classList.add('correct')
  })
  if (!isCorrect) btn.classList.add('wrong')

  if (isCorrect) {
    state.streak++
    state.maxStreak = Math.max(state.maxStreak, state.streak)
    state.correctCount++
    const multiplier = getMultiplier(state.streak)
    const points = BASE_POINTS * multiplier
    state.score += points
    $('stat-score').textContent = state.score
    updateStreakBanner()
    showPointsPop(points, true)
  } else {
    state.streak = 0
    updateStreakBanner()
    showPointsPop(0, false)
  }

  setTimeout(advanceQuestion, 1100)
}

function getMultiplier(streak) {
  if (streak >= 5) return 3
  if (streak >= 3) return 2
  return 1
}

function updateStreakBanner() {
  const banner = $('streak-banner')
  if (state.streak >= 5) {
    banner.classList.add('visible', 'platinum')
    banner.classList.remove('gold-mode')
    banner.textContent = `🔥 ${state.streak} streak — 3× points!`
  } else if (state.streak >= 3) {
    banner.classList.add('visible')
    banner.classList.remove('platinum')
    banner.textContent = `⚡ ${state.streak} streak — 2× points!`
  } else {
    banner.classList.remove('visible', 'platinum')
  }
}

function showPointsPop(points, correct) {
  const pop = document.createElement('div')
  pop.className = 'points-pop ' + (correct ? 'correct' : 'wrong')
  pop.textContent = correct ? '+' + points : '✗'

  const grid = $('answers-grid')
  const rect = grid.getBoundingClientRect()
  pop.style.left = (rect.left + rect.width / 2 - 30) + 'px'
  pop.style.top = (rect.top - 10) + 'px'

  document.body.appendChild(pop)
  pop.addEventListener('animationend', () => pop.remove())
}

function advanceQuestion() {
  state.current++
  if (state.current >= state.questions.length) {
    endGame()
  } else {
    renderQuestion()
  }
}

// ===== Results =====
function endGame() {
  clearInterval(state.timerInterval)
  state.totalTime = Math.round((Date.now() - state.startTime) / 1000)

  const accuracy = Math.round((state.correctCount / state.questions.length) * 100)
  const minutes = Math.floor(state.totalTime / 60)
  const seconds = state.totalTime % 60
  const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`

  // Grade emoji
  let grade = '😬'
  if (accuracy >= 90) grade = '🏆'
  else if (accuracy >= 70) grade = '🎉'
  else if (accuracy >= 50) grade = '👍'

  $('results-title').textContent = `${grade} Game Over`
  $('results-subtitle').textContent = `Well played, ${state.playerName}!`
  $('result-score').textContent = state.score
  $('result-accuracy').textContent = accuracy + '%'
  $('result-time').textContent = timeStr

  const entry = {
    name: state.playerName,
    score: state.score,
    accuracy,
    time: state.totalTime,
    difficulty: state.difficulty,
    date: new Date().toLocaleDateString()
  }

  state.lastEntryIndex = addLeaderboardEntry(entry)
  renderLeaderboard()
  showScreen('results')

  if (accuracy >= 70) launchConfetti()
}

function renderLeaderboard() {
  const lb = loadLeaderboard()
  const list = $('leaderboard-list')
  list.innerHTML = ''

  if (lb.length === 0) {
    const li = document.createElement('li')
    li.style.cssText = 'color:var(--text-muted);text-align:center;padding:12px;font-size:0.9rem'
    li.textContent = 'No scores yet. You\'re first!'
    list.appendChild(li)
    return
  }

  const rankClasses = ['gold', 'silver', 'bronze']
  const rankSymbols = ['🥇', '🥈', '🥉']

  lb.forEach((entry, i) => {
    const li = document.createElement('li')
    li.className = 'leaderboard-entry' + (i === state.lastEntryIndex ? ' highlight' : '')

    const rank = document.createElement('span')
    rank.className = 'lb-rank ' + (rankClasses[i] || '')
    rank.textContent = i < 3 ? rankSymbols[i] : (i + 1)

    const name = document.createElement('span')
    name.className = 'lb-name'
    name.textContent = entry.name

    const diff = document.createElement('span')
    diff.className = 'lb-diff'
    diff.textContent = entry.difficulty

    const score = document.createElement('span')
    score.className = 'lb-score'
    score.textContent = entry.score

    li.appendChild(rank)
    li.appendChild(name)
    li.appendChild(diff)
    li.appendChild(score)
    list.appendChild(li)
  })
}

// ===== Confetti =====
function launchConfetti() {
  const colors = ['#7c3aed', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#e879f9']
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const piece = document.createElement('div')
      piece.className = 'confetti-piece'
      piece.style.left = Math.random() * 100 + 'vw'
      piece.style.top = '-20px'
      piece.style.background = colors[Math.floor(Math.random() * colors.length)]
      piece.style.width = (Math.random() * 8 + 6) + 'px'
      piece.style.height = (Math.random() * 8 + 6) + 'px'
      piece.style.animationDuration = (Math.random() * 2 + 2) + 's'
      piece.style.animationDelay = '0s'
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px'
      document.body.appendChild(piece)
      piece.addEventListener('animationend', () => piece.remove())
    }, i * 30)
  }
}

// ===== Result action buttons =====
function initResultButtons() {
  $('play-again-btn').addEventListener('click', () => {
    showScreen('start')
  })

  $('clear-lb-btn').addEventListener('click', () => {
    if (confirm('Clear all leaderboard scores?')) {
      localStorage.removeItem('quiz_leaderboard')
      renderLeaderboard()
    }
  })
}

// ===== Init =====
function init() {
  initStartScreen()
  initResultButtons()
  showScreen('start')
}

document.addEventListener('DOMContentLoaded', init)
