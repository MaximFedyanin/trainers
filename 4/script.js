(function () {
  "use strict";

  const STORAGE_KEY = "enRuTranslationSimulator.v1";

  const CEFR = [
    {
      code: "A1",
      rank: "First Steps",
      threshold: 0.68,
      expectedSeconds: 34,
    },
    {
      code: "A2",
      rank: "Phrase Builder",
      threshold: 0.71,
      expectedSeconds: 42,
    },
    {
      code: "B1",
      rank: "Context Navigator",
      threshold: 0.74,
      expectedSeconds: 55,
    },
    {
      code: "B2",
      rank: "Nuance Builder",
      threshold: 0.78,
      expectedSeconds: 70,
    },
    {
      code: "C1",
      rank: "Style Analyst",
      threshold: 0.81,
      expectedSeconds: 95,
    },
    {
      code: "C2",
      rank: "Interpreter",
      threshold: 0.84,
      expectedSeconds: 125,
    },
  ];

  const dom = {
    greeting: document.getElementById("greeting"),
    directionLabel: document.getElementById("directionLabel"),
    rankLabel: document.getElementById("rankLabel"),
    correctAnswers: document.getElementById("correctAnswers"),
    correctLabel: document.getElementById("correctLabel"),
    homeView: document.getElementById("homeView"),
    simulatorView: document.getElementById("simulatorView"),
    startButton: document.getElementById("startButton"),
    reverseStartButton: document.getElementById("reverseStartButton"),
    archiveStartButton: document.getElementById("archiveStartButton"),
    taskLevel: document.getElementById("taskLevel"),
    taskKind: document.getElementById("taskKind"),
    taskClock: document.getElementById("taskClock"),
    taskText: document.getElementById("taskText"),
    answerForm: document.getElementById("answerForm"),
    answerInputs: document.getElementById("answerInputs"),
    answerLabel: document.getElementById("answerLabel"),
    answerInput: document.getElementById("answerInput"),
    submitButton: document.getElementById("submitButton"),
    answerButton: document.getElementById("answerButton"),
    theoryButton: document.getElementById("theoryButton"),
    saveTaskButton: document.getElementById("saveTaskButton"),
    switchModeButton: document.getElementById("switchModeButton"),
    variantButton: document.getElementById("variantButton"),
    nextButton: document.getElementById("nextButton"),
    resultPanel: document.getElementById("resultPanel"),
    theoryPanel: document.getElementById("theoryPanel"),
    theoryBody: document.getElementById("theoryBody"),
    closeTheoryButton: document.getElementById("closeTheoryButton"),
    nameDialog: document.getElementById("nameDialog"),
    nameForm: document.getElementById("nameForm"),
    nameInput: document.getElementById("nameInput"),
    archiveView: document.getElementById("archiveView"),
    savedUsage: document.getElementById("savedUsage"),
    savedTasksList: document.getElementById("savedTasksList"),
    archiveBackButton: document.getElementById("archiveBackButton"),
    archiveUpgradeButton: document.getElementById("archiveUpgradeButton"),
    billingView: document.getElementById("billingView"),
    billingBackButton: document.getElementById("billingBackButton"),
    buySmallPackageButton: document.getElementById("buySmallPackageButton"),
    buyLargePackageButton: document.getElementById("buyLargePackageButton"),
    checkoutNote: document.getElementById("checkoutNote"),
  };

  const defaultState = {
    userName: "",
    mode: "enRu",
    stats: {
      enRu: createDefaultStats(),
      ruEn: createDefaultStats(),
    },
    currentTask: null,
    taskStartedAt: 0,
    submitted: false,
    variantMode: false,
    answerHistory: [],
    savedTasks: [],
    savedTaskLimit: 30,
    pendingPackage: null,
    generatedTaskCount: 0,
    elapsedOnSubmit: 0,
  };

  const MODES = {
    enRu: {
      route: "simulator",
      directionLabel: "EN-RU translator",
      correctLabel: "EN-RU correct answers",
      answerLabel: "Russian translation",
      placeholder: "Ваш перевод на русский",
      taskLabel: "English task",
      answerLanguage: "ru",
    },
    ruEn: {
      route: "reverse",
      directionLabel: "RU-EN translator",
      correctLabel: "RU-EN correct answers",
      answerLabel: "English translation",
      placeholder: "Your English translation",
      taskLabel: "Russian task",
      answerLanguage: "en",
    },
  };

  let state = loadState();
  let clockTimer = 0;
  let activeAnswerInput = dom.answerInput;
  let dynamicAnswerAttempts = [];
  const MAX_TASK_ATTEMPTS = 10;

  const PEOPLE = [
    {
      en: "Anna",
      ru: ["Анна", "Анну", "Анне", "Анной"],
      lower: ["анна", "анну", "анне", "анной"],
      possessiveEn: "her",
      possessiveRu: ["ее", "свою"],
      gender: "f",
    },
    {
      en: "Tom",
      ru: ["Том", "Тома", "Тому", "Томом"],
      lower: ["том", "тома", "тому", "томом"],
      possessiveEn: "his",
      possessiveRu: ["его", "свою"],
      gender: "m",
    },
    {
      en: "Maria",
      ru: ["Мария", "Марию", "Марии", "Марией"],
      lower: ["мария", "марию", "марии", "марией"],
      possessiveEn: "her",
      possessiveRu: ["ее", "свою"],
      gender: "f",
    },
    {
      en: "Daniel",
      ru: ["Даниэл", "Даниэла", "Даниэлу", "Даниэлом"],
      lower: ["даниэл", "даниэла", "даниэлу", "даниэлом"],
      possessiveEn: "his",
      possessiveRu: ["его", "свою"],
      gender: "m",
    },
  ];

  const ROLES = [
    {
      en: "teacher",
      ru: ["учитель", "учительница", "преподаватель", "преподавательница"],
    },
    {
      en: "student",
      ru: ["студент", "студентка", "ученик", "ученица"],
    },
    {
      en: "doctor",
      ru: ["врач", "доктор"],
    },
    {
      en: "manager",
      ru: ["менеджер", "руководитель", "управляющий"],
    },
  ];

  const SIMPLE_ACTIONS = [
    {
      en: "opens the window",
      ru: ["открывает окно", "открыл окно", "открыла окно"],
      concepts: [
        c("opens", 1.2, ["открывает", "открыл", "открыла", "открыть"]),
        c("window", 1, ["окно", "окошко"]),
      ],
    },
    {
      en: "reads the letter",
      ru: ["читает письмо", "прочитал письмо", "прочитала письмо"],
      concepts: [
        c("reads", 1.2, ["читает", "прочитал", "прочитала", "читать"]),
        c("letter", 1, ["письмо"]),
      ],
    },
    {
      en: "carries a small bag",
      ru: ["несет маленькую сумку", "носит небольшую сумку"],
      concepts: [
        c("carries", 1.2, ["несет", "носит", "несла", "нести"]),
        c("small bag", 1, ["маленькая сумка", "небольшая сумка", "сумка"]),
      ],
    },
  ];

  const FAMILY = [
    {
      en: "brother",
      ru: ["брат", "брата", "брату"],
    },
    {
      en: "sister",
      ru: ["сестра", "сестру", "сестре"],
    },
    {
      en: "friend",
      ru: ["друг", "подруга", "друга", "подругу"],
    },
  ];

  const PLACES = [
    {
      en: "in London",
      ru: ["в Лондоне", "Лондон"],
      terms: ["лондон", "лондоне"],
    },
    {
      en: "in a small town",
      ru: ["в маленьком городе", "в небольшом городе"],
      terms: ["маленький город", "небольшой город", "город"],
    },
    {
      en: "near the river",
      ru: ["у реки", "рядом с рекой", "возле реки"],
      terms: ["река", "реки", "рекой", "у реки", "рядом с рекой"],
    },
  ];

  const PAST_ACTIONS = [
    {
      en: "bought fresh bread",
      ru: ["купил свежий хлеб", "купила свежий хлеб", "купил свежего хлеба"],
      concepts: [
        c("bought", 1.2, ["купил", "купила", "купили", "купить", "приобрел", "приобрела"]),
        c("fresh bread", 1, ["свежий хлеб", "свежего хлеба", "хлеб"]),
      ],
    },
    {
      en: "found a cheap ticket",
      ru: ["нашел дешевый билет", "нашла недорогой билет"],
      concepts: [
        c("found", 1.2, ["нашел", "нашла", "нашли", "найти"]),
        c("cheap ticket", 1, ["дешевый билет", "недорогой билет", "билет"]),
      ],
    },
    {
      en: "called an old friend",
      ru: ["позвонил старому другу", "позвонила старой подруге"],
      concepts: [
        c("called", 1.2, ["позвонил", "позвонила", "позвонили", "позвать", "позвонить"]),
        c("old friend", 1, ["старый друг", "старому другу", "старая подруга", "старой подруге", "друг", "подруга"]),
      ],
    },
  ];

  const COMPARATIVES = [
    {
      first: { en: "room", ru: ["комната", "комнату", "комнате"] },
      second: { en: "kitchen", ru: ["кухня", "кухню", "кухне"] },
      adjectiveEn: "larger",
      adjectiveRu: ["больше", "просторнее", "крупнее"],
    },
    {
      first: { en: "river", ru: ["река", "реку", "реке"] },
      second: { en: "lake", ru: ["озеро", "озера", "озеру"] },
      adjectiveEn: "colder",
      adjectiveRu: ["холоднее", "более холодная", "прохладнее"],
    },
    {
      first: { en: "train", ru: ["поезд", "поезда", "поезду"] },
      second: { en: "bus", ru: ["автобус", "автобуса", "автобусу"] },
      adjectiveEn: "faster",
      adjectiveRu: ["быстрее", "более быстрый"],
    },
  ];

  const TASK_TEMPLATES = [
    {
      min: 0,
      max: 1,
      build: buildPresentSimpleTask,
    },
    {
      min: 0,
      max: 5,
      build: buildProceduralTask,
    },
    {
      min: 0,
      max: 1,
      build: buildFamilyPlaceTask,
    },
    {
      min: 0,
      max: 2,
      build: buildEveryEveningTask,
    },
    {
      min: 1,
      max: 2,
      build: buildPastSimpleTask,
    },
    {
      min: 1,
      max: 2,
      build: buildGoingToTask,
    },
    {
      min: 1,
      max: 3,
      build: buildComparativeTask,
    },
    {
      min: 2,
      max: 3,
      build: buildPresentPerfectTask,
    },
    {
      min: 2,
      max: 3,
      build: buildAlthoughTask,
    },
    {
      min: 2,
      max: 4,
      build: buildFirstConditionalTask,
    },
    {
      min: 3,
      max: 4,
      build: buildPassiveTask,
    },
    {
      min: 3,
      max: 4,
      build: buildRelativeClauseTask,
    },
    {
      min: 3,
      max: 4,
      build: buildDespiteTask,
    },
    {
      min: 4,
      max: 5,
      build: buildInversionTask,
    },
    {
      min: 4,
      max: 5,
      build: buildCautiousClaimTask,
    },
    {
      min: 4,
      max: 5,
      build: buildFormalPolicyTask,
    },
    {
      min: 5,
      max: 5,
      build: buildNegotiationTextTask,
    },
    {
      min: 5,
      max: 5,
      build: buildArgumentTextTask,
    },
  ];

  const SLANG_MARKERS = [
    "типа",
    "короче",
    "чувак",
    "прикол",
    "офиг",
    "кринж",
    "лол",
  ];

  const ENGLISH_CONCEPT_TERMS = {
    opens: ["opens", "open", "is opening"],
    reads: ["reads", "read", "is reading"],
    carries: ["carries", "carry", "is carrying"],
    lives: ["lives", "live", "resides", "reside"],
    place: ["in London", "in a small town", "near the river", "London", "small town", "river"],
    "every evening": ["every evening", "in the evening", "each evening"],
    yesterday: ["yesterday"],
    bought: ["bought", "purchased", "buy"],
    found: ["found", "find"],
    called: ["called", "phoned", "rang"],
    "place or time": ["at the market", "near the station", "after lunch", "market", "station", "lunch"],
    "is going to": ["is going to", "are going to", "going to", "plans to", "plan to", "intends to"],
    visit: ["visit", "see", "call on"],
    Sunday: ["on Sunday", "Sunday"],
    comparative: ["larger than", "colder than", "faster than", "larger", "colder", "faster", "than"],
    already: ["already"],
    sent: ["sent", "send", "has sent", "have sent"],
    so: ["so", "therefore", "that is why"],
    "team can begin": ["the team can begin", "the team can start", "the team can get started"],
    although: ["although", "even though", "though"],
    "train was late": ["the train was late", "the train was delayed"],
    arrived: ["arrived", "got there", "came"],
    before: ["before", "prior to"],
    "meeting started": ["the meeting started", "the meeting began"],
    if: ["if"],
    "weather improves": ["the weather improves", "the weather gets better"],
    "will play": ["will play", "are going to play", "will be playing"],
    outside: ["outside", "outdoors"],
    "after lunch": ["after lunch"],
    "was rejected": ["was rejected", "was turned down", "was dismissed"],
    because: ["because", "since", "as"],
    ignored: ["ignored", "did not consider", "failed to consider"],
    needs: ["needs", "requirements", "interests"],
    "local residents": ["local residents", "local people", "residents"],
    "who reviewed": ["who reviewed", "who checked", "who read", "having reviewed"],
    "my article": ["my article", "the article"],
    suggested: ["suggested", "recommended", "proposed"],
    "clearer conclusion": ["clearer conclusion", "clearer ending", "more precise conclusion"],
    despite: ["despite", "in spite of", "although"],
    delay: ["delay", "delay in delivery"],
    expects: ["expects", "believes", "anticipates"],
    shipment: ["shipment", "delivery", "cargo"],
    "arrive by Friday": ["arrive by Friday", "arrive no later than Friday", "arrive before Friday"],
    "had considered": ["had considered", "had taken into account", "had reviewed"],
    earlier: ["earlier", "sooner", "in advance"],
    "might have been": ["might have been", "could have been"],
    "less controversial": ["less controversial", "less disputed", "less contentious"],
    acknowledged: ["acknowledged", "admitted", "recognised", "recognized"],
    evidence: ["evidence", "data", "proof"],
    limited: ["limited", "insufficient", "scarce"],
    yet: ["yet", "nevertheless", "however"],
    defended: ["defended", "supported", "argued for"],
    "conclusion cautiously": ["conclusion cautiously", "cautiously defended the conclusion", "carefully defended the conclusion"],
    "difficult to defend": ["difficult to defend", "hard to defend", "difficult to justify"],
    tendency: ["tendency", "inclination"],
    "reward speed": ["reward speed", "encourage speed", "prioritise speed", "prioritize speed"],
    "at the expense of accuracy": ["at the expense of accuracy", "by sacrificing accuracy", "over accuracy"],
    "no sooner": ["no sooner", "hardly", "scarcely", "as soon as"],
    "negotiations begun": ["negotiations began", "negotiations had begun", "talks began"],
    "both sides realised": ["both sides realised", "both sides realized", "both sides understood"],
    "would require more": ["would require more", "would need more", "would demand more"],
    "polite statements": ["polite statements", "courteous statements", "polite words"],
    "precise guarantees": ["precise guarantees", "specific guarantees", "clear guarantees"],
    "willingness to revise": ["willingness to revise", "readiness to revise", "willingness to reconsider"],
    "old assumptions": ["old assumptions", "previous assumptions", "old beliefs"],
    "not merely": ["not merely", "not simply", "not only"],
    "criticise reform": ["criticise the reform", "criticize the reform", "criticises the reform", "criticizes the reform"],
    "questions assumption": ["questions the assumption", "challenges the assumption", "calls into question the assumption"],
    "outweigh public trust": ["outweigh public trust", "be more important than public trust", "outweigh the public's trust"],
    "distinction easy to miss": ["distinction is easy to miss", "difference is easy to miss", "distinction is easy to overlook"],
    "changes whole argument": ["changes the whole argument", "changes the entire argument", "changes the logic of the argument"],
  };

  init();

  function init() {
    wireEvents();
    updateHeader();
    showRoute();
    if (!state.userName) {
      dom.nameDialog.hidden = false;
      setTimeout(() => dom.nameInput.focus(), 60);
    }
    setInterval(updateHeader, 60000);
  }

  function wireEvents() {
    dom.startButton.addEventListener("click", () => {
      window.location.hash = "#simulator";
    });

    dom.reverseStartButton.addEventListener("click", () => {
      window.location.hash = "#reverse";
    });

    dom.archiveStartButton.addEventListener("click", () => {
      window.location.hash = "#archive";
    });

    window.addEventListener("hashchange", showRoute);

    dom.nameForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = dom.nameInput.value.trim().replace(/\s+/g, " ");
      if (!name) {
        return;
      }
      state.userName = name.slice(0, 40);
      saveState();
      updateHeader();
      dom.nameDialog.hidden = true;
    });

    dom.answerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (state.submitted) {
        if (state.variantMode) {
          submitVariant();
          return;
        }
        nextTask();
        return;
      }
      submitAnswer();
    });

    dom.answerForm.addEventListener("keydown", (event) => {
      if (!event.target || !event.target.classList.contains("answer-attempt__field")) {
        return;
      }
      if (event.key !== "Enter" || event.shiftKey) {
        return;
      }
      event.preventDefault();
      if (state.submitted) {
        if (state.variantMode) {
          submitVariant();
        } else {
          nextTask();
        }
      } else {
        submitAnswer();
      }
    });

    dom.answerButton.addEventListener("click", revealAnswer);
    dom.theoryButton.addEventListener("click", toggleTheory);
    dom.saveTaskButton.addEventListener("click", saveCurrentTask);
    dom.switchModeButton.addEventListener("click", switchTranslationMode);
    dom.variantButton.addEventListener("click", startVariantSubmission);
    dom.closeTheoryButton.addEventListener("click", () => {
      dom.theoryPanel.hidden = true;
    });
    dom.nextButton.addEventListener("click", nextTask);
    dom.archiveBackButton.addEventListener("click", () => {
      window.location.hash = "";
    });
    dom.archiveUpgradeButton.addEventListener("click", () => {
      window.location.hash = "#storage-upgrade";
    });
    dom.billingBackButton.addEventListener("click", () => {
      window.location.hash = "#archive";
    });
    dom.buySmallPackageButton.addEventListener("click", () => {
      chooseSavedTaskPackage(100, 49);
    });
    dom.buyLargePackageButton.addEventListener("click", () => {
      chooseSavedTaskPackage(1000, 99);
    });
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || typeof saved !== "object") {
        return clone(defaultState);
      }
      const loaded = {
        ...clone(defaultState),
        ...saved,
        stats: migrateStats(saved.stats),
        answerHistory: Array.isArray(saved.answerHistory) ? saved.answerHistory.slice(-100) : [],
        savedTasks: Array.isArray(saved.savedTasks) ? saved.savedTasks : [],
        savedTaskLimit: Number.isFinite(saved.savedTaskLimit) ? Math.max(30, saved.savedTaskLimit) : 30,
        pendingPackage: saved.pendingPackage || null,
        generatedTaskCount: Number.isFinite(saved.generatedTaskCount) ? saved.generatedTaskCount : 0,
        currentTask: null,
        submitted: false,
        variantMode: false,
        taskStartedAt: 0,
        elapsedOnSubmit: 0,
      };
      loaded.mode = MODES[loaded.mode] ? loaded.mode : "enRu";
      return loaded;
    } catch (error) {
      return clone(defaultState);
    }
  }

  function createDefaultStats() {
    return {
      correctAnswers: 0,
      attempts: 0,
      spiedAnswers: 0,
      streak: 0,
      bestStreak: 0,
      ability: 0.2,
      struggles: 0,
      lastTargetLevel: 0,
    };
  }

  function migrateStats(savedStats) {
    const empty = {
      enRu: createDefaultStats(),
      ruEn: createDefaultStats(),
    };
    if (!savedStats || typeof savedStats !== "object") {
      return empty;
    }
    if (typeof savedStats.correctAnswers === "number") {
      return {
        enRu: {
          ...createDefaultStats(),
          ...savedStats,
        },
        ruEn: createDefaultStats(),
      };
    }
    return {
      enRu: {
        ...createDefaultStats(),
        ...(savedStats.enRu || {}),
      },
      ruEn: {
        ...createDefaultStats(),
        ...(savedStats.ruEn || {}),
      },
    };
  }

  function clone(value) {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value));
  }

  function saveState() {
    const snapshot = {
      userName: state.userName,
      mode: state.mode,
      stats: state.stats,
      answerHistory: state.answerHistory.slice(-100),
      savedTasks: state.savedTasks,
      savedTaskLimit: state.savedTaskLimit,
      pendingPackage: state.pendingPackage,
      generatedTaskCount: state.generatedTaskCount,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }

  function showRoute() {
    const route = window.location.hash.replace("#", "");
    const mode = route === MODES.ruEn.route ? "ruEn" : route === MODES.enRu.route ? "enRu" : "";
    const isSimulator = Boolean(mode);
    const isArchive = route === "archive";
    const isBilling = route === "storage-upgrade";
    const modeChanged = isSimulator && state.mode !== mode;
    if (isSimulator) {
      state.mode = mode;
    }
    dom.homeView.classList.toggle("is-active", !isSimulator && !isArchive && !isBilling);
    dom.simulatorView.classList.toggle("is-active", isSimulator);
    dom.archiveView.classList.toggle("is-active", isArchive);
    dom.billingView.classList.toggle("is-active", isBilling);
    updateHeader();
    if (isArchive) {
      renderArchive();
    }
    if (isBilling) {
      renderBilling();
    }
    if (isSimulator && (modeChanged || !state.currentTask || state.currentTask.mode !== state.mode)) {
      nextTask();
    }
  }

  function updateHeader() {
    const name = state.userName || "learner";
    const greeting = getBritishGreeting(new Date());
    const config = getModeConfig();
    const stats = getModeStats();
    const rank = getCurrentRank(state.mode);
    dom.greeting.textContent = `${greeting}, ${name}`;
    dom.directionLabel.textContent = config.directionLabel;
    dom.rankLabel.textContent = `${rank.code} ${rank.rank}`;
    dom.correctAnswers.textContent = String(stats.correctAnswers);
    dom.correctLabel.textContent = config.correctLabel;
    updateSwitchModeButton();
  }

  function getBritishGreeting(date) {
    const hour = date.getHours();
    if (hour < 12) {
      return "Good morning";
    }
    if (hour < 18) {
      return "Good afternoon";
    }
    return "Good evening";
  }

  function getCurrentRank(mode = state.mode) {
    const stats = getModeStats(mode);
    const abilityRank = Math.floor(clamp(stats.ability, 0, 5.99));
    const answerRank = Math.floor(Math.sqrt(stats.correctAnswers) / 2);
    return CEFR[clamp(Math.max(abilityRank, answerRank), 0, CEFR.length - 1)];
  }

  function getModeConfig(mode = state.mode) {
    return MODES[mode] || MODES.enRu;
  }

  function getModeStats(mode = state.mode) {
    if (!state.stats[mode]) {
      state.stats[mode] = createDefaultStats();
    }
    return state.stats[mode];
  }

  function nextTask() {
    const config = getModeConfig();
    state.currentTask = generateTask();
    state.currentTask.answerResults = [];
    state.taskStartedAt = Date.now();
    state.submitted = false;
    state.variantMode = false;
    state.elapsedOnSubmit = 0;
    resetAnswerInputs(config);
    dom.answerLabel.textContent = config.answerLabel;
    dom.answerButton.disabled = false;
    dom.submitButton.disabled = false;
    dom.submitButton.textContent = "submit";
    dom.variantButton.classList.remove("is-visible");
    dom.variantButton.disabled = false;
    dom.variantButton.textContent = "submit one more variant";
    dom.nextButton.classList.remove("is-visible");
    dom.resultPanel.hidden = true;
    dom.resultPanel.innerHTML = "";
    dom.resultPanel.className = "result-panel";
    dom.theoryPanel.hidden = true;
    renderTask(state.currentTask);
    updateSaveButton();
    updateSwitchModeButton();
    restartClock();
    setTimeout(() => getActiveAnswerInput().focus(), 40);
  }

  function generateTask() {
    const targetLevel = pickTargetLevel();
    const stats = getModeStats();
    const pool = TASK_TEMPLATES.filter((template) => {
      if (targetLevel >= 5 && stats.correctAnswers >= 12) {
        return template.min <= targetLevel && template.max >= targetLevel;
      }
      return template.min <= targetLevel && template.max >= Math.max(0, targetLevel - 1);
    });
    const template = pick(pool.length ? pool : TASK_TEMPLATES.slice(0, 3));
    state.generatedTaskCount += 1;
    const baseTask = template.build(targetLevel, state.generatedTaskCount);
    const task = prepareTaskForMode(baseTask, state.mode);
    task.id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const estimated = estimateDifficulty(baseTask);
    task.cefr = estimated.cefr;
    task.levelIndex = estimated.levelIndex;
    task.difficultyScore = estimated.score;
    task.wordCount = estimated.wordCount;
    return task;
  }

  function pickTargetLevel() {
    const stats = getModeStats();
    let target = Math.round(stats.ability);
    if (stats.streak >= 3) {
      target += 1;
    }
    if (stats.correctAnswers >= 18 && stats.streak >= 4) {
      target += 1;
    }
    const drift = Math.random() < 0.22 ? 1 : 0;
    const review = Math.random() < 0.18 ? -1 : 0;
    if (stats.struggles >= 2) {
      target -= 1;
    }
    if (stats.struggles >= 3) {
      target -= 1;
    }
    if (stats.struggles >= 4) {
      target = Math.min(target, Math.max(0, stats.lastTargetLevel - 2));
    }
    const picked = clamp(target + drift + review, 0, CEFR.length - 1);
    stats.lastTargetLevel = picked;
    return picked;
  }

  function prepareTaskForMode(baseTask, mode) {
    if (mode === "ruEn") {
      return makeReverseTask(baseTask);
    }
    return {
      ...baseTask,
      mode: "enRu",
      answerLanguage: "ru",
      prompt: baseTask.english,
    };
  }

  function makeReverseTask(baseTask) {
    const prompt = pick(baseTask.references);
    return {
      ...baseTask,
      mode: "ruEn",
      answerLanguage: "en",
      prompt,
      references: buildEnglishAnswerVariants(baseTask.english),
      englishConcepts: buildEnglishConcepts(baseTask),
      kind: `reverse ${baseTask.kind}`,
      translationCue:
        "Build a natural English sentence with the same meaning. Keep the tense, logical connector and style of the original English model.",
    };
  }

  function buildEnglishAnswerVariants(english) {
    const replacements = [
      ["Although", "Even though"],
      ["because", "since"],
      [" so ", " therefore "],
      ["is going to visit", "plans to visit"],
      ["lives", "resides"],
      ["was rejected", "was turned down"],
      ["suggested", "recommended"],
      ["Despite", "In spite of"],
      ["expects", "believes"],
      ["arrive by Friday", "arrive no later than Friday"],
      ["acknowledged", "admitted"],
      ["yet", "nevertheless"],
      ["criticise", "criticize"],
      ["public trust", "the public's trust"],
    ];
    const variants = [english];
    replacements.forEach(([from, to]) => {
      if (english.includes(from)) {
        variants.push(english.replace(from, to));
      }
    });
    return Array.from(new Set(variants)).slice(0, 4);
  }

  function buildEnglishConcepts(task) {
    return task.concepts.map((concept) =>
      ec(concept.label, concept.weight, getEnglishTermsForConcept(concept.label), concept.required),
    );
  }

  function estimateDifficulty(task) {
    const wordCount = (task.english.match(/[A-Za-z']+/g) || []).length;
    const complexMarkers = [
      "although",
      "despite",
      "which",
      "who",
      "because",
      "if",
      "had the",
      "no sooner",
      "yet",
      "at the expense of",
    ].filter((marker) => task.english.toLowerCase().includes(marker)).length;
    const sentenceCount = Math.max(1, (task.english.match(/[.!?]/g) || []).length);
    const base =
      task.vocabLevel * 12 +
      task.grammarLevel * 15 +
      wordCount * 1.4 +
      complexMarkers * 7 +
      Math.max(0, sentenceCount - 1) * 13;
    const levelIndex = clamp(
      base < 28 ? 0 : base < 45 ? 1 : base < 64 ? 2 : base < 84 ? 3 : base < 108 ? 4 : 5,
      task.baseLevel,
      5,
    );
    return {
      score: Math.round(base),
      cefr: CEFR[levelIndex].code,
      levelIndex,
      wordCount,
    };
  }

  function renderTask(task) {
    dom.taskLevel.textContent = `${task.cefr} · ${Math.round(task.difficultyScore)}`;
    dom.taskKind.textContent = task.kind;
    dom.taskText.textContent = task.prompt;
    renderClock();
  }

  function restartClock() {
    window.clearInterval(clockTimer);
    renderClock();
    clockTimer = window.setInterval(renderClock, 1000);
  }

  function renderClock() {
    const elapsed = state.submitted
      ? state.elapsedOnSubmit
      : Math.max(0, Date.now() - state.taskStartedAt);
    dom.taskClock.textContent = formatElapsed(elapsed);
  }

  function submitAnswer() {
    const input = getActiveAnswerInput();
    const answer = input.value.trim();
    if (!answer || !state.currentTask) {
      input.focus();
      return;
    }
    state.elapsedOnSubmit = Math.max(0, Date.now() - state.taskStartedAt);
    state.submitted = true;
    window.clearInterval(clockTimer);
    const result = evaluateAnswer(answer, state.currentTask);
    addAnswerResult(answer, result, "primary");
    applyAnswerResult(result);
    renderResult(result, answer, "submitted");
    updateHeader();
    saveState();
    lockAttempt();
  }

  function submitVariant() {
    const input = getActiveAnswerInput();
    const answer = input.value.trim();
    if (!answer || !state.currentTask) {
      input.focus();
      return;
    }
    const result = evaluateAnswer(answer, state.currentTask);
    addAnswerResult(answer, result, "extra");
    state.variantMode = false;
    input.disabled = true;
    dom.submitButton.disabled = true;
    dom.submitButton.textContent = "submit";
    updateVariantButtonState();
    renderResult(result, answer, "variant");
    saveState();
  }

  function startVariantSubmission() {
    if (!state.currentTask || !state.submitted) {
      return;
    }
    if (getAttemptCount() >= MAX_TASK_ATTEMPTS) {
      updateVariantButtonState();
      return;
    }
    state.variantMode = true;
    activeAnswerInput = createAnswerAttemptInput(getAttemptCount() + 1);
    dom.submitButton.disabled = false;
    dom.submitButton.textContent = "submit variant";
    dom.variantButton.classList.remove("is-visible");
    setTimeout(() => getActiveAnswerInput().focus(), 40);
  }

  function getActiveAnswerInput() {
    return activeAnswerInput || dom.answerInput;
  }

  function resetAnswerInputs(config) {
    dynamicAnswerAttempts.forEach((node) => {
      if (node && typeof node.remove === "function") {
        node.remove();
      } else if (node && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    });
    dynamicAnswerAttempts = [];
    activeAnswerInput = dom.answerInput;
    dom.answerInput.disabled = false;
    dom.answerInput.value = "";
    dom.answerInput.placeholder = config.placeholder;
    if (!dom.answerInput.dataset) {
      dom.answerInput.dataset = {};
    }
    dom.answerInput.dataset.attemptNumber = "1";
    setAttemptCaption(dom.answerInput, 1);
  }

  function createAnswerAttemptInput(attemptNumber) {
    const wrapper = document.createElement("div");
    wrapper.className = "answer-attempt";

    const caption = document.createElement("div");
    caption.className = "answer-attempt__caption";
    caption.textContent = `Variant ${attemptNumber}`;

    const textarea = document.createElement("textarea");
    textarea.className = "answer-attempt__field";
    textarea.rows = 5;
    textarea.autocomplete = "off";
    textarea.spellcheck = true;
    textarea.placeholder = getModeConfig().placeholder;
    if (!textarea.dataset) {
      textarea.dataset = {};
    }
    textarea.dataset.attemptNumber = String(attemptNumber);

    wrapper.appendChild(caption);
    wrapper.appendChild(textarea);
    dom.answerInputs.appendChild(wrapper);
    dynamicAnswerAttempts.push(wrapper);
    return textarea;
  }

  function setAttemptCaption(input, attemptNumber) {
    const wrapper = input.parentElement;
    if (!wrapper) {
      return;
    }
    let caption = wrapper.querySelector(".answer-attempt__caption");
    if (!caption) {
      caption = document.createElement("div");
      caption.className = "answer-attempt__caption";
      wrapper.insertBefore(caption, input);
    }
    caption.textContent = `Variant ${attemptNumber}`;
  }

  function getAttemptCount() {
    return state.currentTask && state.currentTask.answerResults
      ? state.currentTask.answerResults.length
      : 0;
  }

  function addAnswerResult(answer, result, type) {
    const task = state.currentTask;
    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      taskId: task.id,
      mode: task.mode,
      type,
      variantNumber: (task.answerResults || []).length + 1,
      prompt: task.prompt,
      expected: task.references[0],
      answer,
      accepted: result.accepted,
      score: Number(result.score.toFixed(4)),
      threshold: result.threshold,
      missing: result.missing,
      matched: result.matched,
      cefr: task.cefr,
      levelIndex: task.levelIndex,
      createdAt: new Date().toISOString(),
      elapsedMs: type === "primary" ? state.elapsedOnSubmit : null,
    };
    if (!task.answerResults) {
      task.answerResults = [];
    }
    task.answerResults.push(record);
    state.answerHistory.push(record);
    state.answerHistory = state.answerHistory.slice(-100);
  }

  function revealAnswer() {
    if (!state.currentTask || state.submitted) {
      return;
    }
    state.elapsedOnSubmit = Math.max(0, Date.now() - state.taskStartedAt);
    state.submitted = true;
    window.clearInterval(clockTimer);
    const stats = getModeStats();
    stats.attempts += 1;
    stats.spiedAnswers += 1;
    stats.streak = 0;
    stats.struggles += 1;
    stats.ability = clamp(stats.ability - 0.08, 0, 5);
    const result = {
      accepted: false,
      spied: true,
      score: 0,
      threshold: CEFR[state.currentTask.levelIndex].threshold,
      missing: [],
      matched: [],
      note: "the answer was spied on",
    };
    renderResult(result, "", "spied");
    updateHeader();
    saveState();
    lockAttempt();
  }

  function lockAttempt() {
    getActiveAnswerInput().disabled = true;
    dom.answerButton.disabled = true;
    dom.submitButton.disabled = true;
    dom.submitButton.textContent = "submit";
    updateVariantButtonState();
    dom.nextButton.classList.add("is-visible");
    renderClock();
  }

  function updateVariantButtonState() {
    const attemptsLeft = MAX_TASK_ATTEMPTS - getAttemptCount();
    if (!state.currentTask || !state.submitted || state.variantMode || attemptsLeft <= 0) {
      dom.variantButton.classList.remove("is-visible");
      dom.variantButton.disabled = attemptsLeft <= 0;
      dom.variantButton.textContent =
        attemptsLeft <= 0 ? "variant limit reached" : "submit one more variant";
      return;
    }
    dom.variantButton.disabled = false;
    dom.variantButton.textContent = `submit one more variant (${attemptsLeft} left)`;
    dom.variantButton.classList.add("is-visible");
  }

  function applyAnswerResult(result) {
    const stats = getModeStats();
    stats.attempts += 1;
    if (result.accepted) {
      stats.correctAnswers += 1;
      stats.streak += 1;
      stats.struggles = Math.max(0, stats.struggles - 1);
      stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      const expected = CEFR[state.currentTask.levelIndex].expectedSeconds * 1000;
      const speedBonus = state.elapsedOnSubmit <= expected ? 0.1 : 0;
      const streakBonus = Math.min(0.16, stats.streak * 0.025);
      stats.ability = clamp(
        stats.ability + 0.22 + speedBonus + streakBonus,
        0,
        5,
      );
    } else {
      stats.streak = 0;
      stats.struggles += 1;
      stats.ability = clamp(stats.ability - 0.18, 0, 5);
    }
  }

  function renderResult(result, answer, mode) {
    const task = state.currentTask;
    const panelClass = result.spied
      ? "result-panel result-panel--spied"
      : result.accepted
        ? "result-panel result-panel--correct"
        : "result-panel result-panel--wrong";
    dom.resultPanel.className = panelClass;
    dom.resultPanel.hidden = false;
    dom.resultPanel.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = result.spied
      ? "the answer was spied on"
      : result.accepted
        ? "Accepted"
        : "Not accepted";
    dom.resultPanel.appendChild(title);

    const summary = document.createElement("p");
    if (result.spied) {
      summary.innerHTML = `Time: <strong>${formatElapsed(state.elapsedOnSubmit)}</strong>. Attempt status: <strong>spied</strong>.`;
    } else {
      summary.innerHTML = `Semantic score: <strong>${Math.round(result.score * 100)}%</strong> / ${Math.round(
        result.threshold * 100,
      )}%. Time: <strong>${formatElapsed(state.elapsedOnSubmit)}</strong>.`;
    }
    dom.resultPanel.appendChild(summary);

    if (mode !== "spied" && !result.accepted && result.missing.length) {
      const missing = document.createElement("p");
      missing.innerHTML = `Needs clearer meaning for: <strong>${result.missing.join(", ")}</strong>.`;
      dom.resultPanel.appendChild(missing);
    }

    if (answer && result.matched.length) {
      const matched = document.createElement("p");
      matched.textContent = `Matched: ${result.matched.slice(0, 7).join(", ")}.`;
      dom.resultPanel.appendChild(matched);
    }

    const variantsLabel = document.createElement("p");
    variantsLabel.innerHTML =
      task.answerLanguage === "en"
        ? "<strong>English answer variants:</strong>"
        : "<strong>Translation variants:</strong>";
    dom.resultPanel.appendChild(variantsLabel);

    const list = document.createElement("ul");
    task.references.forEach((reference) => {
      const item = document.createElement("li");
      item.textContent = reference;
      list.appendChild(item);
    });
    dom.resultPanel.appendChild(list);
    renderVariantStack(task);
  }

  function renderVariantStack(task) {
    if (!task.answerResults || !task.answerResults.length) {
      return;
    }
    const stack = document.createElement("div");
    stack.className = "variant-stack";
    task.answerResults.forEach((record) => {
      const card = document.createElement("div");
      card.className = "variant-card";
      const title = document.createElement("h3");
      title.textContent = `Variant ${record.variantNumber}: ${
        record.accepted ? "accepted" : "not accepted"
      } (${Math.round(record.score * 100)}%)`;
      const answerText = document.createElement("p");
      answerText.innerHTML = `<strong>Answer:</strong> ${escapeHtml(record.answer)}`;
      const matchedText = document.createElement("p");
      matchedText.textContent = record.matched.length
        ? `Matched: ${record.matched.slice(0, 8).join(", ")}.`
        : "Matched: none yet.";
      card.appendChild(title);
      card.appendChild(answerText);
      card.appendChild(matchedText);
      stack.appendChild(card);
    });
    dom.resultPanel.appendChild(stack);
  }

  function toggleTheory() {
    if (!state.currentTask) {
      return;
    }
    if (dom.theoryPanel.hidden) {
      renderTheory(state.currentTask);
      dom.theoryPanel.hidden = false;
    } else {
      dom.theoryPanel.hidden = true;
    }
  }

  function renderTheory(task) {
    dom.theoryBody.innerHTML = "";
    const heading = document.createElement("h3");
    heading.textContent = `${task.cefr}: ${task.grammar.map((item) => item.title).join(" + ")}`;
    dom.theoryBody.appendChild(heading);

    const intro = document.createElement("p");
    intro.textContent = `${getModeConfig(task.mode).taskLabel}: ${task.prompt}`;
    dom.theoryBody.appendChild(intro);

    const list = document.createElement("ul");
    task.grammar.forEach((rule) => {
      const item = document.createElement("li");
      item.textContent = rule.explanation;
      list.appendChild(item);
    });
    dom.theoryBody.appendChild(list);

    const cue = document.createElement("p");
    cue.textContent = task.translationCue;
    dom.theoryBody.appendChild(cue);
  }

  function saveCurrentTask() {
    const task = state.currentTask;
    if (!task) {
      return;
    }
    if (state.savedTasks.some((saved) => saved.taskId === task.id)) {
      updateSaveButton();
      return;
    }
    if (state.savedTasks.length >= state.savedTaskLimit) {
      state.pendingPackage = null;
      saveState();
      window.location.hash = "#storage-upgrade";
      return;
    }
    state.savedTasks.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      taskId: task.id,
      mode: task.mode,
      prompt: task.prompt,
      english: task.english,
      references: task.references,
      cefr: task.cefr,
      kind: task.kind,
      createdAt: new Date().toISOString(),
    });
    saveState();
    updateSaveButton();
  }

  function updateSaveButton() {
    if (!state.currentTask) {
      dom.saveTaskButton.textContent = "save the task ⭐";
      dom.saveTaskButton.disabled = false;
      return;
    }
    const saved = state.savedTasks.some((item) => item.taskId === state.currentTask.id);
    dom.saveTaskButton.textContent = saved ? "task saved ⭐" : "save the task ⭐";
    dom.saveTaskButton.disabled = saved;
  }

  function switchTranslationMode() {
    const nextMode = state.mode === "enRu" ? "ruEn" : "enRu";
    window.location.hash = `#${getModeConfig(nextMode).route}`;
  }

  function updateSwitchModeButton() {
    if (!dom.switchModeButton) {
      return;
    }
    dom.switchModeButton.textContent = state.mode === "enRu" ? "switch to RU-EN" : "switch to EN-RU";
  }

  function renderArchive() {
    dom.savedUsage.textContent = `${state.savedTasks.length} / ${state.savedTaskLimit} saved slots used`;
    dom.savedTasksList.innerHTML = "";
    if (!state.savedTasks.length) {
      const empty = document.createElement("p");
      empty.textContent = "No saved tasks yet.";
      dom.savedTasksList.appendChild(empty);
      return;
    }
    state.savedTasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "saved-card";
      const heading = document.createElement("h2");
      heading.textContent = `${task.mode === "ruEn" ? "RU-EN" : "EN-RU"} · ${task.cefr} · ${task.kind}`;
      const prompt = document.createElement("p");
      prompt.innerHTML = `<strong>Task:</strong> ${escapeHtml(task.prompt)}`;
      const answer = document.createElement("p");
      answer.innerHTML = `<strong>Answer:</strong> ${escapeHtml(task.references[0])}`;
      const remove = document.createElement("button");
      remove.className = "action-button";
      remove.type = "button";
      remove.textContent = "remove";
      remove.addEventListener("click", () => {
        state.savedTasks = state.savedTasks.filter((item) => item.id !== task.id);
        saveState();
        renderArchive();
        updateSaveButton();
      });
      card.appendChild(heading);
      card.appendChild(prompt);
      card.appendChild(answer);
      card.appendChild(remove);
      dom.savedTasksList.appendChild(card);
    });
  }

  function renderBilling() {
    const remaining = Math.max(0, state.savedTaskLimit - state.savedTasks.length);
    dom.checkoutNote.hidden = false;
    if (state.pendingPackage) {
      dom.checkoutNote.innerHTML = `Selected package: <strong>+${state.pendingPackage.slots} additions for ${state.pendingPackage.price} ₽</strong>. The next production step is redirecting this selection to a bank card payment provider and increasing the limit only after a successful payment webhook.`;
      return;
    }
    dom.checkoutNote.textContent = `Current archive limit: ${state.savedTaskLimit}. Free slots remaining: ${remaining}.`;
  }

  function chooseSavedTaskPackage(slots, price) {
    state.pendingPackage = {
      slots,
      price,
      selectedAt: new Date().toISOString(),
    };
    saveState();
    renderBilling();
  }

  function evaluateAnswer(answer, task) {
    if (task.answerLanguage === "en") {
      return evaluateEnglishAnswer(answer, task);
    }
    const doc = prepareRussianText(answer);
    const matches = task.concepts.map((concept) => {
      const score = matchConcept(concept, doc);
      return {
        ...concept,
        score,
      };
    });
    const totalWeight = matches.reduce((sum, item) => sum + item.weight, 0);
    const matchedWeight = matches.reduce((sum, item) => sum + item.weight * item.score, 0);
    const coverage = totalWeight ? matchedWeight / totalWeight : 0;
    const targetNorm = Math.sqrt(matches.reduce((sum, item) => sum + item.weight * item.weight, 0));
    const answerNorm = Math.sqrt(
      matches.reduce((sum, item) => sum + item.weight * item.weight * item.score * item.score, 0),
    );
    const dot = matches.reduce((sum, item) => sum + item.weight * item.weight * item.score, 0);
    const cosine = targetNorm && answerNorm ? dot / (targetNorm * answerNorm) : 0;
    const referenceScore = bestReferenceSimilarity(answer, task.references);
    const missing = matches
      .filter((item) => item.required !== false && item.score < 0.6)
      .map((item) => item.label);
    const matched = matches.filter((item) => item.score >= 0.6).map((item) => item.label);

    let score = coverage * 0.62 + cosine * 0.24 + referenceScore * 0.14;
    if (task.negation === false && hasStrongNegation(doc)) {
      score -= 0.07;
    }
    if (task.negation === true && !hasStrongNegation(doc)) {
      score -= 0.12;
    }
    if (task.style === "formal" && hasSlang(doc)) {
      score -= 0.08;
    }
    score = clamp(score, 0, 1);

    const threshold = CEFR[task.levelIndex].threshold;
    const missingAllowance = task.levelIndex < 2 ? 0 : 1;
    const accepted = score >= threshold && missing.length <= missingAllowance;
    return {
      accepted,
      score,
      threshold,
      missing,
      matched,
      coverage,
      cosine,
      referenceScore,
    };
  }

  function evaluateEnglishAnswer(answer, task) {
    const doc = prepareEnglishText(answer);
    const concepts = task.englishConcepts || buildEnglishConcepts(task);
    const matches = concepts.map((concept) => {
      const score = matchEnglishConcept(concept, doc);
      return {
        ...concept,
        score,
      };
    });
    const totalWeight = matches.reduce((sum, item) => sum + item.weight, 0);
    const matchedWeight = matches.reduce((sum, item) => sum + item.weight * item.score, 0);
    const coverage = totalWeight ? matchedWeight / totalWeight : 0;
    const targetNorm = Math.sqrt(matches.reduce((sum, item) => sum + item.weight * item.weight, 0));
    const answerNorm = Math.sqrt(
      matches.reduce((sum, item) => sum + item.weight * item.weight * item.score * item.score, 0),
    );
    const dot = matches.reduce((sum, item) => sum + item.weight * item.weight * item.score, 0);
    const cosine = targetNorm && answerNorm ? dot / (targetNorm * answerNorm) : 0;
    const referenceScore = bestEnglishReferenceSimilarity(answer, task.references);
    const orderScore = bestEnglishOrderScore(answer, task.references);
    const missing = matches
      .filter((item) => item.required !== false && item.score < 0.6)
      .map((item) => item.label);
    const matched = matches.filter((item) => item.score >= 0.6).map((item) => item.label);

    let score = coverage * 0.56 + cosine * 0.2 + referenceScore * 0.16 + orderScore * 0.08;
    if (!hasLatinLetters(answer) || hasCyrillicLetters(answer)) {
      score = Math.min(score, 0.32);
    }
    if (task.negation === true && !hasEnglishNegation(doc)) {
      score -= 0.12;
    }
    if (task.style === "formal" && hasCasualEnglish(doc)) {
      score -= 0.08;
    }
    if (doc.contentStems.length < Math.max(2, Math.floor(task.wordCount * 0.35))) {
      score -= 0.12;
    }
    if (orderScore < 0.5 && task.levelIndex >= 2) {
      score -= 0.08;
    }
    score = clamp(score, 0, 1);

    const threshold = CEFR[task.levelIndex].threshold;
    const missingAllowance = task.levelIndex < 2 ? 0 : 1;
    const accepted =
      score >= threshold &&
      missing.length <= missingAllowance &&
      hasLatinLetters(answer) &&
      !hasCyrillicLetters(answer);
    return {
      accepted,
      score,
      threshold,
      missing,
      matched,
      coverage,
      cosine,
      referenceScore,
      orderScore,
    };
  }

  function bestEnglishReferenceSimilarity(answer, references) {
    const answerDoc = prepareEnglishText(answer);
    const answerSet = new Set(answerDoc.contentStems);
    if (!answerSet.size) {
      return 0;
    }
    return references.reduce((best, reference) => {
      const referenceDoc = prepareEnglishText(reference);
      const referenceSet = new Set(referenceDoc.contentStems);
      let overlap = 0;
      answerSet.forEach((stem) => {
        if (referenceSet.has(stem)) {
          overlap += 1;
        }
      });
      const score = (2 * overlap) / Math.max(1, answerSet.size + referenceSet.size);
      return Math.max(best, score);
    }, 0);
  }

  function bestEnglishOrderScore(answer, references) {
    const answerStems = prepareEnglishText(answer).contentStems;
    if (!answerStems.length) {
      return 0;
    }
    return references.reduce((best, reference) => {
      const referenceStems = prepareEnglishText(reference).contentStems;
      if (!referenceStems.length) {
        return best;
      }
      return Math.max(best, longestCommonSubsequence(referenceStems, answerStems) / referenceStems.length);
    }, 0);
  }

  function longestCommonSubsequence(a, b) {
    const previous = new Array(b.length + 1).fill(0);
    const current = new Array(b.length + 1).fill(0);
    for (let i = 1; i <= a.length; i += 1) {
      for (let j = 1; j <= b.length; j += 1) {
        current[j] = a[i - 1] === b[j - 1] ? previous[j - 1] + 1 : Math.max(previous[j], current[j - 1]);
      }
      for (let j = 0; j <= b.length; j += 1) {
        previous[j] = current[j];
      }
    }
    return previous[b.length];
  }

  function bestReferenceSimilarity(answer, references) {
    const answerDoc = prepareRussianText(answer);
    const answerSet = new Set(answerDoc.contentStems);
    if (!answerSet.size) {
      return 0;
    }
    return references.reduce((best, reference) => {
      const referenceDoc = prepareRussianText(reference);
      const referenceSet = new Set(referenceDoc.contentStems);
      let overlap = 0;
      answerSet.forEach((stem) => {
        if (referenceSet.has(stem)) {
          overlap += 1;
        }
      });
      const score = (2 * overlap) / Math.max(1, answerSet.size + referenceSet.size);
      return Math.max(best, score);
    }, 0);
  }

  function matchEnglishConcept(concept, doc) {
    return concept.terms.reduce((best, term) => Math.max(best, matchEnglishTerm(term, doc)), 0);
  }

  function matchEnglishTerm(term, doc) {
    const normalizedTerm = normalizeEnglish(term);
    if (!normalizedTerm) {
      return 0;
    }
    if (doc.normalized.includes(normalizedTerm)) {
      return 1;
    }
    const tokens = tokenizeEnglish(normalizedTerm);
    if (!tokens.length) {
      return 0;
    }
    if (tokens.length === 1) {
      const stem = stemEnglish(tokens[0]);
      if (doc.tokens.has(tokens[0]) || doc.stems.has(stem)) {
        return 0.96;
      }
      return 0;
    }
    const matched = tokens.filter((token) => {
      const stem = stemEnglish(token);
      return doc.tokens.has(token) || doc.stems.has(stem);
    }).length;
    const ratio = matched / tokens.length;
    if (ratio === 1) {
      return 0.92;
    }
    if (ratio >= 0.75) {
      return 0.78;
    }
    if (ratio >= 0.5 && tokens.length >= 4) {
      return 0.58;
    }
    return 0;
  }

  function prepareEnglishText(text) {
    const normalized = normalizeEnglish(text);
    const tokenList = tokenizeEnglish(normalized);
    const stemList = tokenList.map(stemEnglish);
    return {
      normalized,
      tokenList,
      stemList,
      tokens: new Set(tokenList),
      stems: new Set(stemList),
      contentStems: stemList.filter((stem) => !ENGLISH_STOPWORDS.has(stem)),
    };
  }

  function normalizeEnglish(text) {
    return text
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/\bcriticise\b/g, "criticize")
      .replace(/\bcriticises\b/g, "criticizes")
      .replace(/\brealised\b/g, "realized")
      .replace(/\brecognised\b/g, "recognized")
      .replace(/\bprioritise\b/g, "prioritize")
      .replace(/\bdoesn't\b/g, "does not")
      .replace(/\bdon't\b/g, "do not")
      .replace(/\bdidn't\b/g, "did not")
      .replace(/\bcan't\b/g, "can not")
      .replace(/\bwon't\b/g, "will not")
      .replace(/\bwouldn't\b/g, "would not")
      .replace(/\bshouldn't\b/g, "should not")
      .replace(/[^a-z0-9\s'-]/g, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenizeEnglish(text) {
    return text ? text.split(/\s+/).filter(Boolean) : [];
  }

  function stemEnglish(word) {
    const irregular = {
      children: "child",
      begun: "begin",
      began: "begin",
      sent: "send",
      bought: "buy",
      found: "find",
      came: "come",
      went: "go",
      was: "be",
      were: "be",
      been: "be",
      is: "be",
      are: "be",
      am: "be",
      had: "have",
      has: "have",
      does: "do",
      did: "do",
      residents: "resident",
      guarantees: "guarantee",
      negotiations: "negotiation",
      assumptions: "assumption",
      documents: "document",
      statements: "statement",
      risks: "risk",
      needs: "need",
      sides: "side",
    };
    let stem = word.replace(/^'+|'+$/g, "");
    if (irregular[stem]) {
      return irregular[stem];
    }
    if (stem.length <= 3) {
      return stem;
    }
    if (stem.endsWith("ies") && stem.length > 4) {
      return `${stem.slice(0, -3)}y`;
    }
    if (stem.endsWith("ing") && stem.length > 5) {
      stem = stem.slice(0, -3);
    } else if (stem.endsWith("ed") && stem.length > 4) {
      stem = stem.slice(0, -2);
    } else if (stem.endsWith("es") && stem.length > 4) {
      stem = stem.slice(0, -2);
    } else if (stem.endsWith("s") && stem.length > 4) {
      stem = stem.slice(0, -1);
    }
    if (stem.endsWith("iz")) {
      stem = `${stem}e`;
    }
    return stem;
  }

  const ENGLISH_STOPWORDS = new Set(
    [
      "a",
      "an",
      "the",
      "to",
      "of",
      "in",
      "on",
      "at",
      "by",
      "for",
      "with",
      "and",
      "or",
      "but",
      "that",
      "this",
      "it",
      "its",
      "my",
      "his",
      "her",
      "their",
      "our",
      "your",
      "be",
      "is",
      "are",
      "was",
      "were",
      "been",
      "have",
      "has",
      "had",
      "do",
      "does",
      "did",
      "can",
      "will",
      "would",
      "should",
      "might",
    ].map(stemEnglish),
  );

  function hasLatinLetters(text) {
    return /[A-Za-z]/.test(text);
  }

  function hasCyrillicLetters(text) {
    return /[\u0400-\u04FF]/.test(text);
  }

  function hasEnglishNegation(doc) {
    return ["not", "no", "never", "nothing", "nobody", "neither", "nor"].some((word) =>
      doc.tokens.has(word),
    );
  }

  function hasCasualEnglish(doc) {
    return ["gonna", "wanna", "kinda", "sorta", "yeah", "lol", "stuff"].some((word) =>
      doc.tokens.has(word),
    );
  }

  function matchConcept(concept, doc) {
    return concept.terms.reduce((best, term) => Math.max(best, matchTerm(term, doc)), 0);
  }

  function matchTerm(term, doc) {
    const normalizedTerm = normalizeRussian(term);
    if (!normalizedTerm) {
      return 0;
    }
    if (doc.normalized.includes(normalizedTerm)) {
      return 1;
    }
    const tokens = tokenizeRussian(normalizedTerm);
    if (!tokens.length) {
      return 0;
    }
    if (tokens.length === 1) {
      const stem = stemRussian(tokens[0]);
      if (doc.tokens.has(tokens[0]) || doc.stems.has(stem)) {
        return 0.96;
      }
      if (
        stem.length >= 5 &&
        doc.contentStems.some((candidate) => candidate.startsWith(stem) || stem.startsWith(candidate))
      ) {
        return 0.76;
      }
      return 0;
    }
    const matched = tokens.filter((token) => {
      const stem = stemRussian(token);
      return doc.tokens.has(token) || doc.stems.has(stem);
    }).length;
    const ratio = matched / tokens.length;
    if (ratio === 1) {
      return 0.92;
    }
    if (ratio >= 0.75) {
      return 0.78;
    }
    if (ratio >= 0.5 && tokens.length >= 4) {
      return 0.58;
    }
    return 0;
  }

  function prepareRussianText(text) {
    const normalized = normalizeRussian(text);
    const tokenList = tokenizeRussian(normalized);
    const stemList = tokenList.map(stemRussian);
    return {
      normalized,
      tokenList,
      stemList,
      tokens: new Set(tokenList),
      stems: new Set(stemList),
      contentStems: stemList.filter((stem) => !RUSSIAN_STOPWORDS.has(stem)),
    };
  }

  function normalizeRussian(text) {
    return text
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenizeRussian(text) {
    return text ? text.split(/\s+/).filter(Boolean) : [];
  }

  function stemRussian(word) {
    let stem = word.toLowerCase().replace(/ё/g, "е");
    if (stem.length <= 3) {
      return stem;
    }
    stem = stem.replace(/(ся|сь)$/u, "");
    const endings = [
      "иями",
      "ями",
      "ами",
      "его",
      "ого",
      "ему",
      "ому",
      "ыми",
      "ими",
      "ией",
      "ией",
      "иях",
      "ях",
      "ах",
      "ешь",
      "ете",
      "ите",
      "ают",
      "яют",
      "уют",
      "ешь",
      "ала",
      "али",
      "ило",
      "ыла",
      "ить",
      "ать",
      "ять",
      "еть",
      "оть",
      "уть",
      "юю",
      "ую",
      "ая",
      "яя",
      "ое",
      "ее",
      "ые",
      "ие",
      "ый",
      "ий",
      "ой",
      "ых",
      "их",
      "ам",
      "ям",
      "ом",
      "ем",
      "ей",
      "ию",
      "ью",
      "ия",
      "ье",
      "ла",
      "ло",
      "ли",
      "ть",
      "ти",
      "ет",
      "ют",
      "ут",
      "ит",
      "ат",
      "ят",
      "ал",
      "ил",
      "ым",
      "им",
      "ою",
      "ею",
      "а",
      "я",
      "ы",
      "и",
      "о",
      "е",
      "у",
      "ю",
    ];
    const ending = endings.find((item) => stem.length - item.length >= 3 && stem.endsWith(item));
    if (ending) {
      stem = stem.slice(0, -ending.length);
    }
    return stem;
  }

  const RUSSIAN_STOPWORDS = new Set(
    [
      "и",
      "а",
      "но",
      "что",
      "это",
      "эт",
      "тот",
      "та",
      "те",
      "в",
      "во",
      "на",
      "по",
      "с",
      "со",
      "к",
      "ко",
      "у",
      "за",
      "из",
      "от",
      "до",
      "для",
      "как",
      "бы",
      "же",
      "ли",
      "или",
      "он",
      "она",
      "они",
      "мы",
      "вы",
      "я",
      "его",
      "ее",
      "их",
      "свой",
      "сво",
      "был",
      "была",
      "было",
      "были",
      "есть",
    ].map(stemRussian),
  );

  function hasStrongNegation(doc) {
    return ["не", "нет", "никогда", "ничего", "никто", "нигде"].some((word) =>
      doc.tokens.has(word),
    );
  }

  function hasSlang(doc) {
    return SLANG_MARKERS.some((marker) => doc.normalized.includes(marker));
  }

  function buildProceduralTask(targetLevel = 0, serial = 1) {
    if (targetLevel >= 5) {
      return buildProceduralC2Task(serial);
    }
    if (targetLevel >= 4) {
      return buildProceduralC1Task(serial);
    }
    if (targetLevel >= 3) {
      return buildProceduralB2Task(serial);
    }
    if (targetLevel >= 2) {
      return buildProceduralB1Task(serial);
    }
    return buildProceduralBasicTask(serial);
  }

  function buildProceduralBasicTask(serial) {
    const role = pick([
      { en: "assistant", ru: ["ассистент", "помощник", "помощница"] },
      { en: "analyst", ru: ["аналитик", "аналитика"] },
      { en: "engineer", ru: ["инженер", "инженера"] },
      { en: "designer", ru: ["дизайнер", "дизайнера"] },
    ]);
    const action = pick([
      { en: "checks", ru: ["проверяет", "проверил", "проверила"] },
      { en: "prepares", ru: ["готовит", "подготавливает", "подготовил"] },
      { en: "updates", ru: ["обновляет", "обновил", "обновила"] },
      { en: "copies", ru: ["копирует", "скопировал", "скопировала"] },
    ]);
    const object = pick([
      { en: "forms", ru: ["формы", "бланки", "документы"] },
      { en: "files", ru: ["файлы", "документы"] },
      { en: "notes", ru: ["заметки", "записи"] },
      { en: "slides", ru: ["слайды", "презентацию"] },
    ]);
    const place = pick([
      { en: "in the office", ru: ["в офисе"] },
      { en: "at the library", ru: ["в библиотеке"] },
      { en: "near the entrance", ru: ["у входа", "возле входа"] },
      { en: "in the meeting room", ru: ["в переговорной", "в комнате для встреч"] },
    ]);
    const time = pick([
      { en: "every morning", ru: ["каждое утро", "по утрам"] },
      { en: "every Friday", ru: ["каждую пятницу", "по пятницам"] },
      { en: "after lunch", ru: ["после обеда"] },
      { en: "before the call", ru: ["до звонка", "перед звонком"] },
    ]);
    const count = randomInt(2, 48) + (serial % 7);
    return makeTask({
      english: `The ${role.en} ${action.en} ${count} ${object.en} ${place.en} ${time.en}.`,
      references: [
        `${cap(role.ru[0])} ${action.ru[0]} ${count} ${object.ru[0]} ${place.ru[0]} ${time.ru[0]}.`,
        `${time.ru[0]} ${role.ru[0]} ${action.ru[0]} ${count} ${object.ru[0]} ${place.ru[0]}.`,
        `${cap(role.ru[0])} ${action.ru[1] || action.ru[0]} ${count} ${object.ru[0]} ${place.ru[0]}.`,
      ],
      concepts: [
        c(role.en, 1, role.ru),
        c(action.en, 1.15, action.ru),
        c(`${count} ${object.en}`, 1, [String(count), ...object.ru]),
        c(place.en, 0.8, place.ru),
        c(time.en, 0.9, time.ru),
      ],
      grammar: [
        rule(
          "Procedural Present Simple",
          "The sentence is generated by grammar rules, not by AI. Present Simple describes a regular or factual action.",
        ),
        rule(
          "Number + plural noun",
          "The number before the plural noun must be preserved in translation because it is part of the task meaning.",
        ),
      ],
      translationCue: "Preserve the person, action, number, object, place and time phrase.",
      kind: "procedural sentence",
      baseLevel: 0,
      vocabLevel: 1,
      grammarLevel: 1,
      style: "neutral",
      negation: false,
    });
  }

  function buildProceduralB1Task(serial) {
    const actor = pick([
      { en: "courier", ru: ["курьер", "курьера"] },
      { en: "technician", ru: ["техник", "специалист"] },
      { en: "coordinator", ru: ["координатор", "координатора"] },
    ]);
    const item = pick([
      { en: "samples", ru: ["образцы", "пробы"] },
      { en: "devices", ru: ["устройства", "приборы"] },
      { en: "contracts", ru: ["контракты", "договоры"] },
    ]);
    const result = pick([
      { en: "test them today", ru: ["проверит их сегодня", "протестирует их сегодня"] },
      { en: "send them to the client", ru: ["отправит их клиенту", "пошлет их клиенту"] },
      { en: "discuss them at the meeting", ru: ["обсудит их на встрече", "обсудит их на совещании"] },
    ]);
    const count = randomInt(3, 60) + (serial % 11);
    return makeTask({
      english: `If the ${actor.en} brings ${count} ${item.en} before noon, the team will ${result.en}.`,
      references: [
        `Если ${actor.ru[0]} принесет ${count} ${item.ru[0]} до полудня, команда ${result.ru[0]}.`,
        `Команда ${result.ru[0]}, если ${actor.ru[0]} доставит ${count} ${item.ru[0]} до полудня.`,
        `Если до полудня ${actor.ru[0]} принесет ${count} ${item.ru[0]}, команда сможет ${result.ru[1] || result.ru[0]}.`,
      ],
      concepts: [
        c("if", 1, ["если"]),
        c(actor.en, 0.9, actor.ru),
        c("brings", 1, ["принесет", "доставит", "привезет"]),
        c(`${count} ${item.en}`, 1.1, [String(count), ...item.ru]),
        c("before noon", 0.9, ["до полудня", "до двенадцати"]),
        c(`will ${result.en}`, 1.2, result.ru),
      ],
      grammar: [
        rule(
          "First conditional",
          "If + Present Simple describes a real future condition; the main clause with will gives the future result.",
        ),
        rule(
          "Pronoun reference",
          "Them refers back to the plural object, so Russian can use их or repeat the noun.",
        ),
      ],
      translationCue: "Keep the condition and the future result; do not translate brings as past tense.",
      kind: "procedural sentence",
      baseLevel: 2,
      vocabLevel: 2,
      grammarLevel: 3,
      style: "neutral",
      negation: false,
    });
  }

  function buildProceduralB2Task(serial) {
    const actor = pick([
      { en: "assistant", ru: ["ассистент", "помощник", "помощница"] },
      { en: "auditor", ru: ["аудитор", "проверяющий"] },
      { en: "manager", ru: ["менеджер", "руководитель"] },
    ]);
    const object = pick([
      { en: "copies", ru: ["копии", "экземпляры"] },
      { en: "receipts", ru: ["квитанции", "чеки"] },
      { en: "forms", ru: ["формы", "бланки"] },
    ]);
    const request = pick([
      { en: "a clearer summary", ru: ["более ясное резюме", "более понятное краткое изложение"] },
      { en: "a shorter explanation", ru: ["более короткое объяснение", "краткое объяснение"] },
      { en: "a more accurate list", ru: ["более точный список", "точный перечень"] },
    ]);
    const count = randomInt(4, 85) + (serial % 13);
    return makeTask({
      english: `Although the ${actor.en} had prepared ${count} ${object.en}, the client asked for ${request.en}.`,
      references: [
        `Хотя ${actor.ru[0]} подготовил ${count} ${object.ru[0]}, клиент попросил ${request.ru[0]}.`,
        `Несмотря на то что ${actor.ru[0]} подготовил ${count} ${object.ru[0]}, клиент запросил ${request.ru[1] || request.ru[0]}.`,
        `Клиент попросил ${request.ru[0]}, хотя ${actor.ru[0]} уже подготовил ${count} ${object.ru[0]}.`,
      ],
      concepts: [
        c("although", 1.1, ["хотя", "несмотря на"]),
        c(actor.en, 0.8, actor.ru),
        c("had prepared", 1.1, ["подготовил", "подготовила", "уже подготовил"]),
        c(`${count} ${object.en}`, 1.1, [String(count), ...object.ru]),
        c("client asked", 1, ["клиент попросил", "клиент запросил"]),
        c(request.en, 1.2, request.ru),
      ],
      grammar: [
        rule(
          "Past Perfect with although",
          "Had prepared shows that the preparation happened before the client's later request.",
        ),
        rule(
          "Concession",
          "Although marks contrast: the first action was completed, but it did not satisfy the client.",
        ),
      ],
      translationCue: "The order of events matters: preparation first, client request second.",
      kind: "procedural sentence",
      baseLevel: 3,
      vocabLevel: 3,
      grammarLevel: 4,
      style: "formal",
      negation: false,
    });
  }

  function buildProceduralC1Task(serial) {
    const documentType = pick([
      { en: "report", ru: ["отчет", "доклад"] },
      { en: "proposal", ru: ["предложение", "проект"] },
      { en: "schedule", ru: ["график", "расписание"] },
    ]);
    const concern = pick([
      { en: "accuracy", ru: ["точность", "достоверность"] },
      { en: "reliability", ru: ["надежность"] },
      { en: "security", ru: ["безопасность"] },
    ]);
    const count = randomInt(12, 140) + (serial % 17);
    return makeTask({
      english: `The ${documentType.en} was revised after the client questioned the ${concern.en} of ${count} figures.`,
      references: [
        `${cap(documentType.ru[0])} был пересмотрен после того, как клиент поставил под сомнение ${concern.ru[0]} ${count} показателей.`,
        `${cap(documentType.ru[0])} изменили, когда клиент усомнился в ${concern.ru[0]} ${count} цифр.`,
        `${cap(documentType.ru[0])} был исправлен после вопросов клиента о ${concern.ru[0]} ${count} показателей.`,
      ],
      concepts: [
        c(documentType.en, 1, documentType.ru),
        c("was revised", 1.2, ["был пересмотрен", "изменили", "был исправлен"]),
        c("after", 0.8, ["после того как", "когда", "после"]),
        c("client questioned", 1.1, ["клиент поставил под сомнение", "клиент усомнился", "вопросы клиента"]),
        c(concern.en, 1, concern.ru),
        c(`${count} figures`, 1, [String(count), "показателей", "цифр"]),
      ],
      grammar: [
        rule(
          "Passive voice",
          "Was revised is passive; the focus is on the document, not on the person who revised it.",
        ),
        rule(
          "Questioned the accuracy of",
          "Questioned means challenged or doubted here, not simply asked a question.",
        ),
      ],
      translationCue: "Use a formal Russian construction and preserve the passive or impersonal meaning.",
      kind: "procedural sentence",
      baseLevel: 4,
      vocabLevel: 4,
      grammarLevel: 4,
      style: "formal",
      negation: false,
    });
  }

  function buildProceduralC2Task(serial) {
    const subject = pick([
      { en: "committee", ru: ["комитет", "комиссия"] },
      { en: "board", ru: ["совет", "правление"] },
      { en: "editorial team", ru: ["редакционная команда", "редакция"] },
    ]);
    const plan = pick([
      { en: "plan", ru: ["план"] },
      { en: "proposal", ru: ["предложение"] },
      { en: "strategy", ru: ["стратегия"] },
    ]);
    const reason = pick([
      { en: "safety checks", ru: ["проверок безопасности"] },
      { en: "legal warnings", ru: ["юридических предупреждений"] },
      { en: "budget constraints", ru: ["бюджетных ограничений"] },
    ]);
    const count = randomInt(8, 220) + (serial % 19);
    return makeTask({
      english: `The ${subject.en} did not reject the ${plan.en} because it was ambitious; it rejected it because the timetable ignored ${count} ${reason.en}.`,
      references: [
        `${cap(subject.ru[0])} отклонил ${plan.ru[0]} не потому, что он был амбициозным; он отклонил его потому, что график игнорировал ${count} ${reason.ru[0]}.`,
        `${cap(subject.ru[0])} отверг ${plan.ru[0]} не из-за его амбициозности, а потому что расписание не учитывало ${count} ${reason.ru[0]}.`,
        `${cap(plan.ru[0])} был отклонен ${subject.ru[0]} не за амбициозность: причина была в том, что сроки игнорировали ${count} ${reason.ru[0]}.`,
      ],
      concepts: [
        c(subject.en, 0.9, subject.ru),
        c(`reject the ${plan.en}`, 1.1, ["отклонил", "отверг", "был отклонен", plan.ru[0]]),
        c("not because ambitious", 1.2, ["не потому", "не из-за", "амбициозным", "амбициозности"]),
        c("because timetable ignored", 1.2, ["потому что график игнорировал", "расписание не учитывало", "причина была"]),
        c(`${count} ${reason.en}`, 1.2, [String(count), ...reason.ru]),
      ],
      grammar: [
        rule(
          "Not because... but because",
          "The structure corrects a possible explanation: the ambition was not the reason; the ignored constraints were.",
        ),
        rule(
          "Formal causal contrast",
          "The semicolon connects two tightly related clauses and keeps the argument formal and precise.",
        ),
      ],
      translationCue: "Preserve the corrected reason: not because of ambition, but because the timetable ignored constraints.",
      kind: "procedural text",
      baseLevel: 5,
      vocabLevel: 5,
      grammarLevel: 5,
      style: "formal",
      negation: true,
    });
  }

  function buildPresentSimpleTask() {
    const role = pick(ROLES);
    const action = pick(SIMPLE_ACTIONS);
    return makeTask({
      english: `The ${role.en} ${action.en}.`,
      references: [
        `${cap(role.ru[0])} ${action.ru[0]}.`,
        `${cap(role.ru[Math.min(1, role.ru.length - 1)])} ${action.ru[0]}.`,
        `${cap(role.ru[0])} сейчас ${action.ru[0]}.`,
      ],
      concepts: [
        c(role.en, 1.1, role.ru),
        ...action.concepts,
      ],
      grammar: [
        rule(
          "Present Simple",
          "Здесь Present Simple: действие описывается как обычный факт в настоящем. У подлежащего в третьем лице единственного числа английский глагол получает окончание -s или -es.",
        ),
        rule(
          "Definite article",
          "The показывает, что речь идет о конкретном человеке или предмете в ситуации, поэтому в русском обычно достаточно контекста без отдельного слова.",
        ),
      ],
      translationCue: "В русском переводе важны исполнитель действия, само действие и объект; артикль отдельно переводить не нужно.",
      kind: "sentence",
      baseLevel: 0,
      vocabLevel: 0,
      grammarLevel: 0,
      style: "neutral",
      negation: false,
    });
  }

  function buildFamilyPlaceTask() {
    const family = pick(FAMILY);
    const place = pick(PLACES);
    const primaryRelation =
      family.en === "sister" ? "Моя сестра" : family.en === "brother" ? "Мой брат" : "Мой друг";
    const alternativeRelation = family.en === "friend" ? "Моя подруга" : primaryRelation;
    return makeTask({
      english: `My ${family.en} lives ${place.en}.`,
      references: [
        `${primaryRelation} живет ${place.ru[0]}.`,
        `${cap(family.ru[0])} живет ${place.ru[0]}.`,
        `${alternativeRelation} проживает ${place.ru[0]}.`,
      ],
      concepts: [
        c(family.en, 1, family.ru),
        c("lives", 1.2, ["живет", "проживает", "живут", "жить"]),
        c("place", 1, place.terms || place.ru),
      ],
      grammar: [
        rule(
          "Present Simple",
          "Lives стоит в Present Simple и передает постоянное место жизни, а не действие в момент речи.",
        ),
        rule(
          "Possessive my",
          "My переводится по смыслу как мой, моя, мое или мои в зависимости от русского существительного.",
        ),
      ],
      translationCue: "Следи за родом русского слова: brother обычно мой брат, sister - моя сестра.",
      kind: "sentence",
      baseLevel: 0,
      vocabLevel: 0,
      grammarLevel: 0,
      style: "neutral",
      negation: false,
    });
  }

  function buildEveryEveningTask() {
    return makeTask({
      english: "The children play in the park every evening.",
      references: [
        "Дети играют в парке каждый вечер.",
        "Каждый вечер дети играют в парке.",
        "Дети каждый вечер играют в парке.",
      ],
      concepts: [
        c("children", 1, ["дети", "ребята", "детям"]),
        c("play", 1.2, ["играют", "играть", "играли"]),
        c("park", 1, ["парк", "парке"]),
        c("every evening", 1, ["каждый вечер", "по вечерам", "вечером"]),
      ],
      grammar: [
        rule(
          "Present Simple",
          "Present Simple с every evening показывает регулярность: действие повторяется каждый вечер.",
        ),
        rule(
          "Place phrase",
          "In the park переводится как в парке; английский предлог in здесь передает место внутри пространства.",
        ),
      ],
      translationCue: "Смысл регулярности должен сохраниться: каждый вечер или по вечерам.",
      kind: "sentence",
      baseLevel: 0,
      vocabLevel: 0,
      grammarLevel: 1,
      style: "neutral",
      negation: false,
    });
  }

  function buildPastSimpleTask() {
    const person = pick(PEOPLE);
    const action = pick(PAST_ACTIONS);
    const place = pick([
      {
        en: "at the market",
        ru: ["на рынке", "у рынка"],
        terms: ["рынок", "рынке", "на рынке"],
      },
      {
        en: "near the station",
        ru: ["у станции", "рядом со станцией"],
        terms: ["станция", "станции", "рядом со станцией"],
      },
      {
        en: "after lunch",
        ru: ["после обеда", "после ланча"],
        terms: ["после обеда", "обед", "ланч"],
      },
    ]);
    const name = person.ru[0];
    const actionRu = person.gender === "f" ? action.ru[1] || action.ru[0] : action.ru[0];
    const actionAlt = action.ru[2] || actionRu;
    return makeTask({
      english: `Yesterday, ${person.en} ${action.en} ${place.en}.`,
      references: [
        `Вчера ${name} ${actionRu} ${place.ru[0]}.`,
        `${name} вчера ${actionRu} ${place.ru[0]}.`,
        `Вчера ${name} ${actionAlt} ${place.ru[Math.min(1, place.ru.length - 1)]}.`,
      ],
      concepts: [
        c(person.en, 0.8, person.lower),
        c("yesterday", 1, ["вчера"]),
        ...action.concepts,
        c("place or time", 0.8, place.terms),
      ],
      grammar: [
        rule(
          "Past Simple",
          "Yesterday задает прошедшее время, поэтому английский Past Simple переводится русским прошедшим временем: купил, нашел, позвонил.",
        ),
        rule(
          "Adverb position",
          "Yesterday может стоять в начале английского предложения; в русском его можно поставить в начало или после подлежащего.",
        ),
      ],
      translationCue: "Сохрани прошедшее время и обстоятельство yesterday, потому что они меняют смысл попытки.",
      kind: "sentence",
      baseLevel: 1,
      vocabLevel: 1,
      grammarLevel: 1,
      style: "neutral",
      negation: false,
    });
  }

  function buildGoingToTask() {
    const person = pick(PEOPLE);
    return makeTask({
      english: `${person.en} is going to visit ${person.possessiveEn} grandmother on Sunday.`,
      references: [
        `${person.ru[0]} собирается навестить свою бабушку в воскресенье.`,
        `${person.ru[0]} планирует посетить свою бабушку в воскресенье.`,
        `В воскресенье ${person.ru[0]} собирается навестить бабушку.`,
      ],
      concepts: [
        c(person.en, 0.8, person.lower),
        c("is going to", 1.2, ["собирается", "планирует", "намерен", "намерена"]),
        c("visit", 1, ["навестить", "посетить", "заехать к"]),
        c("grandmother", 1, ["бабушка", "бабушку", "бабушке"]),
        c("Sunday", 0.9, ["воскресенье", "в воскресенье"]),
      ],
      grammar: [
        rule(
          "Be going to",
          "Be going to выражает план или намерение. В русском естественно переводить собирается, планирует или намерен.",
        ),
        rule(
          "Possessive pronoun",
          "His или her перед grandmother передает принадлежность; в русском часто звучит естественно как свою бабушку.",
        ),
      ],
      translationCue: "Важно передать именно план, а не факт уже совершенного визита.",
      kind: "sentence",
      baseLevel: 1,
      vocabLevel: 1,
      grammarLevel: 1,
      style: "neutral",
      negation: false,
    });
  }

  function buildComparativeTask() {
    const item = pick(COMPARATIVES);
    const first = cap(item.first.ru[0]);
    const second = item.second.ru[0];
    const comparative = item.adjectiveRu[0];
    const comparativeAlt = item.adjectiveRu[Math.min(1, item.adjectiveRu.length - 1)];
    return makeTask({
      english: `The ${item.first.en} is ${item.adjectiveEn} than the ${item.second.en}.`,
      references: [
        `${first} ${comparative}, чем ${second}.`,
        `${first} ${comparativeAlt}, чем ${second}.`,
        `${first} оказывается ${comparative}, чем ${second}.`,
      ],
      concepts: [
        c(item.first.en, 1, item.first.ru),
        c("comparative", 1.3, item.adjectiveRu.concat(["более", "чем"])),
        c(item.second.en, 1, item.second.ru),
      ],
      grammar: [
        rule(
          "Comparative adjective",
          "Форма larger, colder или faster сравнивает два предмета. В русском это обычно больше, холоднее, быстрее или конструкция более ... чем.",
        ),
        rule(
          "Than",
          "Than вводит второй объект сравнения и обычно переводится как чем.",
        ),
      ],
      translationCue: "В переводе должны быть оба сравниваемых предмета и направление сравнения.",
      kind: "sentence",
      baseLevel: 1,
      vocabLevel: 1,
      grammarLevel: 2,
      style: "neutral",
      negation: false,
    });
  }

  function buildPresentPerfectTask() {
    const person = pick(PEOPLE);
    const sent = person.gender === "f" ? "отправила" : "отправил";
    return makeTask({
      english: `${person.en} has already sent the documents, so the team can begin the project.`,
      references: [
        `${person.ru[0]} уже ${sent} документы, поэтому команда может начать проект.`,
        `${person.ru[0]} уже ${sent} документы, так что команда может приступить к проекту.`,
        `Документы уже отправлены ${person.ru[3]}, поэтому команда может начать проект.`,
      ],
      concepts: [
        c(person.en, 0.7, person.lower),
        c("already", 1, ["уже"]),
        c("sent", 1.2, ["отправил", "отправила", "отправлены", "послал", "послала"]),
        c("documents", 1, ["документы", "документация"]),
        c("so", 0.8, ["поэтому", "так что", "значит"]),
        c("team can begin", 1.2, ["команда может начать", "команда может приступить", "может начать проект", "приступить к проекту"]),
        c("project", 0.8, ["проект", "проекта", "проекту"]),
      ],
      grammar: [
        rule(
          "Present Perfect",
          "Has already sent связывает прошлое действие с результатом сейчас: документы уже отправлены, и теперь можно начинать проект.",
        ),
        rule(
          "Result clause",
          "So соединяет причину и результат; в русском подходят поэтому или так что.",
        ),
      ],
      translationCue: "Передай результативность: важно не только отправление, но и то, что теперь команда может начать работу.",
      kind: "sentence",
      baseLevel: 2,
      vocabLevel: 2,
      grammarLevel: 2,
      style: "neutral",
      negation: false,
    });
  }

  function buildAlthoughTask() {
    const person = pick(PEOPLE);
    const arrived = person.gender === "f" ? "прибыла" : "прибыл";
    const came = person.gender === "f" ? "приехала" : "приехал";
    return makeTask({
      english: `Although the train was late, ${person.en} arrived before the meeting started.`,
      references: [
        `Хотя поезд опоздал, ${person.ru[0]} ${arrived} до начала встречи.`,
        `Несмотря на опоздание поезда, ${person.ru[0]} ${came} до начала встречи.`,
        `${person.ru[0]} ${arrived} до того, как началась встреча, хотя поезд опоздал.`,
      ],
      concepts: [
        c("although", 1.1, ["хотя", "несмотря на"]),
        c("train was late", 1.2, ["поезд опоздал", "опоздание поезда", "поезд задержался"]),
        c(person.en, 0.7, person.lower),
        c("arrived", 1.1, ["прибыл", "прибыла", "приехал", "приехала"]),
        c("before", 0.9, ["до", "перед", "до того как"]),
        c("meeting started", 1, ["начало встречи", "встреча началась", "началась встреча"]),
      ],
      grammar: [
        rule(
          "Although-clause",
          "Although вводит уступку: одно событие мешало, но результат все равно произошел.",
        ),
        rule(
          "Past Simple sequence",
          "Was late, arrived и started описывают завершенные события в прошлом; в русском их лучше держать в прошедшем времени.",
        ),
      ],
      translationCue: "Не потеряй уступку: перевод без хотя или несмотря на будет слабее по смыслу.",
      kind: "sentence",
      baseLevel: 2,
      vocabLevel: 2,
      grammarLevel: 3,
      style: "neutral",
      negation: false,
    });
  }

  function buildFirstConditionalTask() {
    return makeTask({
      english: "If the weather improves, the children will play outside after lunch.",
      references: [
        "Если погода улучшится, дети будут играть на улице после обеда.",
        "Дети будут играть на улице после обеда, если погода улучшится.",
        "Если погода станет лучше, после обеда дети поиграют на улице.",
      ],
      concepts: [
        c("if", 1, ["если"]),
        c("weather improves", 1.2, ["погода улучшится", "погода станет лучше", "улучшится погода"]),
        c("children", 0.9, ["дети", "ребята"]),
        c("will play", 1.1, ["будут играть", "поиграют", "станут играть"]),
        c("outside", 0.8, ["на улице", "снаружи"]),
        c("after lunch", 0.8, ["после обеда", "после ланча"]),
      ],
      grammar: [
        rule(
          "First conditional",
          "В английском после if стоит Present Simple, но смысл будущий. Главная часть с will показывает результат в будущем.",
        ),
        rule(
          "Time phrase",
          "After lunch уточняет время будущего действия и переводится как после обеда.",
        ),
      ],
      translationCue: "В русском обе части можно перевести будущим временем: если погода улучшится, дети будут играть.",
      kind: "sentence",
      baseLevel: 2,
      vocabLevel: 2,
      grammarLevel: 3,
      style: "neutral",
      negation: false,
    });
  }

  function buildPassiveTask() {
    return makeTask({
      english: "The proposal was rejected because it ignored the needs of local residents.",
      references: [
        "Предложение было отклонено, потому что оно игнорировало потребности местных жителей.",
        "Проект отклонили, так как он не учитывал нужды местных жителей.",
        "Инициативу отвергли, поскольку она не принимала во внимание потребности местных жителей.",
      ],
      concepts: [
        c("proposal", 1, ["предложение", "проект", "инициатива"]),
        c("was rejected", 1.3, ["было отклонено", "отклонили", "отвергли", "отклонено"]),
        c("because", 0.9, ["потому что", "так как", "поскольку"]),
        c("ignored", 1.1, ["игнорировало", "не учитывало", "не принимало во внимание"]),
        c("needs", 0.9, ["потребности", "нужды", "интересы"]),
        c("local residents", 1, ["местные жители", "местных жителей", "жители района"]),
      ],
      grammar: [
        rule(
          "Passive voice",
          "Was rejected - пассивный залог: важен сам факт отклонения предложения, а не тот, кто его отклонил.",
        ),
        rule(
          "Reason clause",
          "Because вводит причину; в русском естественны потому что, так как или поскольку.",
        ),
      ],
      translationCue: "Пассив можно перевести как было отклонено или неопределенно-лично: предложение отклонили.",
      kind: "sentence",
      baseLevel: 3,
      vocabLevel: 3,
      grammarLevel: 3,
      style: "formal",
      negation: false,
    });
  }

  function buildRelativeClauseTask() {
    return makeTask({
      english: "The colleague who reviewed my article suggested a clearer conclusion.",
      references: [
        "Коллега, который проверил мою статью, предложил более ясный вывод.",
        "Коллега, просмотревшая мою статью, предложила сделать вывод понятнее.",
        "Сотрудник, который рецензировал мою статью, предложил более четкое заключение.",
      ],
      concepts: [
        c("colleague", 1, ["коллега", "сотрудник", "сотрудница"]),
        c("who reviewed", 1.1, ["который проверил", "которая проверила", "просмотревшая", "рецензировал", "рецензировала"]),
        c("my article", 0.9, ["мою статью", "статья", "статью"]),
        c("suggested", 1, ["предложил", "предложила", "посоветовал", "посоветовала"]),
        c("clearer conclusion", 1.2, ["более ясный вывод", "более четкое заключение", "вывод понятнее", "ясный вывод"]),
      ],
      grammar: [
        rule(
          "Relative clause",
          "Who reviewed my article уточняет, какой именно colleague имеется в виду; в русском это часто придаточное с который.",
        ),
        rule(
          "Comparative clearer",
          "Clearer означает более ясный или более четкий, то есть сравнение с текущей версией вывода.",
        ),
      ],
      translationCue: "Сохрани связь: предложил вывод именно тот коллега, который проверил статью.",
      kind: "sentence",
      baseLevel: 3,
      vocabLevel: 3,
      grammarLevel: 3,
      style: "formal",
      negation: false,
    });
  }

  function buildDespiteTask() {
    return makeTask({
      english: "Despite the delay, the manager expects the shipment to arrive by Friday.",
      references: [
        "Несмотря на задержку, менеджер ожидает, что поставка прибудет к пятнице.",
        "Несмотря на задержку, руководитель рассчитывает, что груз прибудет до пятницы.",
        "Хотя произошла задержка, менеджер ожидает прибытия поставки к пятнице.",
      ],
      concepts: [
        c("despite", 1.1, ["несмотря на", "хотя"]),
        c("delay", 1, ["задержка", "задержку", "задержалась"]),
        c("manager", 0.9, ["менеджер", "руководитель", "управляющий"]),
        c("expects", 1.1, ["ожидает", "рассчитывает", "надеется"]),
        c("shipment", 1, ["поставка", "груз", "доставка"]),
        c("arrive by Friday", 1.1, ["прибудет к пятнице", "прибудет до пятницы", "прибытия к пятнице", "до пятницы"]),
      ],
      grammar: [
        rule(
          "Despite",
          "Despite выражает уступку и требует существительное или герундий после себя. В русском это несмотря на.",
        ),
        rule(
          "Expect + object + infinitive",
          "Expects the shipment to arrive означает ожидает, что поставка прибудет; дословный порядок слов лучше перестроить.",
        ),
      ],
      translationCue: "By Friday значит не позже пятницы или к пятнице, а не просто в пятницу.",
      kind: "sentence",
      baseLevel: 3,
      vocabLevel: 3,
      grammarLevel: 4,
      style: "formal",
      negation: false,
    });
  }

  function buildInversionTask() {
    return makeTask({
      english: "Had the committee considered the risks earlier, the decision might have been less controversial.",
      references: [
        "Если бы комитет рассмотрел риски раньше, решение могло бы быть менее спорным.",
        "Решение могло бы вызвать меньше споров, если бы комитет раньше учел риски.",
        "Если бы комитет заранее принял во внимание риски, решение, возможно, было бы менее противоречивым.",
      ],
      concepts: [
        c("had considered", 1.2, ["если бы", "рассмотрел", "учел", "принял во внимание"]),
        c("committee", 0.9, ["комитет", "комиссия"]),
        c("risks", 1, ["риски", "рисков"]),
        c("earlier", 0.8, ["раньше", "заранее"]),
        c("decision", 1, ["решение"]),
        c("might have been", 1.2, ["могло бы быть", "возможно было бы", "могло бы вызвать"]),
        c("less controversial", 1.1, ["менее спорным", "меньше споров", "менее противоречивым"]),
      ],
      grammar: [
        rule(
          "Inverted third conditional",
          "Had the committee considered... = If the committee had considered... Это условие о прошлом, которое уже не изменить.",
        ),
        rule(
          "Might have been",
          "Might have been передает осторожное предположение о другом возможном результате в прошлом: могло бы быть.",
        ),
      ],
      translationCue: "Не переводите had как имел: здесь had открывает условную конструкцию если бы.",
      kind: "sentence",
      baseLevel: 4,
      vocabLevel: 4,
      grammarLevel: 5,
      style: "formal",
      negation: false,
    });
  }

  function buildCautiousClaimTask() {
    return makeTask({
      english: "The researcher acknowledged that the evidence was limited, yet she defended the conclusion cautiously.",
      references: [
        "Исследовательница признала, что доказательства были ограниченными, однако осторожно защитила вывод.",
        "Исследователь признал ограниченность доказательств, но все же осторожно отстаивал заключение.",
        "Ученая признала, что данных недостаточно, тем не менее осторожно защищала свой вывод.",
      ],
      concepts: [
        c("researcher", 0.9, ["исследователь", "исследовательница", "ученая", "ученый"]),
        c("acknowledged", 1.1, ["признал", "признала", "признал ограниченность"]),
        c("evidence", 1, ["доказательства", "данные", "свидетельства"]),
        c("limited", 1, ["ограниченные", "ограниченность", "недостаточно", "ограничены"]),
        c("yet", 0.9, ["однако", "но все же", "тем не менее"]),
        c("defended", 1.1, ["защитила", "защищала", "отстаивал", "отстаивала"]),
        c("conclusion cautiously", 1, ["вывод осторожно", "осторожно защитила вывод", "заключение осторожно", "осторожно отстаивал заключение"]),
      ],
      grammar: [
        rule(
          "Concession with yet",
          "Yet связывает признание слабости доказательств с противоположным действием: однако или тем не менее.",
        ),
        rule(
          "Cautious adverb",
          "Cautiously задает стиль высказывания: действие выполнялось осторожно, без категоричности.",
        ),
      ],
      translationCue: "Сохрани академический тон: acknowledged лучше как признал, а не просто сказал.",
      kind: "sentence",
      baseLevel: 4,
      vocabLevel: 4,
      grammarLevel: 4,
      style: "formal",
      negation: false,
    });
  }

  function buildFormalPolicyTask() {
    return makeTask({
      english: "What makes the policy difficult to defend is its tendency to reward speed at the expense of accuracy.",
      references: [
        "Политику трудно защищать из-за ее склонности вознаграждать скорость в ущерб точности.",
        "Эту политику сложно отстаивать, потому что она поощряет скорость за счет точности.",
        "Главная причина, по которой эту политику трудно защищать, состоит в том, что она ставит скорость выше точности.",
      ],
      concepts: [
        c("policy", 1, ["политика", "политику", "эту политику"]),
        c("difficult to defend", 1.2, ["трудно защищать", "сложно отстаивать", "трудно отстаивать"]),
        c("tendency", 0.9, ["склонность", "тенденция", "состоит в том"]),
        c("reward speed", 1.1, ["вознаграждать скорость", "поощряет скорость", "ставит скорость"]),
        c("at the expense of accuracy", 1.3, ["в ущерб точности", "за счет точности", "выше точности"]),
      ],
      grammar: [
        rule(
          "Cleft-like subject clause",
          "What makes... is... выделяет причину оценки. В русском можно перестроить: Политику трудно защищать из-за...",
        ),
        rule(
          "At the expense of",
          "At the expense of означает ценой чего-то или в ущерб чему-то; это устойчивое выражение.",
        ),
      ],
      translationCue: "Здесь нужен официальный стиль и перестройка, а не буквальный порядок английских слов.",
      kind: "sentence",
      baseLevel: 4,
      vocabLevel: 5,
      grammarLevel: 5,
      style: "formal",
      negation: false,
    });
  }

  function buildNegotiationTextTask() {
    return makeTask({
      english:
        "No sooner had the negotiations begun than both sides realised that a compromise would require more than polite statements. They needed precise guarantees and a willingness to revise old assumptions.",
      references: [
        "Едва переговоры начались, обе стороны поняли, что для компромисса потребуется больше, чем вежливые заявления. Им были нужны точные гарантии и готовность пересмотреть старые предположения.",
        "Как только начались переговоры, обе стороны осознали: компромисс потребует не одних лишь вежливых заявлений. Нужны были конкретные гарантии и готовность изменить прежние допущения.",
        "Не успели переговоры начаться, как обе стороны поняли, что компромисс потребует большего, чем просто вежливые формулировки. Требовались четкие гарантии и готовность пересмотреть старые взгляды.",
      ],
      concepts: [
        c("no sooner", 1.2, ["едва", "как только", "не успели", "сразу после"]),
        c("negotiations begun", 1, ["переговоры начались", "начались переговоры", "переговоры"]),
        c("both sides realised", 1.1, ["обе стороны поняли", "обе стороны осознали"]),
        c("compromise", 1, ["компромисс", "для компромисса"]),
        c("would require more", 1.1, ["потребуется больше", "потребует большего", "потребует не одних"]),
        c("polite statements", 0.9, ["вежливые заявления", "вежливые формулировки"]),
        c("precise guarantees", 1.1, ["точные гарантии", "конкретные гарантии", "четкие гарантии"]),
        c("willingness to revise", 1.2, ["готовность пересмотреть", "готовность изменить"]),
        c("old assumptions", 1, ["старые предположения", "прежние допущения", "старые взгляды"]),
      ],
      grammar: [
        rule(
          "No sooner... than",
          "No sooner had... than... - инверсия со значением едва... как. В русском лучше использовать цельную конструкцию, а не буквальный порядок.",
        ),
        rule(
          "Would require",
          "Would require здесь описывает будущую необходимость с точки зрения прошлого: потребует или потребуется.",
        ),
        rule(
          "Text cohesion",
          "They во втором предложении относится к both sides; перевод должен сохранить связь между сторонами и их потребностями.",
        ),
      ],
      translationCue: "Это небольшой связный текст: оценивается не только лексика, но и сохранение логики между двумя предложениями.",
      kind: "text",
      baseLevel: 5,
      vocabLevel: 5,
      grammarLevel: 5,
      style: "formal",
      negation: false,
    });
  }

  function buildArgumentTextTask() {
    return makeTask({
      english:
        "The article does not merely criticise the reform; it questions the assumption that efficiency should outweigh public trust. That distinction is easy to miss, but it changes the whole argument.",
      references: [
        "Статья не просто критикует реформу; она ставит под сомнение предположение, что эффективность должна быть важнее общественного доверия. Это различие легко упустить, но оно меняет весь аргумент.",
        "В статье реформа не только подвергается критике: автор также оспаривает допущение, что эффективность должна перевешивать общественное доверие. Это различие легко не заметить, однако оно меняет всю логику рассуждения.",
        "Статья не ограничивается критикой реформы; она подвергает сомнению идею о том, что эффективность важнее доверия общества. Это различие незаметно, но оно меняет весь ход аргументации.",
      ],
      concepts: [
        c("article", 0.9, ["статья", "в статье"]),
        c("not merely", 1.1, ["не просто", "не только", "не ограничивается"]),
        c("criticise reform", 1, ["критикует реформу", "критике реформы", "критикой реформы"]),
        c("questions assumption", 1.2, ["ставит под сомнение предположение", "оспаривает допущение", "подвергает сомнению идею"]),
        c("efficiency", 0.9, ["эффективность"]),
        c("outweigh public trust", 1.2, ["важнее общественного доверия", "перевешивать общественное доверие", "важнее доверия общества"]),
        c("distinction easy to miss", 1.1, ["различие легко упустить", "различие легко не заметить", "различие незаметно"]),
        c("changes whole argument", 1.1, ["меняет весь аргумент", "меняет всю логику", "меняет весь ход аргументации"]),
      ],
      grammar: [
        rule(
          "Not merely",
          "Does not merely criticise усиливает противопоставление: статья не просто критикует, а делает нечто более глубокое.",
        ),
        rule(
          "Should outweigh",
          "Should здесь выражает нормативное предположение: эффективность должна перевешивать доверие.",
        ),
        rule(
          "Discourse marker but",
          "But связывает упущенное различие с важным последствием; в русском подходят но или однако.",
        ),
      ],
      translationCue: "Нужно сохранить аргументативный стиль: reform, assumption, distinction и argument здесь термины логики текста.",
      kind: "text",
      baseLevel: 5,
      vocabLevel: 5,
      grammarLevel: 5,
      style: "formal",
      negation: true,
    });
  }

  function makeTask({
    english,
    references,
    concepts,
    grammar,
    translationCue,
    kind,
    baseLevel,
    vocabLevel,
    grammarLevel,
    style,
    negation,
  }) {
    return {
      english,
      references,
      concepts,
      grammar,
      translationCue,
      kind,
      baseLevel,
      vocabLevel,
      grammarLevel,
      style,
      negation,
    };
  }

  function c(label, weight, terms, required = true) {
    return {
      label,
      weight,
      terms: Array.from(new Set(terms.map((term) => normalizeRussian(term)).filter(Boolean))),
      required,
    };
  }

  function ec(label, weight, terms, required = true) {
    return {
      label,
      weight,
      terms: Array.from(new Set(terms.map((term) => normalizeEnglish(term)).filter(Boolean))),
      required,
    };
  }

  function getEnglishTermsForConcept(label) {
    const mapped = ENGLISH_CONCEPT_TERMS[label] || [];
    return [label, ...mapped];
  }

  function rule(title, explanation) {
    return {
      title,
      explanation,
    };
  }

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cap(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatElapsed(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
})();
