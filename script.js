
import { Chess } from
  "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();

const board = document.getElementById("board");
const gameStatus = document.getElementById("gameStatus");

const chessPage = document.getElementById("chessPage");
const surpriseSite = document.getElementById("surpriseSite");
const winModal = document.getElementById("winModal");

const openWebsite = document.getElementById("openWebsite");

let selectedSquare = null;
let legalMoves = [];
let gameFinished = false;
let botTimer = null;

const pieces = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",

  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟"
};


// DRAW CHESSBOARD
function renderBoard() {

  board.innerHTML = "";

  const files = "abcdefgh";

  for (let row = 0; row < 8; row++) {

    for (let col = 0; col < 8; col++) {

      const squareName = files[col] + (8 - row);
      const piece = game.get(squareName);

      const square = document.createElement("div");

      square.className = "square";

      square.classList.add(
        (row + col) % 2 === 0 ? "light" : "dark"
      );

      square.dataset.square = squareName;

      if (piece) {

        square.textContent =
          pieces[piece.color + piece.type];

        square.classList.add(
          piece.color === "w"
            ? "piece-white"
            : "piece-black"
        );

      }

      if (selectedSquare === squareName) {
        square.classList.add("selected");
      }

      if (legalMoves.includes(squareName)) {

        square.classList.add(
          piece ? "capture" : "legal"
        );

      }

      square.addEventListener("click", () => {
        handleClick(squareName);
      });

      board.appendChild(square);

    }

  }

}


// SELECT AND MOVE PIECES
function handleClick(squareName) {

  if (gameFinished || game.turn() !== "w") return;

  const piece = game.get(squareName);

  if (selectedSquare) {

    if (legalMoves.includes(squareName)) {
      makeMove(selectedSquare, squareName);
      return;
    }

    if (piece && piece.color === "w") {
      selectPiece(squareName);
      return;
    }

    selectedSquare = null;
    legalMoves = [];

    renderBoard();

    return;

  }

  if (piece && piece.color === "w") {
    selectPiece(squareName);
  }

}


// SELECT A PIECE
function selectPiece(squareName) {

  selectedSquare = squareName;

  legalMoves = game.moves({
    square: squareName,
    verbose: true
  }).map(move => move.to);

  renderBoard();

}


// PLAYER MOVE
function makeMove(from, to) {

  try {

    const move = game.move({
      from,
      to,
      promotion: "q"
    });

    if (!move) return;

    selectedSquare = null;
    legalMoves = [];

    renderBoard();

    if (checkResult()) return;

    gameStatus.textContent = "Computer's turn...";

    botTimer = setTimeout(makeBotMove, 650);

  } catch (error) {

    console.error(error);

  }

}


// COMPUTER MOVE
function makeBotMove() {

  if (gameFinished || game.isGameOver()) return;

  const moves = game.moves({
    verbose: true
  });

  if (moves.length === 0) {
    checkResult();
    return;
  }

  const randomMove =
    moves[Math.floor(Math.random() * moves.length)];

  game.move({
    from: randomMove.from,
    to: randomMove.to,
    promotion: "q"
  });

  renderBoard();

  checkResult();

}


// CHECK GAME RESULT
function checkResult() {

  if (game.isCheckmate()) {

    gameFinished = true;

    if (game.turn() === "b") {

      gameStatus.textContent = "Checkmate! You won!";

      winModal.hidden = false;

    } else {

      gameStatus.textContent = "Game over! Try again.";

    }

    return true;

  }

  if (game.isStalemate() || game.isDraw()) {

    gameFinished = true;

    gameStatus.textContent = "It's a draw! Try again.";

    return true;

  }

  gameStatus.textContent =
    game.turn() === "w"
      ? "Your move. Good luck!"
      : "Computer's turn...";

  return false;

}


// UNDO LAST TURN
document.getElementById("undoButton")
  .addEventListener("click", () => {

    if (gameFinished) return;

    clearTimeout(botTimer);

    if (game.history().length === 0) return;

    game.undo();

    if (
      game.turn() === "b" &&
      game.history().length > 0
    ) {

      game.undo();

    }

    selectedSquare = null;
    legalMoves = [];

    renderBoard();

    gameStatus.textContent = "Your move. Good luck!";

  });


// RESTART GAME
document.getElementById("restartButton")
  .addEventListener("click", () => {

    clearTimeout(botTimer);

    game.reset();

    selectedSquare = null;
    legalMoves = [];
    gameFinished = false;

    winModal.hidden = true;

    gameStatus.textContent = "Your move. Good luck!";

    renderBoard();

  });


// UNLOCK THE WEBSITE
openWebsite.addEventListener("click", () => {

  if (!game.isCheckmate() || game.turn() !== "b") return;

  winModal.hidden = true;

  chessPage.hidden = true;
  surpriseSite.hidden = false;

  showPage("welcome");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

});


// WEBSITE PAGE NAVIGATION
function showPage(pageId) {

  document.querySelectorAll(".site-page").forEach(page => {

    page.classList.remove("active");

  });

  const target = document.getElementById(pageId);

  if (target) {
    target.classList.add("active");
  }

}


document.querySelectorAll("[data-go]").forEach(button => {

  button.addEventListener("click", () => {

    showPage(button.dataset.go);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

});


// START GAME
renderBoard();
