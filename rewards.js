// The six original home themes keep their numeric save IDs and prices.
const homeThemes = [
  ["Lilac trail", 0, "#efebff", "#d7cdff"],
  ["Ocean breeze", 20, "#dcf8ff", "#9fe4fb"],
  ["Mint meadow", 40, "#ddfaf0", "#95efd5"],
  ["Peach sunrise", 60, "#fff0df", "#ffd499"],
  ["Berry skies", 90, "#ffe7f4", "#ffbedd"],
  ["Golden hour", 90, "#fff5ce", "#ffe07f"],
];

// IDs and slots are part of the local save format. Costs are in coins.
const rewardBook = (() => {
  const items = [],
    byId = new Map();
  const categories = {
    "Home styles": ["Wallpaper", "Cursor", "Accent", "Theme"],
    Buddies: ["Assistant"],
    Accessories: ["Accessory"],
    Profile: ["Frame", "Name", "Sticker", "Banner"],
    Celebrations: ["Effect", "Sound"],
  };
  const labels = {
    Assistant: "Study buddy",
    Theme: "Hub appearance",
    Accessory: "Buddy accessory",
    Cursor: "Pointer",
    Frame: "Avatar frame",
    Name: "Nickname colour",
    Accent: "Accent colour",
    Banner: "Profile background",
    Effect: "Skill celebration",
    Sound: "Success sound",
  };
  function add(slot, id, name, price, colour, unlock) {
    const category = Object.keys(categories).find((k) =>
      categories[k].includes(slot),
    );
    const item = {
      id,
      name,
      slot,
      price,
      category,
      label: labels[slot] || slot,
      colour,
      unlock,
    };
    items.push(item);
    byId.set(id, item);
  }
  add("Assistant", "inky", "Inky", 40);
  add("Cursor", "purple", "Purple click", 20, "#6043e7");
  add("Frame", "star", "Star player", 30, "#f2a00d");
  add("Effect", "pop", "Pop confetti", 50, "#e94a86");

  homeThemes.forEach(([name, price, colour], index) =>
    add("Wallpaper", "theme" + index, name, price, colour),
  );
  add("Wallpaper", "orbitSky", "Orbit’s night sky", 60);
  add("Wallpaper", "dawn", "Sunset", 40);
  add("Wallpaper", "reef", "Underwater", 50);
  add("Wallpaper", "sky", "Aurora", 60);
  add("Wallpaper", "city", "Neon city", 80);
  add("Wallpaper", "peaks", "Misty mountains", 50);
  add("Wallpaper", "code", "Digital rain", 60);
  add("Wallpaper", "space", "Starfield", 100);
  add("Wallpaper", "galaxy", "Moving galaxy", 150);
  add("Cursor", "laser", "Neon pointer", 60, "#21efd8");
  add("Cursor", "aqua", "Ocean blue", 20, "#0089d8");
  add("Accent", "lagoon", "Lagoon", 25, "#007669");
  add("Accent", "iris", "Pastel violet", 25, "#7750c5");
  add("Accent", "berry", "Berry", 25, "#ba2567");
  add("Theme", "night", "Night mode", 100);

  const voices = {
    pip: [
      "Pip",
      0,
      "Your QLearn guide",
      "Nice work!",
      "Try again.",
      "You’re on track!",
    ],
    click: [
      "Byte",
      0,
      "Friendly and helpful",
      "Nice work!",
      "Let’s try again.",
      "You did it!",
    ],
    floppy: [
      "Floppy",
      30,
      "Organised and reliable",
      "All filed away!",
      "Let’s check that step.",
      "Another skill saved!",
    ],
    nimbus: [
      "Nimbus",
      40,
      "Calm and encouraging",
      "Smooth work.",
      "Take your time.",
      "Look how far you’ve come!",
    ],
    inky: [
      "Inky",
      40,
      "Creative and curious",
      "Spot on!",
      "Try a different angle.",
      "A masterpiece!",
    ],
    axo: [
      "Axo",
      50,
      "Playful and lively",
      "High five!",
      "One more splash!",
      "That deserves a happy dance!",
    ],
    orbit: [
      "Orbit",
      60,
      "Adventurous explorer",
      "On course!",
      "Let’s get back on track.",
      "You’re a star!",
    ],
    zap: [
      "Zap",
      60,
      "Energetic and competitive",
      "Nailed it!",
      "Ready for another go?",
      "You smashed it!",
    ],
    bug: [
      "Glitch",
      100,
      "Cheeky and mischievous",
      "No bugs here!",
      "Whoops, a little glitch!",
      "You outsmarted me!",
    ],
  };
  for (const [id, [name, price]] of Object.entries(voices))
    if (id !== "inky") add("Assistant", id, name, price);
  add("Assistant", "mint", "Mint Byte", 50);
  add("Assistant", "coral", "Coral Byte", 80);
  add("Assistant", "gold", "Golden Byte", 150);
  add("Accessory", "shades", "Sunglasses", 10);
  add("Accessory", "phones", "Headphones", 20);
  add("Accessory", "grad", "Graduation cap", 25);
  add("Accessory", "crown", "Golden crown", 40);
  add("Accessory", "helmet", "Space helmet", 40);
  add("Accessory", "mage", "Wizard hat", 30);
  add("Accessory", "game", "Gaming headset", 35);

  add("Frame", "pulse", "Electric halo", 50, "#734dfa");
  add("Frame", "goldFrame", "Pure gold", 60, "#d48b00");
  add("Name", "plum", "Plum", 10, "#7631ad");
  add("Name", "jade", "Sea glass", 10, "#006e61");
  add("Sticker", "bolt", "Power up", 15, "#ffbb14");
  add("Sticker", "gem", "Purple gem", 15, "#6146e8");
  add("Banner", "clouds", "Daydream", 30, "#c6eeff");
  add("Banner", "blossom", "Cherry blossom", 30, "#ffd4e5");

  add("Effect", "classic", "Classic confetti", 0, "#6943e9");
  add("Effect", "pixels", "Pixel explosion", 25, "#19bca3");
  add("Effect", "shoot", "Shooting stars", 35, "#ed9914");
  add("Effect", "rainbow", "Rainbow burst", 40, "#e254ab");
  add("Effect", "bubbles", "Bubbles", 30, "#0a9bef");
  add("Effect", "fire", "Fireworks", 50, "#fd6659");
  add("Effect", "glitched", "Glitch effect", 50, "#7449ec");
  add("Effect", "coins", "Coin shower", 75, "#e6a111");
  add("Effect", "cosmos", "Galactic swirl", 100, "#6941ec");
  add("Sound", "arcade", "Retro arcade", 50);
  add("Sound", "chimes", "Gentle chimes", 50);

  // Achievements are derived from graded outcomes, so past pupils qualify too.
  const skill = (id) => [
    id ? "Pass " + lessons[0][id - 1].title : "Complete your first skill",
    id ? done(id) : total() > 0,
  ];
  add("Accessory", "pin", "Welcome star", null, null, () => skill(null));
  add("Accessory", "ninja", "Quiz ninja", null, null, () => skill(18));
  add("Sticker", "folder", "Golden folder", null, "#ffbc21", () => skill(12));
  ["Bronze", "Silver", "Gold"].forEach((rank, i) => {
    const unlock = () => ["Complete QLearn " + paths[i][0], complete(i)];
    const colour = ["#b36a39", "#7b89a0", "#e29405"][i];
    add("Frame", "award" + i, rank + " graduate", null, colour, unlock);
    add("Sticker", "medal" + i, rank + " medal", null, colour, unlock);
  });
  const sets = [
    ["Cosmic Explorer", ["orbit", "orbitSky", "helmet", "shoot"], "#d2cdff"],
    ["Ocean Odyssey", ["inky", "reef", "bubbles", "aqua"], "#9ce8f2"],
    ["Neon Arcade", ["zap", "city", "game", "pixels"], "#ffbfec"],
    ["Chill Zone", ["nimbus", "peaks", "iris", "chimes"], "#bdece0"],
    ["Glitch Mode", ["bug", "code", "glitched", "purple"], "#bed2ff"],
    ["Golden Quest", ["gold", "crown", "goldFrame", "coins"], "#ffdb7d"],
  ];
  const get = (id) => byId.get(id);
  function owns(item) {
    if (!item) return false;
    if (item.unlock) return item.unlock()[1];
    if (item.price === 0) return true;
    return item.id.startsWith("theme")
      ? profile.bought.includes(Number(item.id.slice(5)))
      : profile.owned.includes(item.id);
  }
  sets.forEach(([name, ids, colour], i) =>
    add("Banner", "set" + i, name, null, colour, () => [
      "Collect the four " + name + " items",
      ids.every((id) => owns(byId.get(id))),
    ]),
  );
  function active(item) {
    const fallback = {
      Assistant: "pip",
      Effect: "classic",
      Wallpaper: "theme" + profile.theme,
    };
    return item.id === (profile.gear[item.slot] || fallback[item.slot]);
  }
  function wishes() {
    return profile.wishes.map(get).filter((x) => x?.price && !owns(x));
  }
  function equip(item, remove = false) {
    if (!owns(item)) return;
    const { slot, id } = item;
    if (slot === "Wallpaper") {
      profile.theme =
        !remove && id.startsWith("theme") ? Number(id.slice(5)) : 0;
      delete profile.gear.Wallpaper;
      if (id.startsWith("theme")) return;
    }
    if (remove) delete profile.gear[slot];
    else profile.gear[slot] = id;
  }
  const setupPaid = (item) => !item.price || profile.setups.includes(item.id);
  function setup(item) {
    if (!owns(item) || item.category !== "Home styles") return 0;
    equip(item);
    if (setupPaid(item)) return 0;
    profile.setups.push(item.id);
    return 5;
  }
  function buy(item) {
    if (!item?.price || coins() < item.price || owns(item)) return false;
    if (item.id.startsWith("theme"))
      profile.bought.push(Number(item.id.slice(5)));
    else profile.owned.push(item.id);
    profile.wishes = wishes().map((x) => x.id);
    return true;
  }
  // Only restore recognised rewards. Never trust a stored balance or an
  // equipped item that the student has not bought or earned.
  function restore(data) {
    const unique = (list) => (Array.isArray(list) ? [...new Set(list)] : []);
    profile.owned = unique(data.owned).filter(
      (id) => get(id)?.price && !id.startsWith("theme"),
    );
    profile.wishes = unique(data.wishes);
    profile.wishes = wishes().map((x) => x.id);
    profile.setups = unique(data.setups).filter((id) => {
      const item = get(id);
      return item?.category === "Home styles" && item.price && owns(item);
    });
    for (const item of items) {
      if (data.gear?.[item.slot] === item.id) equip(item);
    }
    if (typeof data.nickname === "string")
      profile.nickname = data.nickname.trim().slice(0, 18);
    if (
      typeof data.portrait === "string" &&
      Object.hasOwn(voices, data.portrait)
    )
      profile.portrait = data.portrait;
  }
  return {
    items,
    get,
    owns,
    active,
    buy,
    equip,
    setup,
    setupPaid,
    voices,
    sets,
    wishes,
    restore,
  };
})();

function coins() {
  const previous = profile.bought.reduce((sum, i) => sum + homeThemes[i][1], 0);
  const spent = profile.owned.reduce(
    (sum, id) => sum + rewardBook.get(id).price,
    0,
  );
  return xp() / 5 + profile.setups.length * 5 - previous - spent;
}
