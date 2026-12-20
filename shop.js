// One dialog keeps the current task, scroll position and keyboard focus intact.
function openRewards(goal = null) {
  const dialog = modal;
  if (dialog.open) return;
  const coin = '<span class="coin" aria-hidden="true">★</span>';
  let changed = false;
  const saveNote = () =>
    saved
      ? "Your rewards save on this device and browser."
      : "These changes are temporary. Close the shop to check your save.";
  function refreshRewards() {
    changed = true;
    save();
  }
  const { items, get, owns, active, wishes, sets, setupPaid } = rewardBook;
  let category = "All items",
    affordable = false,
    view = "shop",
    selected = null,
    scroll = 0;
  const tabs = {
    "All items": "LayoutGrid",
    "Home styles": "Monitor",
    Buddies: "Users",
    Accessories: "GraduationCap",
    Profile: "CircleUserRound",
    Celebrations: "Sparkles",
  };
  const btn = (action, text, cls = "", attr = "") =>
    `<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
  const price = (n) => `<span class="rsPrice">${coin} ${n}</span>`;
  const root = document.createElement("div");
  root.id = "rewardStore";
  const opener = document.activeElement;
  dialog.replaceChildren(root);

  dialog.addEventListener(
    "close",
    function cleanup() {
      if (changed) {
        style();
        if (lab) {
          const wallet = $(".labWallet");
          if (wallet) {
            wallet.textContent = coins();
            wallet.parentElement.setAttribute(
              "aria-label",
              `Rewards shop, ${coins()} coins`,
            );
          }
          for (const node of app.querySelectorAll(".pal"))
            node.outerHTML = rewardArt.buddy();
        } else if (opener && opener.isConnected) {
          const action = opener.dataset.a;
          render();
          const trigger =
            app.querySelector(`[data-a="${action}"]`) ||
            $('[data-a="rewards"]');
          trigger?.focus({ preventScroll: true });
        }
      }
      root.remove();
      dialog.removeEventListener("cancel", cancel);
    },
    { once: true },
  );
  dialog.addEventListener("cancel", cancel);
  function cancel(e) {
    if (!root.isConnected) return;
    if (editing || setup || selected || view !== "shop") {
      e.preventDefault();
      back();
    }
  }
  let setup = null,
    editing = false;
  function back() {
    if (editing) return change("owned");
    if (setup) {
      setup = null;
      return detail(selected);
    }
    if (selected) {
      const id = selected.id;
      selected = null;
      list();
      dialog.scrollTop = scroll;
      const previous =
        root.querySelector(`[data-item="${id}"]`) ||
        root.querySelector(`[data-action="open:${id}"]`);
      if (previous) previous.focus({ preventScroll: true });
      else root.querySelector("h1").focus();
      return;
    }
    if (view !== "shop") {
      change("shop");
      return;
    }
    dialog.close();
  }
  const titleBar = () => `<div class="rsTop"><div class="rsWidth rsLine">
 ${btn(lab ? "exit" : "home", '<span class="keycap">QLearn</span> Quest', "rsLogo")}
 <nav class="rsLinks" aria-label="Quest">
 ${
   lab
     ? btn("exit", ico("ArrowLeft") + "Return to practice")
     : [
         ["home", "House", "Home"],
         ["skills", "BookOpen", "Skills"],
         ["achievements", "Trophy", "Achievements"],
         ["free", "Monitor", "Practice QLearn"],
       ]
         .map(([id, ic, t]) => btn(id, ico(ic, 17) + t))
         .join("")
 }
 ${btn("shop", ico("Gift", 17) + "Rewards", "rsCurrent")}</nav>
 <div class="rsRow"><span class="rsWallet">${coin} ${coins()} coins</span>${btn("owned", portrait(), "rsAvatar", 'aria-label="View my collection"')}${btn("exit", ico("X", 20), "rsExit", 'aria-label="Close shop"')}</div></div></div>`;
  function hero() {
    const item = get("orbitSky");
    return `<section class="rsHero">
 <svg class="rsLandscape" viewBox="0 0 1040 252" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
 ${Array.from({ length: 91 }, (_, i) => `<circle fill="white" opacity="${0.2 + (0.7 * (i % 11)) / 11}" cx="${425 + ((i * 139.2) % 609)}" cy="${(i * 42.97) % 233}" r="${0.5 + (1.3 * (i % 7)) / 7}"/>`).join("")}
 <path d="M436 252Q561 142 731 215T1040 116V252" fill="#baa1ff" opacity=".64"/><path d="M478 252Q568 192 713 219T1040 175V252" fill="#7660eb"/><path d="M500 252Q573 199 716 233T1040 192V252" fill="#40349a"/><path d="M680 252Q819 246 890 213T1040 193V252" fill="#201952"/>
 <circle cx="575" cy="93" r="19" fill="#ac98ff"/><path d="M559 83a19 19 0 1 0 34 16Q564 107 559 83" fill="#8967fa"/>
 <g fill="#ffd45d"><path id="rsStar" d="M0 -17 Q2 -2 14 0 Q2 2 0 17 Q-2 2 -14 0 Q-2 -2 0 -17" transform="translate(643 45)"/><use href="#rsStar" x="330" y="95"/><use href="#rsStar" x="-41" y="115"/></g></svg>
 <div class="rsSwirl"></div>${mascot("orbit", "rsOrbit")}
 <div class="rsTag">${ico("Sparkles")}Featured wallpaper</div><h2>${item.name}</h2><p>Give your Quest home screen a view of the stars.</p>
 <div class="rsRow">${btn("open:orbitSky", ico("Eye") + "Preview wallpaper", "rsWhite")}${owns(item) ? "Owned" : price(item.price) + " coins"}</div></section>`;
  }
  const card = (x) => {
    const has = owns(x),
      wish = wishes().includes(x);
    const cost = has
      ? active(x)
        ? "In use"
        : x.price === 0
          ? "Free"
          : "Owned"
      : x.unlock
        ? ico("Lock", 15) + " Earn"
        : price(x.price);
    return btn(
      "open:" + x.id,
      `<span class="rsPic" data-slot="${x.slot}">${rewardArt.art(x)}${wish ? '<span class="rsSaved">' + ico("Star") + "</span>" : ""}</span>
 <span class="rsInfo"><small>${x.label}</small><span class="rsLine"><b>${x.name}</b><span class="rsStatus">${cost}<span class="rsRead">${has ? "" : x.unlock ? " through progress" : " coins"}${wish ? ", on wishlist" : ""}</span></span></span></span>`,
      "rsCard " + (active(x) ? "wearing" : ""),
      `data-item="${x.id}"`,
    );
  };
  function collections() {
    return sets
      .map(([title, ids], i) => {
        const list = ids.map(get),
          banner = get("set" + i),
          n = list.filter(owns).length;
        return `<section class="rsGroup"><div class="rsLine"><h2>${title} · ${n}/4</h2>${btn("open:" + banner.id, ico(n === 4 ? "CircleCheck" : "Lock", 17) + (n === 4 ? "Background unlocked" : "Bonus background"), "rsText")}</div><div class="rsGrid">${list.map(card).join("")}</div></section>`;
      })
      .join("");
  }
  function list(focus) {
    const all = view === "shop",
      owned = view === "owned",
      groups = view === "sets",
      saved = wishes();
    let filtered = owned
      ? items.filter(owns)
      : view === "wishes"
        ? saved
        : items;
    if (category !== "All items")
      filtered = filtered.filter((x) => x.category === category);
    if (affordable)
      filtered = filtered.filter(
        (x) => !owns(x) && x.price && x.price <= coins(),
      );
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
 <div class="rsLine rsTitle"><h1 id="dialogTitle" tabindex="-1">${all ? "Rewards shop" : owned ? "My collection" : groups ? "Themed sets" : "Wishlist"}</h1><div class="rsRow">
 ${all ? btn("owned", ico("FolderOpen") + "My collection", "rsWhite") : btn("shop", ico("ArrowLeft") + "Shop", "rsWhite")}
 </div></div>
 ${owned ? `<div class="rsOwner rsLine">${rewardArt.identity()}${btn("edit", ico("Pencil", 16) + "Edit profile", "rsWhite")}</div>` : ""}
 ${all && category === "All items" && !affordable ? hero() : ""}
 ${
   !all
     ? `<div class="rsRow rsSub">${[
         ["owned", "My items", "CircleCheck"],
         ["wishes", "Wishlist · " + saved.length, "Star"],
         ["sets", "Themed sets", "LayoutGrid"],
       ]
         .map(([k, n, i]) => btn(k, ico(i) + n, k === view ? "rsActive" : ""))
         .join("")}</div>`
     : ""
 }
 ${
   groups
     ? "<p>Collect each set of four to unlock its exclusive profile background.</p>" +
       collections()
     : `${
         all || owned
           ? `<div class="rsTabs rsLine"><div class="rsRow">${Object.entries(
               tabs,
             )
               .map(([k, v]) =>
                 btn(
                   "tab:" + k,
                   ico(v, 17) + k,
                   k === category ? "rsActive" : "",
                   `aria-pressed="${k === category}"`,
                 ),
               )
               .join(
                 "",
               )}</div>${all ? btn("afford", '<span class="rsSwitch"></span>Only what I can afford', "rsFilter", `role="switch" aria-checked="${affordable}"`) : ""}</div>`
           : ""
       }
 ${
   all && category === "All items" && !affordable
     ? `<div class="rsGrid">${filtered.slice(0, 4).map(card).join("")}</div>
 <div class="rsLine rsStrip"><span>Earn 20 coins per new skill. Preview for free and keep your XP when you spend.</span><div class="rsRow">${btn("wishes", ico("Star", 16) + "Wishlist · " + saved.length, "rsText")}${btn("sets", ico("LayoutGrid", 16) + "Themed sets", "rsText")}</div></div>`
     : ""
 }
 ${view === "wishes" && saved.length ? "<p>Your first wish appears on Home. Open any wish to make it your goal.</p>" : ""}
 ${
   filtered.length
     ? `<div class="rsGrid">${filtered
         .slice(all && category === "All items" && !affordable ? 4 : 0)
         .map(card)
         .join("")}</div>`
     : `<div class="rsEmpty">${mascot("nimbus")}<h2>${affordable ? "Nothing in your budget here yet" : owned ? "No items here yet" : "Your wishlist is empty"}</h2>
 <p>${affordable ? "Earn 20 coins for each new skill you pass." : owned ? "Browse this category or explore a themed set." : "Preview a reward and select Add to wishlist."}</p>${btn("shop", "Browse all rewards", "rsPrimary")}</div>`
 }`
 }
 <p data-shop-save class="rsFoot" role="status">${saveNote()}</p></div>`;
    if (focus)
      root
        .querySelector(`[data-action="${focus}"]`)
        ?.focus({ preventScroll: true });
  }
  function change(to) {
    editing = false;
    setup = null;
    selected = null;
    view = to;
    category = "All items";
    affordable = false;
    list();
    dialog.scrollTop = 0;
    root.querySelector("h1").focus({ preventScroll: true });
  }
  function detail(x, message = "") {
    selected = x;
    const has = owns(x),
      owned = has && active(x),
      homeStyle = x.category === "Home styles",
      wish = wishes().includes(x),
      left = x.price - coins();
    const gear = { ...profile.gear, [x.slot]: x.id };
    const preview = homeStyle
      ? rewardArt.preview(gear)
      : x.category === "Profile"
        ? rewardArt.identity(gear)
        : x.category === "Buddies" || x.category === "Accessories"
          ? rewardArt.buddy("pip", gear)
          : rewardArt.art(x);
    const note =
      {
        Wallpaper: "Changes the banner behind your buddy on Quest Home.",
        Accent: "Changes the main buttons and highlights in the Quest hub.",
        Theme:
          "Gives the Quest hub a dark background. The practice school stays the same.",
        Cursor:
          "Move your mouse over the preview to try this pointer for the Quest hub.",
        Assistant:
          rewardBook.voices[rewardArt.companion(gear)][2] +
          ". Your buddy joins you on Home and during practice.",
        Accessory: "Wear this on any study buddy.",
        Sound: !profile.sound
          ? "Sound is off. Turn it on in Settings to listen."
          : "Plays when you get a step right.",
        Effect: !reducedMotion()
          ? "Celebrate correct answers and completed skills."
          : "Animations are off while reduced motion is enabled.",
      }[x.slot] || "Personalise your profile on Home and Achievements.";
    const isEffect = x.slot === "Effect",
      isSound = x.slot === "Sound";
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
 ${btn("back", ico("ArrowLeft") + (view === "shop" ? "Rewards shop" : "Back"), "rsText rsBack")}
 <div class="rsDetail">
 <div class="rsSample" data-slot="${x.slot}">${preview}${x.slot === "Cursor" ? `<div class="rsPointer">${rewardArt.art(x)}</div>` : ""}</div>
 <div class="rsCopy"><small>${x.label} · ${x.unlock ? (has ? "Earned reward" : "Unlock with progress") : x.price === 0 ? "Free" : x.price <= 20 ? "Standard" : x.price <= 50 ? "Special" : x.price <= 100 ? "Premium" : "Ultimate"}</small><h1 id="dialogTitle" tabindex="-1">${x.name}</h1>
 ${message ? `<p role="status" class="rsGood">${ico("CircleCheck")} ${message}</p>` : ""}
 <p>${note}</p>
 ${isEffect || isSound ? btn("preview", ico(isSound ? "Volume2" : "Play", 16) + (isSound ? "Play sound" : "Replay celebration"), "rsText", (isSound ? !profile.sound : reducedMotion()) ? "disabled" : "") : ""}
 ${x.unlock ? `<p>${ico(has ? "CircleCheck" : "Lock", 17)} ${x.unlock()[0]}</p>` : ""}
 <div class="rsOptions">
 ${
   has
     ? `${homeStyle ? btn("setup", ico("Monitor") + "Set it up myself" + (setupPaid(x) ? "" : " · +5 coins"), "rsPrimary") : ""}
 ${!owned ? btn("equip", homeStyle ? "Apply for me" : "Equip", homeStyle ? "rsWhite" : "rsPrimary") : ["classic", "pip", "theme0"].includes(x.id) ? "<b>In use</b>" : btn("remove", "Unequip", "rsWhite")}
 ${homeStyle && !setupPaid(x) ? "<small>Earn the bonus once by changing this setting in Quest.</small>" : ""}`
     : x.unlock
       ? x.id.startsWith("set")
         ? btn("sets", "View themed sets", "rsWhite")
         : btn(
             lab ? "exit" : "skills",
             lab ? "Return to practice" : "View skills",
             "rsWhite",
           )
       : `<div class="rsLine"><strong>${price(x.price)} coins</strong><span>${left > 0 ? left + " more needed" : coins() - x.price + " left after purchase"}</span></div>
 ${btn("buy", "Buy for " + x.price + " coins", "rsPrimary", left > 0 ? "disabled" : "")}
 ${btn("wish", ico("Star") + (wish ? "Remove from wishlist" : "Add to wishlist"), "rsWhite")}
 ${wish && wishes()[0] !== x ? btn("goal", "Make this my goal", "rsText") : ""}
 <small>${homeStyle ? "Choose automatic or hands-on setup after purchase." : "Choose when to equip it."} Your XP stays the same.</small>`
 }
 </div></div></div><p data-shop-save class="rsFoot">${saveNote()}</p></div>`;
    dialog.scrollTop = 0;
    if (homeStyle && gear.Cursor)
      root.querySelector(".rsSample").style.cursor = rewardArt.pointerStyle(
        gear.Cursor,
      );

    const target = root.querySelector(".rsGood") || root.querySelector("h1");
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (isEffect && !message) playEffect(root.querySelector(".rsSample"), x.id);
  }
  function editProfile() {
    editing = true;
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
      ${btn("back", ico("ArrowLeft") + "My collection", "rsText rsBack")}
      <form class="rsEditor"><h1 id="dialogTitle" tabindex="-1">Edit profile</h1>
      <label for="rsName">Nickname</label>
      <input id="rsName" maxlength="18" value="${esc(profile.nickname)}" placeholder="Learner" autocomplete="off" aria-describedby="rsPrivacy">
      <p id="rsPrivacy">Use a made-up name. It stays in this browser.</p>
      <fieldset><legend>Avatar</legend>
      ${Object.keys(rewardBook.voices)
        .map(
          (key) =>
            `<label><input type="radio" name="face" value="${key}" ${profile.portrait === key ? "checked" : ""}><span>${portrait(key)}</span></label>`,
        )
        .join("")}
      </fieldset><button class="rsPrimary">Save changes</button></form></div>`;
    dialog.scrollTop = 0;
    root.querySelector("h1").focus({ preventScroll: true });
    root.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      profile.nickname = root.querySelector("#rsName").value.trim();
      profile.portrait = new FormData(e.currentTarget).get("face");
      refreshRewards();
      change("owned");
    };
  }

  // Apply a style via Quest's own appearance controls. Only the requested
  // setting earns a bonus, and it can only pay once for each purchased item.
  function showSetup(message = "") {
    setup ??= { slot: "", choice: null };
    const slots = {
      Wallpaper: "Wallpaper",
      Cursor: "Pointer",
      Accent: "Accent colour",
      Theme: "Appearance",
    };
    const options = items.filter((it) => it.slot === setup.slot && owns(it));
    const gear = { ...profile.gear };
    if (setup.choice) gear[setup.slot] = setup.choice.id;
    root.innerHTML =
      titleBar() +
      `<div class="rsWidth rsBody">
    ${btn("back", ico("ArrowLeft") + selected.name, "rsText rsBack")}
    <div class="rsDetail"><div class="rsSample">${rewardArt.preview(gear)}</div>
    <div class="rsCopy"><small>Set it up myself</small>
    <h1 id="dialogTitle" tabindex="-1">Personalise Quest</h1>
    <p>Select <b>${slots[selected.slot]}</b>, choose <b>${selected.name}</b> and apply it.${setupPaid(selected) ? "" : " Earn 5 coins the first time."}</p>
    <div class="rsOptions">
    ${Object.entries(slots)
      .map(([key, label]) =>
        btn(
          "slot:" + key,
          label,
          setup.slot === key ? "rsActive" : "rsWhite",
          `aria-pressed="${setup.slot === key}"`,
        ),
      )
      .join("")}
    ${
      setup.slot
        ? `<label for="rsPick">My choices</label><select id="rsPick">
      <option value="">Choose an item</option>${options.map((it) => `<option value="${it.id}" ${setup.choice === it ? "selected" : ""}>${it.name}</option>`).join("")}</select>`
        : ""
    }
    <p role="status">${message}</p>
    ${btn("apply", "Apply changes", "rsPrimary", setup.choice ? "" : "disabled")}</div>
    </div></div></div>`;
    const picker = root.querySelector("#rsPick");
    if (picker) {
      picker.onchange = () => {
        setup.choice = get(picker.value);
        showSetup();
        root.querySelector("#rsPick").focus({ preventScroll: true });
      };
      if (setup.choice?.slot === "Cursor")
        root.querySelector(".rsSample").style.cursor = rewardArt.pointerStyle(
          setup.choice.id,
        );
    } else dialog.scrollTop = 0;
    const focus = setup.slot
      ? root.querySelector(`[data-action="slot:${setup.slot}"]`)
      : root.querySelector("h1");
    focus.focus({ preventScroll: true });
  }
  function setupAction(action, id) {
    if (action === "slot") {
      setup.slot = id;
      setup.choice = null;
      showSetup(
        id === selected.slot
          ? ""
          : "Try the setting named in the instructions.",
      );
    } else if (action === "apply") {
      if (setup.choice !== selected)
        return showSetup("Choose " + selected.name + " before applying.");
      const bonus = rewardBook.setup(selected);
      setup = null;
      refreshRewards();
      detail(selected, "Applied to Quest!" + (bonus ? " +5 coins" : ""));
      chime([740, 988, 1109, 1480]);
      playEffect(root.querySelector(".rsSample"), "pop", 20);
    }
  }
  root.onclick = (e) => {
    e.stopPropagation();
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    const [a, id] = action.split(":"),
      x = selected;
    if (a === "exit") return dialog.close();
    if (a === "back") return back();
    if (["home", "skills", "achievements", "free"].includes(a)) {
      dialog.close();
      return handle(a);
    }
    if (["owned", "sets", "wishes", "shop"].includes(a)) return change(a);
    if (a === "edit") return editProfile();
    if (a === "open") {
      scroll = dialog.scrollTop;
      return detail(get(id));
    }
    if (a === "tab" || a === "afford") {
      if (a === "tab") category = id;
      else affordable = !affordable;
      list(action);
      dialog.scrollTop = 0;
      return;
    }
    if (!x) return;
    if (setup) return setupAction(a, id);
    if (a === "preview")
      return x.slot === "Sound"
        ? playRewardSound(x.id)
        : playEffect(root.querySelector(".rsSample"), x.id);
    if (a === "setup" && owns(x) && x.category === "Home styles")
      return showSetup();
    if (a === "buy") {
      const locked = items.filter((it) => it.id.startsWith("set") && !owns(it));
      if (!rewardBook.buy(x)) return;
      refreshRewards();
      chime([740, 988, 1109, 1480]);
      const unlocked = locked.find(owns);
      detail(
        x,
        "Added to your collection!" +
          (unlocked ? " " + unlocked.name + " background unlocked." : ""),
      );
      playEffect(root.querySelector(".rsSample"), "pop");

      return;
    }
    if (a === "wish" || a === "goal") {
      const saved = wishes(),
        remove = a === "wish" && saved.includes(x);
      const other = saved.filter((y) => y !== x);
      profile.wishes = (
        remove ? other : a === "goal" ? [x, ...other] : [...other, x]
      ).map((y) => y.id);
      refreshRewards();
      return detail(
        x,
        remove
          ? "Removed from wishlist."
          : wishes()[0] === x
            ? "This is your goal on Home."
            : "Added to wishlist.",
      );
    }
    if (a === "equip" || a === "remove") {
      rewardBook.equip(x, a === "remove");
      refreshRewards();
      chime([760], { duration: 0.115 });
      detail(x, a === "remove" ? "Unequipped." : "In use.");
    }
  };
  if (goal === "profile") editProfile();
  else if (goal && get(goal)) detail(get(goal));
  else list();
  dialog.showModal();
  dialog.scrollTop = 0;
  root.querySelector("h1").focus({ preventScroll: true });
}
