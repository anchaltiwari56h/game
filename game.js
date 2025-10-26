const modeSelect = document.querySelector('.mode-select');
const game = document.querySelector('.game');
const board = document.querySelector('.board');
const cells = document.querySelectorAll('[data-cell]');
const restartBtn = document.getElementById('restartBtn');
const backBtn = document.getElementById('backBtn');
const playerXScore = document.getElementById('playerXScore');
const playerOScore = document.getElementById('playerOScore');
// const clickSound = document.getElementById('clickSound');
// const winSound = document.getElementById('winSound');
// const drawSound = document.getElementById('drawSound');
const modeTitle = document.getElementById('modeTitle');

let vsComputer = false;
let circleTurn = false;
let xScore = 0, oScore = 0;
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// Mode selection
document.getElementById('pvp').addEventListener('click', () => startGame(true));
document.getElementById('pvc').addEventListener('click', () => startGame(false));

function startGame(isComputer) {
  vsComputer = isComputer;
  modeSelect.classList.add('hidden');
  game.classList.remove('hidden');
  modeTitle.textContent = vsComputer ? "Player vs Computer" : "Player vs Player";
  resetBoard();
}


function resetBoard() {
  circleTurn = false;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('taken');
    cell.removeEventListener('click', handleClick);
    cell.addEventListener('click', handleClick, { once: true });
  });
  // hide popup if you have one
  if (typeof winnerPopup !== 'undefined' && winnerPopup) winnerPopup.classList.add('hidden');
  if (typeof winnerMessage !== 'undefined' && winnerMessage) winnerMessage.textContent = '';
}

// main click handler (unchanged except for how handleWin is used)
function handleClick(e) {
  const cell = e.target;
  const current = circleTurn ? 'O' : 'X';
  cell.textContent = current;
  cell.classList.add('taken');

  if (checkWin(current)) {
    // IMPORTANT: call handleWin which will show board update, then show alert AFTER paint
    handleWin(current);
  } else if (isDraw()) {
    handleDraw();
  } else {
    circleTurn = !circleTurn;
    if (vsComputer && circleTurn) {
      setTimeout(computerMove, 600);
    }
  }
}

// show on-screen popup and disable further clicks
function showWinnerPopup(message) {
  // if you have DOM elements named winnerPopup/winnerMessage:
  if (typeof winnerMessage !== 'undefined' && winnerMessage) winnerMessage.textContent = message;
  if (typeof winnerPopup !== 'undefined' && winnerPopup) winnerPopup.classList.remove('hidden');

  // stop further clicks
  cells.forEach(c => c.removeEventListener('click', handleClick));
}

// ONE handleWin function — update scores and show popup, then alert after paint
function handleWin(player) {
  // update scores/DOM
  player === 'X' ? xScore++ : oScore++;
  playerXScore.textContent = `X: ${xScore}`;
  playerOScore.textContent = `O: ${oScore}`;

  const message = `${player} Wins! 🎉`;
  showWinnerPopup(message);

  // Allow browser to paint the changed cell and the popup,
  // then show the alert. Using requestAnimationFrame twice is a reliable technique.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      alert(message);
      // optionally reset board after alert (uncomment if you want automatic reset)
       resetBoard();
    });
  });
 
}

function handleDraw() {
  const message = "It's a Draw! 😅";
  showWinnerPopup(message);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      alert(message);
      resetBoard();
    });
  });
  resetBoard();
}

// computerMove, checkWin, isDraw remain unchanged
function computerMove() {
  const emptyCells = [...cells].filter(c => !c.textContent);
  if (emptyCells.length === 0) return;
  const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  randomCell.click();
}

function checkWin(player) {
  return WIN_COMBOS.some(combo =>
    combo.every(index => cells[index].textContent === player)
    
  );
  
}

function isDraw() {
  return [...cells].every(c => c.textContent);
}

// restart/back handlers
restartBtn.addEventListener('click', resetBoard);
backBtn.addEventListener('click', () => {
  game.classList.add('hidden');
  modeSelect.classList.remove('hidden');
});
