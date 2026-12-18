/* Logique applicative de la PWA Four Electrolux EOD6P46X */
(function (global) {
  "use strict";

  const { DATA, iconSVG, renderRackSVG } = global.OvenApp;
  const STORAGE = {
    theme: "appli-four-theme",
    favs: "appli-four-favs",
    notes: "appli-four-notes",
    custom: "appli-four-custom",
    steamCount: "appli-four-steam-count",
    pyroChecks: "appli-four-pyro-checks"
  };

  const state = {
    query: "",
    sourceFilter: "all",
    categoryFilter: "all",
    favs: loadJSON(STORAGE.favs, []),
    notes: loadJSON(STORAGE.notes, {}),
    customPresets: loadJSON(STORAGE.custom, []),
    steamCount: Number(loadRaw(STORAGE.steamCount, "0")) || 0,
    pyroChecks: loadJSON(STORAGE.pyroChecks, {}),
    wakeLock: null,
    pendingSync: null
  };

  function loadRaw(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (_) {
      return fallback;
    }
  }

  function saveRaw(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {}
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function normalize(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function setSVG(container, name, size, label) {
    if (!container) return;
    container.innerHTML = iconSVG(name, { size: size || 20, label: label || "" });
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* ---- Thème clair / sombre (conforme au guide dark-mode-toggle) ---- */
  function getSystemScheme() {
    return global.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function getRenderedScheme() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta && (meta.content === "light" || meta.content === "dark")) {
      return meta.content;
    }
    return getSystemScheme();
  }

  function applyThemeMeta(stored) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = stored === "light" || stored === "dark" ? stored : "light dark";
    }
    updateThemeButton();
  }

  function updateThemeButton() {
    const btn = document.getElementById("theme-toggle-btn");
    const iconWrap = document.getElementById("theme-icon");
    if (!btn || !iconWrap) return;
    const current = getRenderedScheme();
    const nextIsDark = current === "light";
    setSVG(iconWrap, nextIsDark ? "moon" : "sun", 20);
    btn.setAttribute("aria-label", nextIsDark ? "Passer en thème sombre" : "Passer en thème clair");
  }

  function initTheme() {
    const stored = loadRaw(STORAGE.theme, null);
    applyThemeMeta(stored);
    const btn = document.getElementById("theme-toggle-btn");
    btn.addEventListener("click", () => {
      const target = getRenderedScheme() === "light" ? "dark" : "light";
      const system = getSystemScheme();
      try {
        if (target === system) {
          localStorage.removeItem(STORAGE.theme);
          applyThemeMeta(null);
        } else {
          localStorage.setItem(STORAGE.theme, target);
          applyThemeMeta(target);
        }
      } catch (_) {
        applyThemeMeta(target);
      }
    });
    global.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      updateThemeButton();
    });
    global.addEventListener("storage", (e) => {
      if (e.key === STORAGE.theme) applyThemeMeta(e.newValue);
    });
  }

  /* ---- Screen Wake Lock API (mains prises en cuisine) ---- */
  function initWakeLock() {
    const btn = document.getElementById("wakelock-btn");
    const iconWrap = document.getElementById("wakelock-icon");
    if (!("wakeLock" in navigator) || !btn) return;
    btn.hidden = false;
    setSVG(iconWrap, "lamp", 18);

    async function toggleWakeLock() {
      if (state.wakeLock) {
        try {
          await state.wakeLock.release();
        } catch (_) {}
        state.wakeLock = null;
        btn.setAttribute("aria-pressed", "false");
        showToast("Mise en veille normale rétablie");
        return;
      }
      try {
        state.wakeLock = await navigator.wakeLock.request("screen");
        btn.setAttribute("aria-pressed", "true");
        showToast("L'écran restera allumé pendant la cuisine");
        state.wakeLock.addEventListener("release", () => {
          state.wakeLock = null;
          btn.setAttribute("aria-pressed", "false");
        });
      } catch (_) {
        showToast("Impossible de maintenir l'écran actif");
      }
    }

    btn.addEventListener("click", toggleWakeLock);
    document.addEventListener("visibilitychange", async () => {
      if (document.visibilityState === "visible" && btn.getAttribute("aria-pressed") === "true" && !state.wakeLock) {
        try {
          state.wakeLock = await navigator.wakeLock.request("screen");
        } catch (_) {}
      }
    });
  }

  /* ---- Onglets accessibles (WAI-ARIA tabs + until-found + beforematch) ---- */
  function initTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    function selectTab(targetTab, focusTab) {
      tabs.forEach((tab, idx) => {
        const active = tab === targetTab;
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.tabIndex = active ? 0 : -1;
        const panel = panels[idx];
        if (panel) {
          if (active) {
            panel.removeAttribute("hidden");
            panel.tabIndex = 0;
          } else {
            panel.hidden = "until-found";
            panel.removeAttribute("tabindex");
          }
        }
      });
      if (focusTab) {
        targetTab.focus();
      }
      targetTab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => selectTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          selectTab(tabs[nextIdx], true);
        }
      });
    });

    panels.forEach((panel, idx) => {
      panel.addEventListener("beforematch", () => {
        selectTab(tabs[idx], false);
      });
    });
  }

  /* ---- Fallbacks natifs <dialog closedby="any"> pour Safari ---- */
  function initDialogs() {
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close();
      });
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        const isOutside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        dialog.addEventListener("pointerdown", (e) => {
          pressedOutside = isOutside(e);
        });
        dialog.addEventListener("pointerup", (e) => {
          if (pressedOutside && isOutside(e)) dialog.close();
        });
      });
    }
  }

  /* ---- Données fusionnées Cuisiner ---- */
  function getAllCookItems() {
    const customMapped = state.customPresets.map((item) => ({
      ...item,
      kind: "custom",
      source: "Réglage maison"
    }));
    return [
      ...customMapped,
      ...DATA.ASSISTED_PROGRAMS,
      ...DATA.MANUAL_PRESETS,
      ...DATA.MANUAL_ECO_TABLE
    ];
  }

  function getModeById(id) {
    return DATA.MODES.find((m) => m.id === id) || null;
  }

  function isFav(id) {
    return state.favs.includes(id);
  }

  function toggleFav(id) {
    if (isFav(id)) {
      state.favs = state.favs.filter((f) => f !== id);
      showToast("Retiré des favoris");
    } else {
      state.favs = [...state.favs, id];
      showToast("Ajouté aux favoris");
    }
    saveJSON(STORAGE.favs, state.favs);
    renderCookResults();
  }

  /* ---- Filtres Cuisiner ---- */
  const SOURCE_FILTERS = [
    { id: "all", label: "Tout voir" },
    { id: "fav", label: "Favoris" },
    { id: "assisted", label: "P1-P45 Assistée" },
    { id: "manual-repere", label: "Repères manuels" },
    { id: "eco-humide", label: "Notice Éco / IEC" },
    { id: "custom", label: "Mes réglages" }
  ];

  const FOOD_FILTERS = DATA.CATEGORIES.filter(
    (c) => !["fav", "assisted", "manual-repere", "eco-humide"].includes(c.id)
  );

  function renderChips() {
    const sourceHost = document.getElementById("source-chips");
    const catHost = document.getElementById("category-chips");
    sourceHost.innerHTML = "";
    catHost.innerHTML = "";

    SOURCE_FILTERS.forEach((f) => {
      const btn = el("button", "chip", f.label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", state.sourceFilter === f.id ? "true" : "false");
      btn.addEventListener("click", () => {
        state.sourceFilter = f.id;
        renderChips();
        renderCookResults();
      });
      sourceHost.appendChild(btn);
    });

    FOOD_FILTERS.forEach((f) => {
      const btn = el("button", "chip", f.label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", state.categoryFilter === f.id ? "true" : "false");
      btn.addEventListener("click", () => {
        state.categoryFilter = f.id;
        renderChips();
        renderCookResults();
      });
      catHost.appendChild(btn);
    });
  }

  function matchesFilters(item) {
    if (state.sourceFilter === "fav" && !isFav(item.id)) return false;
    if (state.sourceFilter !== "all" && state.sourceFilter !== "fav" && item.kind !== state.sourceFilter) return false;
    if (state.categoryFilter !== "all" && item.category !== state.categoryFilter) return false;

    if (state.query.trim()) {
      const tokens = normalize(state.query).split(/\s+/).filter(Boolean);
      const haystack = normalize([
        item.code,
        item.title,
        item.accessory,
        item.instructions,
        item.keywords,
        item.source,
        state.notes[item.id] || ""
      ].join(" "));
      return tokens.every((t) => haystack.includes(t));
    }
    return true;
  }

  function createBadge(text, cls, iconName) {
    const span = el("span", `badge ${cls || ""}`.trim());
    if (iconName) {
      const iconWrap = el("span", "badge-icon");
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.innerHTML = iconSVG(iconName, { size: 14 });
      span.appendChild(iconWrap);
    }
    span.appendChild(document.createTextNode(text));
    return span;
  }

  function renderCookResults() {
    const host = document.getElementById("cook-results");
    const countEl = document.getElementById("results-count");
    const items = getAllCookItems().filter(matchesFilters);

    countEl.textContent = `${items.length} fiche${items.length > 1 ? "s" : ""}`;
    host.innerHTML = "";

    if (items.length === 0) {
      const empty = el("div", "empty-state");
      empty.appendChild(el("h2", "section-title", "Aucun résultat"));
      empty.appendChild(el("p", "muted", "Essayez un autre mot-clé (ex : poulet, pizza, P18) ou réinitialisez les filtres."));
      const resetBtn = el("button", "btn-secondary", "Tout afficher");
      resetBtn.type = "button";
      resetBtn.addEventListener("click", () => {
        state.query = "";
        state.sourceFilter = "all";
        state.categoryFilter = "all";
        const input = document.getElementById("global-search");
        input.value = "";
        document.getElementById("clear-search").hidden = true;
        renderChips();
        renderCookResults();
      });
      empty.appendChild(resetBtn);
      host.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const card = el("article", "cook-card");

      const head = el("div", "cook-card-head");
      const titleWrap = el("div", "cook-card-title-wrap");

      if (item.kind === "assisted") {
        titleWrap.appendChild(el("span", "led-code", item.code));
      } else {
        const modeBox = el("span", "mode-badge-box");
        modeBox.setAttribute("aria-hidden", "true");
        modeBox.innerHTML = iconSVG(item.modeId || "conventional", { size: 22 });
        titleWrap.appendChild(modeBox);
      }

      const titleText = el("div");
      titleText.appendChild(el("h2", "cook-card-title", item.title));
      const modeObj = item.modeId ? getModeById(item.modeId) : null;
      const subParts = [];
      if (item.kind === "assisted") subParts.push("Cuisson assistée (Menu)");
      else if (modeObj) subParts.push(`${item.source} : ${modeObj.name}`);
      else subParts.push(item.source || "Réglage");
      if (item.temp) subParts.push(item.temp);
      if (item.duration) subParts.push(item.duration);
      titleText.appendChild(el("p", "cook-card-sub", subParts.join(" - ")));
      titleWrap.appendChild(titleText);

      const favBtn = el("button", "fav-btn");
      favBtn.type = "button";
      const favActive = isFav(item.id);
      favBtn.setAttribute("aria-pressed", favActive ? "true" : "false");
      favBtn.setAttribute("aria-label", `${favActive ? "Retirer des" : "Ajouter aux"} favoris : ${item.title}`);
      favBtn.innerHTML = iconSVG(favActive ? "star-filled" : "star", { size: 22 });
      favBtn.addEventListener("click", () => toggleFav(item.id));

      head.appendChild(titleWrap);
      head.appendChild(favBtn);
      card.appendChild(head);

      const badges = el("div", "badge-row");
      if (item.waterMl) badges.appendChild(createBadge(`Eau à froid : ${item.waterMl}`, "badge-steam", "water-cavity"));
      if (item.preheat) badges.appendChild(createBadge("Préchauffer", "badge-warn", "preheat"));
      if (item.weightAdjustable) badges.appendChild(createBadge("Poids réglable", "", "weight"));
      if (item.kind === "manual-repere") badges.appendChild(createBadge("Repère manuel", "badge-warn"));
      if (item.kind === "custom") badges.appendChild(createBadge("Maison", "badge-success"));
      if (badges.childElementCount > 0) card.appendChild(badges);

      const body = el("div", "cook-card-body");
      const details = el("div", "cook-card-details");
      if (item.weight && item.weight !== "-") {
        details.appendChild(el("div", "", `Poids : ${item.weight}`));
      }
      details.appendChild(el("div", "", `Accessoire : ${item.accessory || "-"}`));
      details.appendChild(el("div", "muted", `Niveau : ${Array.isArray(item.levels) ? item.levels.join(" et ") : "-"}`));
      body.appendChild(details);

      const rackWrap = el("div");
      rackWrap.innerHTML = renderRackSVG(item.levels || [], true);
      body.appendChild(rackWrap);
      card.appendChild(body);

      const personalNote = state.notes[item.id];
      if (personalNote) {
        card.appendChild(el("p", "cook-card-note", `Note : ${personalNote}`));
      }

      const actions = el("div", "cook-card-actions");
      const openBtn = el("button", "card-open-btn", "Voir les étapes sur le four");
      openBtn.type = "button";
      openBtn.addEventListener("click", () => openItemDialog(item));
      actions.appendChild(openBtn);
      card.appendChild(actions);

      frag.appendChild(card);
    });

    host.appendChild(frag);
  }

  /* ---- Dialogue détail d'un plat ---- */
  function buildOvenSteps(item) {
    const steps = [];
    if (item.waterMl) {
      steps.push(`FOUR FROID : versez ${item.waterMl} d'eau du robinet dans le creux du fond (jamais à chaud, max 250 ml).`);
    }
    if (item.kind === "assisted") {
      steps.push("Appuyez sur les deux manettes pour les sortir.");
      steps.push("Tournez la manette gauche sur Menu (icône 3 barres).");
      steps.push("Tournez la manette droite pour choisir Cuisson assistée (couverts), puis appuyez sur OK.");
      steps.push(`Tournez la manette droite jusqu'à afficher ${item.code}, puis appuyez sur OK.`);
      if (item.weightAdjustable) {
        steps.push(`Réglez le poids (${item.weight}) avec la manette droite, puis appuyez sur OK.`);
      }
      if (item.preheat) {
        steps.push("Laissez le four préchauffer à vide puis enfournez et appuyez sur OK.");
      } else {
        steps.push(`Placez le plat (${item.accessory}) au niveau ${item.levels.join(" et ")}, puis appuyez sur OK.`);
      }
    } else {
      const modeObj = getModeById(item.modeId);
      steps.push("Appuyez sur les deux manettes pour les sortir.");
      steps.push(`Tournez la manette gauche sur : ${modeObj ? modeObj.name : item.modeId}.`);
      if (item.temp) {
        steps.push(`Tournez la manette droite pour régler la température sur ${item.temp}.`);
      }
      if (item.preheat) {
        const extra = item.modeId === "steambake" ? " (10 min à vide pour créer la vapeur)" : "";
        steps.push(`Préchauffez le four${extra} avant d'enfourner.`);
      }
      steps.push(`Enfournez (${item.accessory || "plat adapté"}) au niveau ${item.levels.join(" et ")}.`);
      if (item.duration) {
        steps.push(`Réglez l'Heure de cuisson (Cloche + STOP) ou un minuteur sur ${item.duration}.`);
      }
    }
    return steps;
  }

  function openItemDialog(item) {
    const dlg = document.getElementById("item-dialog");
    const titleEl = document.getElementById("item-dialog-title");
    const subEl = document.getElementById("item-dialog-sub");
    const bodyEl = document.getElementById("item-dialog-body");
    const footEl = document.getElementById("item-dialog-foot");

    titleEl.textContent = item.kind === "assisted" ? `${item.code} - ${item.title}` : item.title;
    const modeObj = item.modeId ? getModeById(item.modeId) : null;
    subEl.textContent = item.kind === "assisted"
      ? "Programme officiel de cuisson assistée (notice p. 12-15)"
      : `${item.source || "Réglage"}${modeObj ? ` | ${modeObj.name}` : ""}${item.temp ? ` | ${item.temp}` : ""}${item.duration ? ` | ${item.duration}` : ""}`;

    bodyEl.innerHTML = "";
    footEl.innerHTML = "";

    // Récap visuel + schéma de grille
    const summaryWrap = el("div", "cook-card-body");
    const infoList = el("div", "cook-card-details");
    if (item.weight && item.weight !== "-") infoList.appendChild(el("div", "", `Poids indicatif : ${item.weight}`));
    infoList.appendChild(el("div", "", `Accessoire : ${item.accessory || "-"}`));
    infoList.appendChild(el("div", "", `Niveau de grille : ${item.levels.join(" et ")} (sur 5 depuis le bas)`));
    summaryWrap.appendChild(infoList);
    const rackBox = el("div");
    rackBox.innerHTML = renderRackSVG(item.levels || [], false);
    summaryWrap.appendChild(rackBox);
    bodyEl.appendChild(summaryWrap);

    if (item.waterMl) {
      const waterCallout = el("div", "callout callout-steam");
      waterCallout.appendChild(el("strong", "", `Eau dans la cavité : ${item.waterMl}`));
      waterCallout.appendChild(el("span", "", "Verser uniquement dans le creux du fond quand le four est FROID. Essuyer l'eau restante après refroidissement."));
      bodyEl.appendChild(waterCallout);
    }

    if (item.instructions) {
      const noteCallout = el("div", "callout");
      noteCallout.appendChild(el("strong", "", "Consigne de cuisson"));
      noteCallout.appendChild(el("span", "", item.instructions));
      bodyEl.appendChild(noteCallout);
    }

    const stepsTitle = el("h2", "section-title", "Réglage pas à pas sur le four");
    bodyEl.appendChild(stepsTitle);
    const ol = el("ol", "step-list");
    buildOvenSteps(item).forEach((s) => ol.appendChild(el("li", "", s)));
    bodyEl.appendChild(ol);

    // Note personnelle locale
    const noteField = el("div", "field");
    const noteLabel = el("label", "", "Votre note perso (enregistrée sur ce téléphone)");
    noteLabel.htmlFor = "item-personal-note";
    const noteInput = el("textarea");
    noteInput.id = "item-personal-note";
    noteInput.rows = 2;
    noteInput.placeholder = "Ex : Ajouter 5 min dans notre moule, thermostat parfait...";
    noteInput.value = state.notes[item.id] || "";
    const saveNoteBtn = el("button", "btn-secondary", "Enregistrer la note");
    saveNoteBtn.type = "button";
    saveNoteBtn.addEventListener("click", () => {
      const val = noteInput.value.trim();
      if (val) state.notes[item.id] = val;
      else delete state.notes[item.id];
      saveJSON(STORAGE.notes, state.notes);
      renderCookResults();
      showToast("Note enregistrée");
    });
    noteField.appendChild(noteLabel);
    noteField.appendChild(noteInput);
    noteField.appendChild(saveNoteBtn);
    bodyEl.appendChild(noteField);

    // Pied du dialogue : favoris + édition/suppression si réglage maison
    const favBtn = el("button", "btn-secondary", isFav(item.id) ? "Retirer des favoris" : "Ajouter aux favoris");
    favBtn.type = "button";
    favBtn.addEventListener("click", () => {
      toggleFav(item.id);
      favBtn.textContent = isFav(item.id) ? "Retirer des favoris" : "Ajouter aux favoris";
    });
    footEl.appendChild(favBtn);

    if (item.kind === "custom") {
      const editBtn = el("button", "btn-secondary", "Modifier");
      editBtn.type = "button";
      editBtn.addEventListener("click", () => {
        dlg.close();
        openCustomDialog(item);
      });
      const delBtn = el("button", "btn-danger", "Supprimer");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.customPresets = state.customPresets.filter((p) => p.id !== item.id);
        saveJSON(STORAGE.custom, state.customPresets);
        dlg.close();
        renderCookResults();
        showToast("Réglage maison supprimé");
      });
      footEl.appendChild(editBtn);
      footEl.appendChild(delBtn);
    }

    const closeFootBtn = el("button", "btn-primary", "Fermer");
    closeFootBtn.type = "button";
    closeFootBtn.addEventListener("click", () => dlg.close());
    footEl.appendChild(closeFootBtn);

    dlg.showModal();
  }

  /* ---- Dialogue ajout / édition réglage maison ---- */
  function openCustomDialog(existing) {
    const dlg = document.getElementById("custom-dialog");
    const title = document.getElementById("custom-dialog-title");
    const idInput = document.getElementById("custom-id");
    const nameInput = document.getElementById("custom-title");
    const catSelect = document.getElementById("custom-category");
    const modeSelect = document.getElementById("custom-mode");
    const tempInput = document.getElementById("custom-temp");
    const durInput = document.getElementById("custom-duration");
    const lvlSelect = document.getElementById("custom-level");
    const waterInput = document.getElementById("custom-water");
    const preheatInput = document.getElementById("custom-preheat");
    const accInput = document.getElementById("custom-accessory");
    const instInput = document.getElementById("custom-instructions");

    if (existing) {
      title.textContent = "Modifier un réglage maison";
      idInput.value = existing.id;
      nameInput.value = existing.title || "";
      catSelect.value = existing.category || "plat";
      modeSelect.value = existing.modeId || "true-fan";
      tempInput.value = existing.temp || "";
      durInput.value = existing.duration || "";
      lvlSelect.value = String((existing.levels && existing.levels[0]) || 2);
      waterInput.value = existing.waterMl || "";
      preheatInput.checked = Boolean(existing.preheat);
      accInput.value = existing.accessory || "";
      instInput.value = existing.instructions || "";
    } else {
      title.textContent = "Ajouter un réglage maison";
      idInput.value = "";
      document.getElementById("custom-form").reset();
      lvlSelect.value = "2";
      preheatInput.checked = false;
    }
    dlg.showModal();
  }

  function initCustomForm() {
    const modeSelect = document.getElementById("custom-mode");
    DATA.MODES.forEach((m) => {
      const opt = el("option", "", m.name);
      opt.value = m.id;
      modeSelect.appendChild(opt);
    });

    document.getElementById("add-custom-btn").addEventListener("click", () => openCustomDialog(null));

    document.getElementById("custom-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const existingId = document.getElementById("custom-id").value;
      const titleVal = document.getElementById("custom-title").value.trim();
      if (!titleVal) return;

      const entry = {
        id: existingId || `CUST-${Date.now()}`,
        title: titleVal,
        category: document.getElementById("custom-category").value,
        modeId: document.getElementById("custom-mode").value,
        temp: document.getElementById("custom-temp").value.trim() || "180 °C",
        duration: document.getElementById("custom-duration").value.trim() || "-",
        levels: [Number(document.getElementById("custom-level").value) || 2],
        waterMl: document.getElementById("custom-water").value.trim() || null,
        preheat: document.getElementById("custom-preheat").checked,
        accessory: document.getElementById("custom-accessory").value.trim() || "Grille ou plat",
        instructions: document.getElementById("custom-instructions").value.trim(),
        keywords: titleVal
      };

      if (existingId) {
        state.customPresets = state.customPresets.map((p) => (p.id === existingId ? entry : p));
      } else {
        state.customPresets = [entry, ...state.customPresets];
      }
      saveJSON(STORAGE.custom, state.customPresets);
      document.getElementById("custom-dialog").close();
      renderCookResults();
      showToast("Réglage maison enregistré");
    });
  }

  /* ---- Onglet 2 : Modes ---- */
  function renderModes() {
    const host = document.getElementById("modes-list");
    host.innerHTML = "";
    DATA.MODES.forEach((m) => {
      const card = el("article", "mode-card");
      const head = el("div", "mode-card-head");
      const iconBox = el("span", "mode-icon-lg");
      iconBox.setAttribute("aria-hidden", "true");
      iconBox.innerHTML = iconSVG(m.icon, { size: 30 });
      const titleBox = el("div");
      titleBox.appendChild(el("h2", "cook-card-title", `${m.order}. ${m.name}`));
      titleBox.appendChild(el("p", "cook-card-sub", m.recommendedLevel));
      head.appendChild(iconBox);
      head.appendChild(titleBox);
      card.appendChild(head);

      card.appendChild(el("p", "", m.summary));
      card.appendChild(el("p", "muted", `Idéal pour : ${m.bestFor}`));
      card.appendChild(el("p", "", `Astuce : ${m.tempTip}`));

      if (m.warnings && m.warnings.length) {
        const box = el("div", m.id === "steambake" ? "callout callout-steam" : "callout");
        const ul = el("ul", "bullet-list");
        m.warnings.forEach((w) => ul.appendChild(el("li", "", w)));
        box.appendChild(ul);
        card.appendChild(box);
      }

      host.appendChild(card);
    });
  }

  /* ---- Onglet 3 : Minuteurs & Menu ---- */
  function renderTimersAndConfigs() {
    const timersHost = document.getElementById("timers-list");
    timersHost.innerHTML = "";
    DATA.TIMERS.forEach((t) => {
      const card = el("article", "cook-card");
      const head = el("div", "cook-card-head");
      const wrap = el("div", "cook-card-title-wrap");
      const iconBox = el("span", "mode-badge-box");
      iconBox.setAttribute("aria-hidden", "true");
      iconBox.innerHTML = iconSVG(t.icon, { size: 22 });
      const txt = el("div");
      txt.appendChild(el("h2", "cook-card-title", t.title));
      txt.appendChild(el("span", `badge badge-${t.badgeTone === "warning" ? "warn" : t.badgeTone === "success" ? "success" : "steam"}`, t.badge));
      wrap.appendChild(iconBox);
      wrap.appendChild(txt);
      head.appendChild(wrap);
      card.appendChild(head);

      card.appendChild(el("p", "", t.summary));
      const ol = el("ol", "step-list");
      t.steps.forEach((s) => ol.appendChild(el("li", "", s)));
      card.appendChild(ol);
      timersHost.appendChild(card);
    });

    const quickHost = document.getElementById("quick-controls-list");
    quickHost.innerHTML = "";
    DATA.QUICK_CONTROLS.forEach((q) => {
      const card = el("article", "cook-card");
      const wrap = el("div", "cook-card-title-wrap");
      const iconBox = el("span", "mode-badge-box");
      iconBox.setAttribute("aria-hidden", "true");
      iconBox.innerHTML = iconSVG(q.icon, { size: 22 });
      const txt = el("div");
      txt.appendChild(el("h3", "cook-card-title", q.title));
      txt.appendChild(el("p", "cook-card-sub", q.how));
      wrap.appendChild(iconBox);
      wrap.appendChild(txt);
      card.appendChild(wrap);
      quickHost.appendChild(card);
    });

    const autoBody = document.getElementById("auto-shutoff-body");
    autoBody.innerHTML = "";
    DATA.AUTO_SHUTOFF.forEach((row) => {
      const tr = el("tr");
      tr.appendChild(el("td", "", row.tempRange));
      tr.appendChild(el("td", "mono", row.maxHours));
      autoBody.appendChild(tr);
    });

    const cfgBody = document.getElementById("configs-body");
    cfgBody.innerHTML = "";
    DATA.CONFIGURATIONS.forEach((c) => {
      const tr = el("tr");
      tr.appendChild(el("td", "mono", c.code));
      tr.appendChild(el("td", "", c.name));
      tr.appendChild(el("td", "muted", c.values));
      cfgBody.appendChild(tr);
    });
  }

  /* ---- Onglet 4 : Entretien, Pyrolyse & SOS ---- */
  function updatePyroStatus() {
    const statusBox = document.getElementById("pyro-status");
    const total = DATA.PYROLYSIS_CHECKLIST.length;
    const checked = DATA.PYROLYSIS_CHECKLIST.filter((c) => state.pyroChecks[c.id]).length;
    statusBox.innerHTML = "";

    if (checked === total) {
      statusBox.className = "callout callout-success";
      statusBox.appendChild(el("strong", "", "Prêt pour la pyrolyse (7/7 vérifications OK)"));
      statusBox.appendChild(el("span", "", "Manette gauche sur Menu (3 barres) -> Nettoyage -> OK -> Choisir C1, C2 ou C3 -> OK deux fois pour démarrer. La porte se verrouille automatiquement."));
    } else {
      statusBox.className = "callout callout-danger";
      statusBox.appendChild(el("strong", "", `Checklist incomplète (${checked}/${total})`));
      statusBox.appendChild(el("span", "", "Retirez impérativement grilles, rails latéraux et plats avant de lancer la pyrolyse (risque d'incendie et de fumée)."));
    }
  }

  function renderMaintenance() {
    const checkHost = document.getElementById("pyro-checklist");
    checkHost.innerHTML = "";
    DATA.PYROLYSIS_CHECKLIST.forEach((item) => {
      const label = el("label", "check-item");
      const cb = el("input");
      cb.type = "checkbox";
      cb.checked = Boolean(state.pyroChecks[item.id]);
      cb.addEventListener("change", () => {
        state.pyroChecks[item.id] = cb.checked;
        saveJSON(STORAGE.pyroChecks, state.pyroChecks);
        updatePyroStatus();
      });
      label.appendChild(cb);
      label.appendChild(el("span", "", item.label));
      checkHost.appendChild(label);
    });
    updatePyroStatus();

    const pyroHost = document.getElementById("pyro-programs");
    pyroHost.innerHTML = "";
    DATA.PYROLYSIS_PROGRAMS.forEach((p) => {
      const box = el("div", "pyro-box");
      box.appendChild(el("span", "led-code", p.code));
      box.appendChild(el("strong", "", p.name));
      box.appendChild(el("span", "mono muted", p.duration));
      pyroHost.appendChild(box);
    });

    const steamCountEl = document.getElementById("steam-count");
    const updateSteamLabel = () => {
      steamCountEl.textContent = state.steamCount >= 5
        ? `${state.steamCount} (détartrage conseillé !)`
        : String(state.steamCount);
    };
    updateSteamLabel();

    document.getElementById("steam-inc-btn").addEventListener("click", () => {
      state.steamCount += 1;
      saveRaw(STORAGE.steamCount, String(state.steamCount));
      updateSteamLabel();
      showToast("Cycle vapeur ajouté");
    });

    document.getElementById("steam-reset-btn").addEventListener("click", () => {
      state.steamCount = 0;
      saveRaw(STORAGE.steamCount, "0");
      updateSteamLabel();
      showToast("Compteur SteamBake remis à 0");
    });

    const errHost = document.getElementById("error-codes-list");
    errHost.innerHTML = "";
    DATA.ERROR_CODES.forEach((err) => {
      const box = el("div", "callout");
      box.appendChild(el("strong", "mono", `${err.code} - ${err.symptom}`));
      box.appendChild(el("span", "", err.fix));
      errHost.appendChild(box);
    });
  }

  /* ---- Partage / Synchronisation par lien (#sync=...) ---- */
  function encodeSyncPayload() {
    const payload = {
      v: 1,
      favs: state.favs,
      notes: state.notes,
      customPresets: state.customPresets
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeSyncPayload(token) {
    try {
      let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed !== "object" || parsed.v !== 1) return null;
      return {
        favs: Array.isArray(parsed.favs) ? parsed.favs.filter((x) => typeof x === "string") : [],
        notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
        customPresets: Array.isArray(parsed.customPresets) ? parsed.customPresets.filter((x) => x && typeof x.title === "string") : []
      };
    } catch (_) {
      return null;
    }
  }

  function initSync() {
    const dlg = document.getElementById("sync-dialog");
    const openBtn = document.getElementById("sync-open-btn");
    const copyBtn = document.getElementById("copy-sync-btn");
    const importBox = document.getElementById("sync-import-box");
    const importSummary = document.getElementById("sync-import-summary");

    openBtn.addEventListener("click", () => {
      importBox.hidden = !state.pendingSync;
      dlg.showModal();
    });

    copyBtn.addEventListener("click", async () => {
      const token = encodeSyncPayload();
      const url = `${location.origin}${location.pathname}#sync=${token}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Réglages Four Electrolux", url });
          return;
        } catch (_) {}
      }
      try {
        await navigator.clipboard.writeText(url);
        showToast("Lien de partage copié !");
      } catch (_) {
        showToast("Copie impossible dans ce contexte");
      }
    });

    if (location.hash.startsWith("#sync=")) {
      const parsed = decodeSyncPayload(location.hash.slice(6));
      if (parsed) {
        state.pendingSync = parsed;
        importSummary.textContent = `${parsed.favs.length} favori(s), ${Object.keys(parsed.notes).length} note(s), ${parsed.customPresets.length} réglage(s) maison.`;
        importBox.hidden = false;
        dlg.showModal();
      }
    }

    document.getElementById("confirm-import-btn").addEventListener("click", () => {
      if (!state.pendingSync) return;
      const mergedFavs = new Set([...state.favs, ...state.pendingSync.favs]);
      state.favs = Array.from(mergedFavs);
      Object.entries(state.pendingSync.notes).forEach(([k, v]) => {
        if (typeof v === "string" && v.trim()) state.notes[k] = v.trim();
      });
      const existingIds = new Set(state.customPresets.map((p) => p.id));
      state.pendingSync.customPresets.forEach((p) => {
        if (!existingIds.has(p.id)) {
          state.customPresets.push({
            id: String(p.id || `CUST-${Date.now()}`),
            title: String(p.title),
            category: String(p.category || "plat"),
            modeId: String(p.modeId || "true-fan"),
            temp: String(p.temp || "180 °C"),
            duration: String(p.duration || "-"),
            levels: Array.isArray(p.levels) ? p.levels.map(Number) : [2],
            waterMl: p.waterMl ? String(p.waterMl) : null,
            preheat: Boolean(p.preheat),
            accessory: String(p.accessory || "Grille ou plat"),
            instructions: String(p.instructions || ""),
            keywords: String(p.keywords || p.title)
          });
        }
      });
      saveJSON(STORAGE.favs, state.favs);
      saveJSON(STORAGE.notes, state.notes);
      saveJSON(STORAGE.custom, state.customPresets);
      state.pendingSync = null;
      history.replaceState(null, "", location.pathname + location.search);
      importBox.hidden = true;
      dlg.close();
      renderCookResults();
      showToast("Réglages importés et fusionnés !");
    });

    document.getElementById("cancel-import-btn").addEventListener("click", () => {
      state.pendingSync = null;
      history.replaceState(null, "", location.pathname + location.search);
      importBox.hidden = true;
      dlg.close();
    });
  }

  /* ---- Recherche & Initialisation ---- */
  function initSearch() {
    const input = document.getElementById("global-search");
    const clearBtn = document.getElementById("clear-search");

    input.addEventListener("input", () => {
      state.query = input.value;
      clearBtn.hidden = !state.query;
      renderCookResults();
    });

    clearBtn.addEventListener("click", () => {
      state.query = "";
      input.value = "";
      clearBtn.hidden = true;
      input.focus();
      renderCookResults();
    });
  }

  function hydrateStaticIcons() {
    setSVG(document.getElementById("brand-icon"), "oven", 24);
    setSVG(document.getElementById("sync-icon"), "share", 20);
    setSVG(document.getElementById("search-icon"), "search", 18);
    setSVG(document.getElementById("clear-icon"), "close", 16);
    setSVG(document.getElementById("plus-icon"), "plus", 18);
    document.querySelectorAll(".tab-icon[data-icon]").forEach((node) => {
      setSVG(node, node.dataset.icon, 20);
    });
    document.querySelectorAll(".close-icon").forEach((node) => {
      setSVG(node, "close", 20);
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateStaticIcons();
    initTheme();
    initWakeLock();
    initTabs();
    initDialogs();
    initSearch();
    initCustomForm();
    renderChips();
    renderCookResults();
    renderModes();
    renderTimersAndConfigs();
    renderMaintenance();
    initSync();
    registerSW();
  });
})(window);
