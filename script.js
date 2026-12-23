// Personal settings for this birthday surprise
const SETTINGS = {
  passcode: "2005",
  recipient: "My favourite person",
  // Optional: set to true after adding assets/music.mp3
  musicEnabled: false
};

const screens = [...document.querySelectorAll(".screen")];
const progress = document.getElementById("progress");
const toastBox = document.getElementById("toast");
let pin = "";
const giftsOpened = new Set();
let typingTimer = null;
let candlesBlown = false;

function vibratePhone(pattern) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try { navigator.vibrate(pattern); } catch (_) {}
  }
}

function showToast(message) {
  toastBox.textContent = message;
  toastBox.style.display = "block";
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toastBox.style.display = "none"; }, 2200);
}

function goToScreen(number) {
  screens.forEach(screen => screen.classList.toggle("active", Number(screen.dataset.screen) === number));
  progress.style.width = `${((number + 1) / screens.length) * 100}%`;
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Reset or start screen-specific animations
  if (number === 6) {
    startGift1Typing();
  } else {
    stopGift1Typing();
  }
  if (number === 7) {
    resetCakeScreen();
  }
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => goToScreen(Number(button.dataset.next)));
});

// ---------------- Screen 2: Four-digit Passcode Keypad ----------------
const dots = [...document.querySelectorAll("#pinDots i")];
function refreshPin() {
  dots.forEach((dot, index) => dot.classList.toggle("filled", index < pin.length));
}

document.getElementById("keypad").addEventListener("click", event => {
  const key = event.target.closest("button")?.dataset.key;
  if (!key) return;
  if (key === "clear") pin = "";
  else if (key === "back") pin = pin.slice(0, -1);
  else if (pin.length < 4) pin += key;
  refreshPin();
});

function restoreHappyPasswordImage() {
  document.getElementById("passwordWrongImage").hidden = true;
  document.getElementById("passwordHappyImage").hidden = false;
  document.getElementById("reenterButton").hidden = true;
  pin = "";
  refreshPin();
}

function unlock() {
  if (pin === SETTINGS.passcode) {
    restoreHappyPasswordImage();
    goToScreen(2);
  } else {
    vibratePhone([150, 60, 150]);
    showToast("Oops! That's not the right password. Try again ♡");
    pin = "";
    refreshPin();
    document.getElementById("passwordHappyImage").hidden = true;
    document.getElementById("passwordWrongImage").hidden = false;
    document.getElementById("reenterButton").hidden = false;
    document.querySelector(".password-panel").animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "translateX(0)" }],
      { duration: 260 }
    );
  }
}

document.getElementById("unlockButton").addEventListener("click", unlock);
document.getElementById("reenterButton").addEventListener("click", restoreHappyPasswordImage);

document.addEventListener("keydown", event => {
  if (!document.querySelector('[data-screen="1"]').classList.contains("active")) return;
  if (/^[0-9]$/.test(event.key) && pin.length < 4) { pin += event.key; refreshPin(); }
  if (event.key === "Backspace") { pin = pin.slice(0, -1); refreshPin(); }
  if (event.key === "Enter") unlock();
});

// ---------------- Screen 4: "I have made something for you" (No -> vibrate + wrong answer) ----------------
const madeNoButton = document.getElementById("madeNoButton");
const wrongAnswerMsg = document.getElementById("wrongAnswerMsg");
const madeCard = document.getElementById("madeCard");

madeNoButton.addEventListener("click", () => {
  vibratePhone([180, 70, 180]);
  wrongAnswerMsg.hidden = false;
  showToast("Wrong answer, try again! 😤");
  madeCard.animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(0)" }],
    { duration: 300 }
  );
});

// ---------------- Screen 6: 2 Mystery Gifts ----------------
const giftsProgressNote = document.getElementById("giftsProgressNote");
document.querySelectorAll("[data-open-gift]").forEach(box => {
  box.addEventListener("click", () => {
    const targetScreen = Number(box.dataset.openGift);
    const giftId = box.dataset.giftId;
    giftsOpened.add(giftId);
    box.classList.add("opened");
    giftsProgressNote.textContent = `${giftsOpened.size} of 2 gifts opened`;
    goToScreen(targetScreen);
  });
});

// ---------------- Screen 7 (Gift #1): Slow Typing Animation ----------------
const gift1HeadingEl = document.getElementById("gift1Heading");
const gift1BodyEl = document.getElementById("gift1TypedBody");

const GIFT1_HEADING = "Happy birthday to my favourite person! 🤍";
const GIFT1_BODY = [
  "I hope this year brings you everything you've been wishing for and so much more. Thank you for making my days happier, my bad days easier, and my life a little more beautiful just by being in it. 🥺💖",
  "",
  "I'm so lucky to have you, and I can't wait to make a million more memories with you. Here's to you, your dreams, and all the happiness you deserve.",
  "",
  "Happy birthday, you are my most fav person in this entire world. 🫶🎂❤️"
].join("\n");

function stopGift1Typing() {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
}

function startGift1Typing() {
  stopGift1Typing();
  const headingChars = [...GIFT1_HEADING];
  const bodyChars = [...GIFT1_BODY];
  gift1HeadingEl.textContent = "";
  gift1BodyEl.innerHTML = '<span class="typing-cursor"></span>';

  let hIndex = 0;
  let bIndex = 0;
  let typedBodyText = "";

  function typeNext() {
    if (hIndex < headingChars.length) {
      gift1HeadingEl.textContent += headingChars[hIndex++];
      typingTimer = setTimeout(typeNext, 55);
    } else if (bIndex < bodyChars.length) {
      typedBodyText += bodyChars[bIndex++];
      gift1BodyEl.textContent = typedBodyText;
      const cursor = document.createElement("span");
      cursor.className = "typing-cursor";
      gift1BodyEl.appendChild(cursor);
      const ch = bodyChars[bIndex - 1];
      const delay = ch === "\n" ? 260 : (ch === "." || ch === "!" ? 160 : 42);
      typingTimer = setTimeout(typeNext, delay);
    } else {
      typingTimer = null;
    }
  }
  typeNext();
}

// ---------------- Screen 8 (Gift #2): Make a Wish Cake ----------------
const wishCard = document.getElementById("wishCard");
const bigCakeScene = document.getElementById("bigCakeScene");
const clickScreenHint = document.getElementById("clickScreenHint");
const bigHbdBanner = document.getElementById("bigHbdBanner");
const wishConfettiLayer = document.getElementById("wishConfettiLayer");
const cakeNextBtn = document.getElementById("cakeNextBtn");

function resetCakeScreen() {
  candlesBlown = false;
  bigCakeScene.classList.remove("blown");
  clickScreenHint.hidden = false;
  bigHbdBanner.hidden = true;
  wishConfettiLayer.innerHTML = "";
}

function spawnConfetti() {
  const colors = ["#ff5e84", "#ffc947", "#4ecdc4", "#a17fe0", "#ff8c42", "#4bb8ff"];
  wishConfettiLayer.innerHTML = "";
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `${-10 - Math.random() * 60}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.width = `${7 + Math.random() * 7}px`;
    piece.style.height = `${7 + Math.random() * 7}px`;
    wishConfettiLayer.appendChild(piece);
  }
}

function blowOutCandles() {
  if (candlesBlown) return;
  candlesBlown = true;
  vibratePhone([80, 50, 120]);
  bigCakeScene.classList.add("blown");
  clickScreenHint.hidden = true;
  bigHbdBanner.hidden = false;
  spawnConfetti();
}

wishCard.addEventListener("click", event => {
  if (event.target.closest("#cakeNextBtn")) return;
  blowOutCandles();
});

wishCard.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    blowOutCandles();
  }
});

cakeNextBtn.addEventListener("click", event => {
  event.stopPropagation();
  goToScreen(8);
});

// ---------------- Restart ----------------
document.getElementById("restartButton").addEventListener("click", () => {
  restoreHappyPasswordImage();
  wrongAnswerMsg.hidden = true;
  giftsOpened.clear();
  document.querySelectorAll(".normal-gift-box").forEach(box => box.classList.remove("opened"));
  giftsProgressNote.textContent = "0 of 2 gifts opened";
  resetCakeScreen();
  goToScreen(0);
});

// ---------------- Optional Background Music ----------------
const audio = document.getElementById("bgMusic");
const soundToggle = document.getElementById("soundToggle");
soundToggle.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      soundToggle.innerHTML = "♫ <span>Music on</span>";
    } catch {
      showToast("Add your music file at assets/music.mp3 first.");
    }
  } else {
    audio.pause();
    soundToggle.innerHTML = "♫ <span>Music</span>";
  }
});
