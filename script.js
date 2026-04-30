/*
File: script.js
Author: Levin Jian
Created: 2026-04-30
Last Updated: 2026-04-30
Description: Implements Tic Tac Toe gameplay, UI updates, and optional computer opponent.
*/

const boardEl = document.getElementById("board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");
const newRoundButton = document.getElementById("new-round");
const resetScoreButton = document.getElementById("reset-score");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let mode = "pvp";

const score = {
  X: 0,
  O: 0,
  draw: 0,
};

function updateStatus(message) {
  statusEl.textContent = message;
}

function updateScoreboard() {
  scoreXEl.textContent = String(score.X);
  scoreOEl.textContent = String(score.O);
  scoreDrawEl.textContent = String(score.draw);
}

function isBoardFull(state) {
  return state.every((cell) => cell !== "");
}

function getWinner(state) {
  for (const [a, b, c] of winningLines) {
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return state[a];
    }
  }
  return "";
}

function setCell(index, value) {
  board[index] = value;
  cells[index].textContent = value;
  cells[index].classList.toggle("x", value === "X");
  cells[index].classList.toggle("o", value === "O");
  cells[index].disabled = true;
}

function evaluateTurnEnd() {
  const winner = getWinner(board);
  if (winner) {
    gameActive = false;
    score[winner] += 1;
    updateScoreboard();
    updateStatus(`Player ${winner} wins!`);
    return true;
  }

  if (isBoardFull(board)) {
    gameActive = false;
    score.draw += 1;
    updateScoreboard();
    updateStatus("Draw game!");
    return true;
  }

  return false;
}

function swapPlayer() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus(`Player ${currentPlayer}'s turn`);
}

function cpuBestMove(state) {
  const cpu = "O";
  const human = "X";

  function minimax(nextState, player) {
    const winner = getWinner(nextState);
    if (winner === cpu) {
      return { score: 10 };
    }
    if (winner === human) {
      return { score: -10 };
    }
    if (isBoardFull(nextState)) {
      return { score: 0 };
    }

    const moves = [];

    for (let i = 0; i < nextState.length; i += 1) {
      if (nextState[i] !== "") {
        continue;
      }

      const move = { index: i };
      nextState[i] = player;
      const result = minimax(nextState, player === cpu ? human : cpu);
      move.score = result.score;
      nextState[i] = "";
      moves.push(move);
    }

    if (player === cpu) {
      let bestScore = -Infinity;
      let bestMove = moves[0];
      for (const move of moves) {
        if (move.score > bestScore) {
          bestScore = move.score;
          bestMove = move;
        }
      }
      return bestMove;
    }

    let bestScore = Infinity;
    let bestMove = moves[0];
    for (const move of moves) {
      if (move.score < bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
    return bestMove;
  }

  return minimax([...state], cpu).index;
}

function playCpuTurn() {
  if (!gameActive || currentPlayer !== "O") {
    return;
  }

  const move = cpuBestMove(board);
  if (move === undefined) {
    return;
  }

  setCell(move, "O");
  if (!evaluateTurnEnd()) {
    swapPlayer();
  }
}

function handleCellClick(event) {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const index = Number(target.dataset.index);

  if (!gameActive || Number.isNaN(index) || board[index] !== "") {
    return;
  }

  setCell(index, currentPlayer);
  if (evaluateTurnEnd()) {
    return;
  }

  swapPlayer();

  if (mode === "cpu" && currentPlayer === "O") {
    window.setTimeout(playCpuTurn, 220);
  }
}

function clearBoard() {
  board = Array(9).fill("");
  gameActive = true;
  currentPlayer = "X";

  for (const cell of cells) {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("x", "o");
  }

  updateStatus("Player X's turn");

  if (mode === "cpu" && currentPlayer === "O") {
    window.setTimeout(playCpuTurn, 220);
  }
}

function resetScore() {
  score.X = 0;
  score.O = 0;
  score.draw = 0;
  updateScoreboard();
  clearBoard();
}

modeEl.addEventListener("change", () => {
  mode = modeEl.value;
  clearBoard();
});

newRoundButton.addEventListener("click", clearBoard);
resetScoreButton.addEventListener("click", resetScore);
boardEl.addEventListener("click", handleCellClick);

updateScoreboard();
clearBoard();
