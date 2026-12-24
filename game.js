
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

let soundEnabled = true;
let audioContext = null;
let meowCount = 0;

function getAudioContext() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playMeow() {
  if (!soundEnabled) return;

  const context = getAudioContext();
  if (!context) return;

  const now = context.currentTime;

  // Every click moves to another meow pitch
  const pitches = [430, 520, 610, 480, 700, 560, 390, 650];
  const pitch = pitches[meowCount % pitches.length];

  meowCount++;

  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.type = "sine";

  oscillator.frequency.setValueAtTime(pitch, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    pitch * 1.45,
    now + 0.12
  );
  oscillator.frequency.exponentialRampToValueAtTime(
    pitch * 0.75,
    now + 0.34
  );

  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  oscillator.connect(volume);
  volume.connect(context.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.4);
}

function playTone(frequency, duration = 0.2, type = "sine") {
  if (!soundEnabled) return;

  const context = getAudioContext();
  if (!context) return;

  const now = context.currentTime;

  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
  volume.gain.exponentialRampToValueAtTime(
    0.0001,
    now + duration
  );

  oscillator.connect(volume);
  volume.connect(context.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playActionSound(action) {
  if (!soundEnabled) return;

  switch (action) {
    case "pet":
    case "cuddle":
      // Soft purring-style sound
      playTone(100, 0.35, "triangle");
      setTimeout(() => playTone(85, 0.3, "triangle"), 130);
      break;

    case "feed":
      playTone(220, 0.15, "triangle");
      break;

    case "play":
      playTone(650, 0.18, "sine");
      break;

    case "treat":
      playTone(780, 0.2, "sine");
      break;
  }
}

function playCoinSound() {
  if (!soundEnabled) return;

  playTone(850, 0.12);
  setTimeout(() => playTone(1100, 0.16), 90);
}

function playShopSound() {
  if (!soundEnabled) return;

  playTone(520, 0.12);
  setTimeout(() => playTone(700, 0.15), 100);
}

function createSoundButton() {
  const header = document.querySelector(".topbar");

  const button = document.createElement("button");
  button.id = "soundToggle";
  button.textContent = "🔊 Sound on";
  button.type = "button";

  button.style.cssText = `
    padding: 10px 14px;
    border: 1px solid #f2e5e8;
    border-radius: 25px;
    background: white;
    color: #59434e;
    font-family: inherit;
    font-weight: 900;
    cursor: pointer;
    white-space: nowrap;
  `;

  button.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    button.textContent = soundEnabled
      ? "🔊 Sound on"
      : "🔇 Sound off";

    if (soundEnabled) {
      getAudioContext();
    }
  });

  header.appendChild(button);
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
    console.warn("Could not load game:", error);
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

  playMeow();
  updateScreen();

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
