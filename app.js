(() => {
  "use strict";
  const levels = window.COFRADE_LEVELS || [];
  const $ = (id) => document.getElementById(id);
  const el = {
    score:$("score"), medals:$("medals"), reset:$("resetProgress"), levels:$("levels"),
    panel:$("gamePanel"), back:$("backToLevels"), levelLabel:$("levelLabel"),
    questionCount:$("questionCount"), progressBar:$("progressBar"), category:$("category"),
    questionText:$("questionText"), answers:$("answers"), feedback:$("feedback"),
    next:$("nextQuestion"), photoFrame:$("photoFrame"), questionImage:$("questionImage"),
    photoFallback:$("photoFallback"), photoCredit:$("photoCredit"), badgeAward:$("badgeAward"),
    landing:$("landing"), gameContent:$("gameContent"), start:$("startGame"),
    overallBar:$("overallProgressBar"), overallText:$("overallProgressText"),
    collectionItems:$("collectionItems"), collectionCount:$("collectionCount")
  };
  const STORAGE_KEY = "miradorCofradeProgressV4";
  const LEGACY_STORAGE_KEY = "miradorCofradeProgressV3";
  let progress = loadProgress();
  let activeLevel = null;
  let questionIndex = 0;
  let answered = false;
  let correctInLevel = 0;

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY) || "{}");
      return { score:Number(saved.score)||0, completed:Array.isArray(saved.completed)?saved.completed:[], unlocked:Math.max(1,Number(saved.unlocked)||1) };
    } catch (_) { return {score:0,completed:[],unlocked:1}; }
  }
  function saveProgress() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {} }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function updateStats() {
    el.score.textContent = progress.score;
    el.medals.textContent = progress.completed.length;
    el.overallBar.style.width = `${progress.completed.length / levels.length * 100}%`;
    el.overallText.textContent = `${progress.completed.length} de ${levels.length} niveles`;
    if (el.collectionCount) el.collectionCount.textContent = `${progress.completed.length} de ${levels.length} insignias conseguidas`;
    if (el.collectionItems) {
      el.collectionItems.innerHTML = "";
      levels.forEach(level => {
        const earned = progress.completed.includes(level.id);
        const item = document.createElement("div");
        item.className = `collection-medal ${earned ? "earned" : "locked"}`;
        item.innerHTML = `<img src="${escapeHTML(level.badge.image)}" alt="${earned ? "Insignia conseguida" : "Insignia pendiente"}: ${escapeHTML(level.badge.name)}"><span>${escapeHTML(level.badge.name)}</span>`;
        const img = item.querySelector("img");
        img.onerror = () => { img.remove(); const symbol = document.createElement("strong"); symbol.className = "badge-fallback"; symbol.textContent = earned ? "✦" : "·"; item.prepend(symbol); };
        el.collectionItems.appendChild(item);
      });
    }
  }
  function renderLevels() {
    el.levels.innerHTML = "";
    levels.forEach(level => {
      const unlocked = level.id <= progress.unlocked || progress.completed.includes(level.id);
      const completed = progress.completed.includes(level.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.disabled = !unlocked;
      card.innerHTML = `
        <span class="level-number">${String(level.id).padStart(2,"0")}</span>
        <span class="level-content">
          <strong>${escapeHTML(level.title)}</strong>
          <small>${escapeHTML(level.description)}</small>
          ${completed && level.badge ? `<img class="level-badge-mini" src="${escapeHTML(level.badge.image)}" alt="Insignia conseguida: ${escapeHTML(level.badge.name)}">` : ""}
        </span>
        <span class="level-status">${completed ? "✦" : unlocked ? "→" : "🔒"}</span>`;
      const badgeImg = card.querySelector(".level-badge-mini");
      if (badgeImg) badgeImg.onerror = () => { badgeImg.replaceWith(document.createTextNode("✦ Insignia conseguida")); };
      card.addEventListener("click", () => startLevel(level.id));
      el.levels.appendChild(card);
    });
    updateStats();
  }
  function startLevel(id) {
    activeLevel = levels.find(level => level.id === id);
    if (!activeLevel) return;
    questionIndex = 0; correctInLevel = 0; answered = false;
    el.panel.classList.remove("hidden");
    el.levels.classList.add("hidden");
    document.querySelector(".intro-row").classList.add("hidden");
    document.querySelector(".overall-progress").classList.add("hidden");
    renderQuestion();
    el.panel.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function showLogoFallback() {
    el.questionImage.classList.add("hidden");
    el.photoFallback.classList.remove("hidden");
    el.photoFrame.classList.remove("hidden");
    el.photoCredit.classList.add("hidden");
  }
  function renderQuestion() {
    const q = activeLevel.questions[questionIndex];
    answered = false;
    el.levelLabel.textContent = `Nivel ${activeLevel.id}: ${activeLevel.title}`;
    el.questionCount.textContent = `Pregunta ${questionIndex+1}/${activeLevel.questions.length}`;
    el.progressBar.style.width = `${questionIndex / activeLevel.questions.length * 100}%`;
    el.category.textContent = q.category || "SEMANA SANTA DE LA LAGUNA";
    el.questionText.textContent = q.question;
    el.answers.innerHTML = "";
    el.feedback.className = "feedback hidden";
    el.feedback.textContent = "";
    el.next.classList.add("hidden");
    el.next.textContent = questionIndex === activeLevel.questions.length-1 ? "Terminar nivel →" : "Continuar →";
    el.badgeAward.classList.add("hidden");
    el.badgeAward.innerHTML = "";
    el.photoFrame.classList.remove("hidden");
    el.questionImage.removeAttribute("src");
    el.questionImage.classList.add("hidden");
    el.photoFallback.classList.add("hidden");
    el.photoCredit.classList.add("hidden");
    el.photoCredit.textContent = "";

    if (q.image) {
      el.questionImage.alt = q.imageAlt || "Fotografía de la Semana Santa de San Cristóbal de La Laguna";
      el.questionImage.onload = () => { el.questionImage.classList.remove("hidden"); el.photoFallback.classList.add("hidden"); };
      el.questionImage.onerror = showLogoFallback;
      el.questionImage.src = q.image;
      if (q.credit && q.sourceUrl) {
        el.photoCredit.innerHTML = `${escapeHTML(q.credit)} · <a href="${escapeHTML(q.sourceUrl)}" target="_blank" rel="noopener">fuente</a> · <a href="${escapeHTML(q.licenseUrl || "https://creativecommons.org/licenses/by/3.0/")}" target="_blank" rel="noopener">licencia</a>`;
        el.photoCredit.classList.remove("hidden");
      } else if (q.credit) {
        el.photoCredit.textContent = q.credit;
        el.photoCredit.classList.remove("hidden");
      }
    } else {
      // Si la pregunta no lleva fotografía, el logotipo oficial ocupa su lugar.
      showLogoFallback();
    }

    q.answers.forEach((answer,index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-button";
      button.textContent = answer;
      button.addEventListener("click", () => chooseAnswer(index));
      el.answers.appendChild(button);
    });
  }
  function chooseAnswer(index) {
    if (answered) return;
    answered = true;
    const q = activeLevel.questions[questionIndex];
    const buttons = [...el.answers.querySelectorAll("button")];
    buttons.forEach((button,i) => {
      button.disabled = true;
      if (i === q.correct) button.classList.add("correct");
      if (i === index && index !== q.correct) button.classList.add("incorrect");
    });
    if (index === q.correct) {
      correctInLevel++;
      progress.score += 10;
      el.feedback.textContent = `¡Correcto! ${q.explanation || ""}`;
      el.feedback.className = "feedback correct-feedback";
    } else {
      el.feedback.textContent = `No es esa respuesta. ${q.explanation || ""}`;
      el.feedback.className = "feedback incorrect-feedback";
    }
    saveProgress(); updateStats();
    el.progressBar.style.width = `${(questionIndex+1) / activeLevel.questions.length * 100}%`;
    el.next.classList.remove("hidden");
  }
  function nextQuestion() {
    if (!answered) return;
    if (questionIndex < activeLevel.questions.length-1) { questionIndex++; renderQuestion(); }
    else finishLevel();
  }
  function buildBadge(level) {
    const badge = level.badge;
    el.badgeAward.innerHTML = `
      <p class="badge-kicker">✦ INSIGNIA COFRADE CONSEGUIDA ✦</p>
      <img src="${escapeHTML(badge.image)}" alt="${escapeHTML(badge.name)}">
      <h3>${escapeHTML(badge.name)}</h3>
      <p>${escapeHTML(badge.description || "Has superado este nivel.")}</p>
      <span class="badge-ribbon">NIVEL ${level.id} SUPERADO</span>`;
    const img = el.badgeAward.querySelector("img");
    img.onerror = () => {
      const fallback = document.createElement("div");
      fallback.className = "badge-fallback";
      fallback.textContent = "✦";
      img.replaceWith(fallback);
    };
    el.badgeAward.classList.remove("hidden");
    el.badgeAward.style.display = "block";
    el.badgeAward.setAttribute("aria-hidden", "false");
  }
  function finishLevel() {
    // La insignia se entrega al completar las diez preguntas, tal como indica el juego.
    const passed = true;
    if (!progress.completed.includes(activeLevel.id)) progress.completed.push(activeLevel.id);
    progress.unlocked = Math.max(progress.unlocked, Math.min(levels.length, activeLevel.id+1));
    saveProgress();
    el.questionText.textContent = passed ? "¡Nivel superado!" : "¡Sigue intentándolo!";
    el.category.textContent = "RESULTADO DEL NIVEL";
    el.answers.innerHTML = "";
    el.photoFrame.classList.add("hidden");
    el.feedback.textContent = `Has acertado ${correctInLevel} de 10 preguntas. ¡Has completado el nivel y conseguido su insignia! ${activeLevel.id < levels.length ? "El siguiente nivel está desbloqueado." : "Has completado todos los niveles."}`;
    el.feedback.className = `feedback ${passed ? "correct-feedback" : "incorrect-feedback"}`;
    el.next.classList.add("hidden");
    if (activeLevel.badge) buildBadge(activeLevel);
    updateStats();

    const action = document.createElement("button");
    action.type = "button";
    action.className = "primary-button";
    action.textContent = passed ? (activeLevel.id < levels.length ? "Ver siguiente nivel →" : "Volver a los niveles") : "Repetir este nivel ↻";
    action.addEventListener("click", () => passed ? backToLevels() : startLevel(activeLevel.id));
    el.answers.appendChild(action);
    updateStats();
    // Lleva el resultado y la insignia al centro de la pantalla en móviles.
    requestAnimationFrame(() => el.badgeAward.scrollIntoView({behavior:"smooth",block:"center"}));
  }
  function backToLevels() {
    activeLevel = null;
    el.panel.classList.add("hidden");
    el.badgeAward.classList.add("hidden");
    el.badgeAward.setAttribute("aria-hidden", "true");
    el.levels.classList.remove("hidden");
    document.querySelector(".intro-row").classList.remove("hidden");
    document.querySelector(".overall-progress").classList.remove("hidden");
    renderLevels();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function resetProgress() {
    if (!window.confirm("¿Seguro que quieres reiniciar todos tus puntos, insignias y niveles desbloqueados?")) return;
    progress = {score:0,completed:[],unlocked:1};
    saveProgress();
    if (activeLevel) backToLevels(); else renderLevels();
  }
  if (!el.levels || !el.panel || !el.answers || levels.length !== 5 || levels.some(level => level.questions.length !== 10 || !level.badge || !level.badge.image)) {
    console.error("El Mirador Cofrade: se necesitan cinco niveles, diez preguntas y una insignia por nivel.");
    return;
  }
  el.start.addEventListener("click", () => {
    el.landing.classList.add("hidden");
    el.gameContent.classList.remove("hidden");
    renderLevels();
    window.scrollTo({top:0,behavior:"smooth"});
  });
  el.next.addEventListener("click", nextQuestion);
  el.back.addEventListener("click", backToLevels);
  el.reset.addEventListener("click", resetProgress);
  updateStats();
})();
