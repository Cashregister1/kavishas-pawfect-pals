
const cats = {
  oreo: {
    name: "Oreo",
    emoji: "🖤",
    description: "A little curious, a little cheeky, and always doing their own thing.",
    happiness: 75,
    fullness: 70,
    energy: 85,
    personality: "cheeky",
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
    description: "A sweet little companion who loves attention and cosy cuddles.",
    happiness: 85,
    fullness: 75,
    energy: 80,
    personality: "gentle",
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
    description: "A playful little explorer who always seems to find trouble.",
    happiness: 80,
    fullness: 65,
    energy: 95,
    personality: "playful",
    messages: {
      pet: ["hehe, tickles!", "not bad!", "more more!"],
      feed: ["I'M STARVING", "CHOMP CHOMP", "delicious!!"],
      play: ["CHAOS TIME!", "zoomies!!", "I WIN!"],
      treat: ["GIMME GIMME", "BEST THING EVER", "MORE?!"],
      cuddle: ["five more minutes", "zzzz...", "okay, i admit it's nice"]
    }
  }
};

let supplies = {
  food: 10,
  treats: 5
};

let selectedCat = "oreo";

function loadGame() {
  try {
    const saved = localStorage.getItem("kavishaPawfectPals");

    if (saved) {
      const data = JSON.parse(saved);

      if (data.cats && data.supplies) {
        for (const id of Object.keys(cats)) {
          if (data.cats[id]) {
            cats[id].happiness = clamp(data.cats[id].happiness);
            cats[id].fullness = clamp(data.cats[id].fullness);
            cats[id].energy = clamp(data.cats[id].energy);
          }
        }

        supplies.food = Math.max(0, Number(data.supplies.food) || 0);
        supplies.treats = Math.max(0, Number(data.supplies.treats) || 0);
      }
    }
  } catch (error) {
    console.warn("Could not load saved game:", error);
  }
}

function clamp(value) {
  return Math.max(0, Math.min(100, Number(value) || 0));
}

function saveGame() {
  const saveData = {
    cats: {},
    supplies
  };

  for (const id of Object.keys(cats)) {
    saveData.cats[id] = {
      happiness: cats[id].happiness,
      fullness: cats[id].fullness,
      energy: cats[id].energy
    };
  }

  try {
    localStorage.setItem("kavishaPawfectPals", JSON.stringify(saveData));
    document.getElementById("saveStatus").textContent = "Saved";
  } catch (error) {
    document.getElementById("saveStatus").textContent = "Save unavailable";
  }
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

  document.getElementById("foodCount").textContent = supplies.food;
  document.getElementById("treatCount").textContent = supplies.treats;

  document.querySelectorAll(".cat").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.cat === selectedCat
    );
  });
}

function updateStat(name, value) {
  document.getElementById(name + "Value").textContent = value + "%";
  document.getElementById(name + "Bar").style.width = value + "%";
}

function selectCat(id) {
  if (!cats[id]) return;

  selectedCat = id;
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

  // Restart the speech animation.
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

function interact(action) {
  const cat = cats[selectedCat];
  let message = "";

  switch (action) {
    case "pet":
      cat.happiness = clamp(cat.happiness + 10);
      message = "You gave " + cat.name + " some lovely pets ♡";
      break;

    case "feed":
      if (supplies.food <= 0) {
        showSpeech(selectedCat, "no food left!");
        addDiary("You're out of cat food! 🥣");
        return;
      }

      supplies.food--;
      cat.fullness = clamp(cat.fullness + 25);
      cat.happiness = clamp(cat.happiness + 5);
      message = "You fed " + cat.name + " a tasty meal 🥣";
      break;

    case "play":
      cat.happiness = clamp(cat.happiness + 18);
      cat.energy = clamp(cat.energy - 12);
      message = "You played with " + cat.name + " 🧶";
      break;

    case "treat":
      if (supplies.treats <= 0) {
        showSpeech(selectedCat, "no treats left!");
        addDiary("You're out of treats! 🦴");
        return;
      }

      supplies.treats--;
      cat.happiness = clamp(cat.happiness + 15);
      cat.fullness = clamp(cat.fullness + 8);
      message = "You gave " + cat.name + " a special treat 🦴";
      break;

    case "cuddle":
      cat.happiness = clamp(cat.happiness + 12);
      cat.energy = clamp(cat.energy + 8);
      message = "You had a cosy cuddle with " + cat.name + " ☁️";
      break;

    default:
      return;
  }

  const reactions = cat.messages[action];
  const reaction = reactions[Math.floor(Math.random() * reactions.length)];

  showSpeech(selectedCat, reaction);
  addDiary(message);
  updateScreen();
  saveGame();
}

function startGame() {
  loadGame();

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

  updateScreen();
  showSpeech("oreo", "hello!");
  showSpeech("koko", "meow!");
  showSpeech("nugget", "hi there!");
}

startGame();
