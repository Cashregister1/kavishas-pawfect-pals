
const cats = {
  oreo: {
    name: "Oreo",
    emoji: "🖤",
    description: "A cheeky little explorer who likes doing things their own way.",
    happiness: 75,
    fullness: 70,
    energy: 85,
    messages: {
      pet: ["purr... ♡", "okay, that was nice", "more pets please"],
      feed: ["FOOD!!", "nom nom nom", "exactly what i wanted"],
      play: ["GET IT!!", "you can't catch me!", "again again!"],
      treat: ["my favourite!", "you spoil me ♡", "yummy!"],
      cuddle: ["fine, you can stay", "purr... so comfy", "i like this ♡"]
    }
  },
  koko: {
    name: "Koko",
    emoji: "🤍",
    description: "A gentle sweetheart who loves attention and cosy cuddles.",
    happiness: 85,
    fullness: 75,
    energy: 80,
    messages: {
      pet: ["purrrrr ♡", "i love you!", "that's the spot!"],
      feed: ["thank you!", "so yummy ♡", "i was hungry"],
      play: ["wheeee!", "let's play!", "that was fun!"],
      treat: ["a treat for me?!", "best day ever!", "thank youuu ♡"],
      cuddle: ["my favourite place", "don't go yet ♡", "so warm..."]
    }
  },
  nugget: {
    name: "Nugget",
    emoji: "🧡",
    description: "A playful little troublemaker who is always ready for an adventure.",
    happiness: 80,
    fullness: 65,
    energy: 95,
    messages: {
      pet: ["hehe, tickles!", "not bad!", "more more!"],
      feed: ["I'M STARVING", "CHOMP CHOMP", "delicious!!"],
      play: ["CHAOS TIME!", "zoomies!!", "I WIN!"],
      treat: ["GIMME GIMME", "BEST THING EVER", "MORE?!"],
      cuddle: ["five more minutes", "zzzz...", "okay, it's nice"]
    }
  }
};

const rewards = {
  pet: 3,
  feed: 2,
  play: 5,
  treat: 2,
  cuddle: 3
};

const shopItems = {
  food: {
    name: "Cat food",
    price: 10,
    amount: 5
  },
  treats: {
    name: "Treat box",
    price: 8,
    amount: 5
  },
  toys: {
    name: "New toy",
    price: 15,
    amount: 1
  }
};

let coins = 20;
let supplies = {
  food: 5,
  treats: 3,
  toys: 1
};

let selectedCat = "oreo";

// AUDIO SYSTEM
let audioContext = null;
let soundEnabled = true;
let meowCount = 0;

function getAudioContext() {
  if (!soundEnabled) return null;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    console.warn("Web Audio is not supported in this browser.");
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(error => {
      console.warn("Audio could not start:", error);
    });
  }

  return audioContext;
}

function playMeow() {
  const ctx = getAudioContext();
  if (!ctx) return;

  meowCount++;

  const pitches = [
    430, 520, 610, 480,
    700, 560, 390, 650,
    750, 470, 590, 680
  ];

  const basePitch = pitches[(meowCount - 1) % pitches.length];
  const now = ctx.currentTime;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  oscillator.type = "sawtooth";
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1800, now);

  oscillator.frequency.setValueAtTime(basePitch * 1.4, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    basePitch,
    now + 0.12
  );
  oscillator.frequency.exponentialRampToValueAtTime(
    basePitch * 0.65,
    now + 0.38
  );

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.13, now + 0.04);
  gain.gain.setValueAtTime(0.10, now + 0.16);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.43);
}

function playTone(frequency, duration, volume = 0.08, type = "sine") {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    now + duration
  );

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playActionSound(action) {
  if (!soundEnabled) return;

  switch (action) {
    case "pet":
    case "cuddle":
      playTone(180, 0.35, 0.055, "triangle");
      setTimeout(() => {
        if (soundEnabled) playTone(220, 0.3, 0.045, "triangle");
      }, 140);
      break;

    case "feed":
      playTone(420, 0.12, 0.07);
      setTimeout(() => {
        if (soundEnabled) playTone(560, 0.16, 0.06);
      }, 110);
      break;

    case "play":
      playTone(650, 0.12, 0.07);
      setTimeout(() => {
        if (soundEnabled) playTone(850, 0.15, 0.06);
      }, 100);
      break;

    case "treat":
      playTone(700, 0.12, 0.07);
      setTimeout(() => {
        if (soundEnabled) playTone(950, 0.2, 0.06);
      }, 100);
      break;
  }
}

function playCoinSound() {
  if (!soundEnabled) return;

  playTone(880, 0.12, 0.055);
  setTimeout(() => {
    if (soundEnabled) playTone(1175, 0.18, 0.05);
  }, 90);
}

function playShopSound() {
  if (!soundEnabled) return;

  playTone(500, 0.12, 0.06);
  setTimeout(() => {
    if (soundEnabled) playTone(650, 0.12, 0.06);
  }, 100);
  setTimeout(() => {
    if (soundEnabled) playTone(800, 0.2, 0.06);
  }, 200);
}

function createSoundButton() {
  const topbar = document.querySelector(".topbar");
  if (!topbar) return;

  if (document.getElementById("soundToggle")) return;

  const button = document.createElement("button");
  button.id = "soundToggle";
  button.type = "button";
  button.textContent = "🔊 Sound on";

  button.style.cssText = `
    background: #fff0f6;
    color: #66334f;
    border: 2px solid #edbfd3;
    border-radius: 20px;
    padding: 9px 13px;
    font-size: 13px;
    font-weight: bold;
    cursor: pointer;
    margin-left: 10px;
    white-space: nowrap;
  `;

  button.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    button.textContent = soundEnabled
      ? "🔊 Sound on"
      : "🔇 Sound off";

    if (soundEnabled) {
      getAudioContext();
      playTone(650, 0.15, 0.06);
    }
  });

  topbar.appendChild(button);
}

// GAME FUNCTIONS

function clamp(value) {
  return Math.max(0, Math.min(100, Number(value) || 0));
}

function saveGame() {
  const data = {
    coins,
    supplies,
    cats: {}
  };

  Object.keys(cats).forEach(id => {
    data.cats[id] = {
      happiness: cats[id].happiness,
      fullness: cats[id].fullness,
      energy: cats[id].energy
    };
  });

  try {
    localStorage.setItem("kavishaPawfectPals", JSON.stringify(data));
    document.getElementById("shopMessage").textContent =
      "Your progress has been saved ♡";
  } catch (error) {
    console.warn("Could not save game:", error);
  }

  updateWallet();
}

function loadGame() {
  try {
    const saved = localStorage.getItem("kavishaPawfectPals");
    if (!saved) return;

    const data = JSON.parse(saved);

    if (Number.isFinite(data.coins)) {
      coins = Math.max(0, data.coins);
    }

    if (data.supplies) {
      supplies.food = Math.max(0, Number(data.supplies.food) || 0);
      supplies.treats = Math.max(0, Number(data.supplies.treats) || 0);
      supplies.toys = Math.max(0, Number(data.supplies.toys) || 0);
    }

    if (data.cats) {
      Object.keys(cats).forEach(id => {
        const savedCat = data.cats[id];
        if (!savedCat) return;

        cats[id].happiness = clamp(savedCat.happiness);
        cats[id].fullness = clamp(savedCat.fullness);
        cats[id].energy = clamp(savedCat.energy);
      });
    }
  } catch (error) {
    console.warn("Could not load saved game:", error);
  }
}

function updateWallet() {
  document.getElementById("coins").textContent = coins;
  document.getElementById("shopCoins").textContent = coins;
}

function updateInventory() {
  document.getElementById("foodCount").textContent = supplies.food;
  document.getElementById("treatCount").textContent = supplies.treats;
  document.getElementById("toyCount").textContent = supplies.toys;
}

function updateStat(name, value) {
  document.getElementById(name + "Value").textContent = value + "%";
  document.getElementById(name + "Bar").style.width = value + "%";
}

function updateScreen() {
  const cat = cats[selectedCat];

  document.getElementById("selectedName").textContent =
    `${cat.name} ${cat.emoji}`;

  document.getElementById("description").textContent = cat.description;

  updateStat("happiness", cat.happiness);
  updateStat("fullness", cat.fullness);
  updateStat("energy", cat.energy);

  const average = (cat.happiness + cat.fullness + cat.energy) / 3;
  let mood = "Happy";

  if (average < 35) mood = "Needs attention";
  else if (average < 55) mood = "A little quiet";
  else if (average > 90) mood = "Super happy";

  document.getElementById("mood").textContent = mood;

  document.querySelectorAll(".cat").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.cat === selectedCat
    );
  });

  updateInventory();
  updateWallet();
}

function selectCat(id) {
  if (!cats[id]) return;

  selectedCat = id;
  updateScreen();
  playMeow();

  const messages = {
    oreo: "hey, it's me!",
    koko: "hello there ♡",
    nugget: "let's have fun!"
  };

  showSpeech(id, messages[id]);
}

function showSpeech(id, message) {
  const bubble = document.getElementById("speech-" + id);

  bubble.textContent = message;
  bubble.classList.remove("show");

  void bubble.offsetWidth;
  bubble.classList.add("show");
}

function addDiary(message) {
  const diary = document.getElementById("diary");
  const entry = document.createElement("p");

  entry.className = "diary-entry";
  entry.textContent = message;

  diary.prepend(entry);

  while (diary.children.length > 7) {
    diary.lastElementChild.remove();
  }
}

function earnCoins(amount) {
  coins += amount;
  updateWallet();
  playCoinSound();
}

function interact(action) {
  const cat = cats[selectedCat];

  if (action === "feed" && supplies.food <= 0) {
    showSpeech(selectedCat, "no food left!");
    document.getElementById("shopMessage").textContent =
      "You're out of cat food! Visit the shop 🥣";
    return;
  }

  if (action === "treat" && supplies.treats <= 0) {
    showSpeech(selectedCat, "no treats left!");
    document.getElementById("shopMessage").textContent =
      "You're out of treats! Visit the shop 🦴";
    return;
  }

  switch (action) {
    case "pet":
      cat.happiness = clamp(cat.happiness + 10);
      break;

    case "feed":
      supplies.food--;
      cat.fullness = clamp(cat.fullness + 25);
      cat.happiness = clamp(cat.happiness + 5);
      break;

    case "play":
      cat.happiness = clamp(cat.happiness + 18);
      cat.energy = clamp(cat.energy - 12);
      break;

    case "treat":
      supplies.treats--;
      cat.happiness = clamp(cat.happiness + 15);
      cat.fullness = clamp(cat.fullness + 8);
      break;

    case "cuddle":
      cat.happiness = clamp(cat.happiness + 12);
      cat.energy = clamp(cat.energy + 8);
      break;

    default:
      return;
  }

  playActionSound(action);

  const reactions = cat.messages[action];
  const reaction = reactions[Math.floor(Math.random() * reactions.length)];

  const reward = rewards[action];
  earnCoins(reward);

  showSpeech(selectedCat, reaction);

  addDiary(
    `${cat.name}: ${action}! You earned ${reward} paw coins 🐾`
  );

  document.getElementById("shopMessage").textContent =
    `You earned ${reward} paw coins! Lovely work ♡`;

  updateScreen();
  saveGame();
}

function buyItem(itemId) {
  const item = shopItems[itemId];
  if (!item) return;

  if (coins < item.price) {
    document.getElementById("shopMessage").textContent =
      `You need ${item.price - coins} more paw coins for ${item.name}!`;
    return;
  }

  coins -= item.price;
  supplies[itemId] += item.amount;

  playShopSound();

  document.getElementById("shopMessage").textContent =
    `You bought ${item.name}! Added ${item.amount} to your supplies ♡`;

  addDiary(`You bought ${item.name} from the pet shop 🛍️`);

  updateScreen();
  saveGame();
}

function startGame() {
  loadGame();
  createSoundButton();

  document.querySelectorAll(".cat").forEach(button => {
    button.addEventListener("click", () => {
      selectCat(button.dataset.cat);
    });
  });

  document.querySelectorAll(".action-btn").forEach(button => {
    button.addEventListener("click", () => {
      interact(button.dataset.action);
    });
  });

  document.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {
      buyItem(button.dataset.buy);
    });
  });

  updateScreen();

  showSpeech("oreo", "hello!");
  showSpeech("koko", "meow!");
  showSpeech("nugget", "hi there!");
}

startGame();
