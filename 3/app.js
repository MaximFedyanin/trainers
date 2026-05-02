const EVENTS = Array.isArray(window.TRAINER_EVENTS) ? window.TRAINER_EVENTS : [];
const STORAGE_KEY = "historyTrainerState.v1";
const FREE_VIDEO_LIMIT = 30;
const THEMES = ["atlas", "archive", "duma", "field"];
const REVIEW_VIDEO_SRC = "assets/video-review.webm?v=review-8s-audio-20260502";

const FIELD_LABELS = {
  century: "век",
  years: "годы",
  figure: "деятель",
};

const CENTURY_WORDS = {
  первый: 1,
  первого: 1,
  второй: 2,
  второго: 2,
  третий: 3,
  третьего: 3,
  четвертый: 4,
  четвертого: 4,
  пятый: 5,
  пятого: 5,
  шестой: 6,
  шестого: 6,
  седьмой: 7,
  седьмого: 7,
  восьмой: 8,
  восьмого: 8,
  девятый: 9,
  девятого: 9,
  десятый: 10,
  десятого: 10,
  одиннадцатый: 11,
  одиннадцатого: 11,
  двенадцатый: 12,
  двенадцатого: 12,
  тринадцатый: 13,
  тринадцатого: 13,
  четырнадцатый: 14,
  четырнадцатого: 14,
  пятнадцатый: 15,
  пятнадцатого: 15,
  шестнадцатый: 16,
  шестнадцатого: 16,
  семнадцатый: 17,
  семнадцатого: 17,
  восемнадцатый: 18,
  восемнадцатого: 18,
  девятнадцатый: 19,
  девятнадцатого: 19,
  двадцатый: 20,
  двадцатого: 20,
};

const FIGURE_RULES = [
  figure("Рюрик", ["рюрика", "рюрикович"], 92),
  figure("Синеус", ["синеуса"], 55),
  figure("Трувор", ["трувора"], 55),
  figure("Олег", ["олега", "вещий олег"], 90),
  figure("Аскольд", ["аскольда"], 62),
  figure("Дир", ["дира"], 58),
  figure("Владимир Святославич", ["владимир", "владимира святославича", "князь владимир", "владимир святой"], 95),
  figure("Святослав Игоревич", ["святослав", "святослава игоревича"], 89),
  figure("Владимир Мономах", ["мономах", "владимира мономаха"], 88),
  figure("Святополк Изяславич", ["святополк", "святополка изяславича"], 72),
  figure("Ярослав Мудрый", ["ярослав", "ярослава мудрого"], 91),
  figure("Юрий Долгорукий", ["юрий", "долгорукий", "юрия долгорукого"], 90),
  figure("Александр Невский", ["александр ярославич", "александра невского", "невский"], 97),
  figure("Дмитрий Донской", ["дмитрий иванович", "дмитрия донского", "донской"], 96),
  figure("Сергий Радонежский", ["сергий", "сергия радонежского"], 86),
  figure("Тохтамыш", ["тохтамыша", "хан тохтамыш"], 84),
  figure("Ягайло", ["ягайла"], 74),
  figure("Витовт", ["витовта"], 78),
  figure("Иван III", ["иван iii", "ивана iii", "иван 3", "ивана 3", "иван третий"], 94),
  figure("Хан Ахмат", ["ахмат", "хана ахмата"], 80),
  figure("Иван IV", ["иван iv", "ивана iv", "иван 4", "ивана 4", "иван грозный", "грозный"], 96),
  figure("Митрополит Макарий", ["макарий", "митрополитом макарием"], 75),
  figure("Ермак", ["ермака", "ермак тимофеевич"], 88),
  figure("Борис Годунов", ["годунов", "бориса годунова"], 87),
  figure("Василий Шуйский", ["шуйский", "василия шуйского"], 80),
  figure("Иван Болотников", ["болотников", "болотникова"], 78),
  figure("Кузьма Минин", ["минин", "минина"], 84),
  figure("Дмитрий Пожарский", ["пожарский", "пожарского"], 88),
  figure("Михаил Романов", ["михаил романов", "михаила романова"], 90),
  figure("Алексей Михайлович", ["алексей михайлович", "алексея михайловича"], 86),
  figure("Патриарх Никон", ["никон", "патриарха никона"], 82),
  figure("Степан Разин", ["разин", "степана разина"], 87),
  figure("Петр I", ["петр i", "петра i", "петр 1", "петра 1", "петр первый", "петра первого"], 99),
  figure("Карл XII", ["карл xii", "карла xii", "карл 12", "карла 12"], 86),
  figure("Иван Мазепа", ["мазепа", "мазепы"], 74),
  figure("Кондратий Булавин", ["булавин", "булавина"], 75),
  figure("Екатерина I", ["екатерина i", "екатерины i", "екатерина 1"], 78),
  figure("Анна Иоанновна", ["анна иоанновна", "анны иоанновны"], 82),
  figure("Елизавета Петровна", ["елизавета", "елизаветы петровны"], 86),
  figure("Петр III", ["петр iii", "петра iii", "петр 3", "петра 3"], 82),
  figure("Екатерина II", ["екатерина ii", "екатерины ii", "екатерина 2", "екатерины 2", "екатерина великая"], 98),
  figure("Емельян Пугачев", ["пугачев", "пугачева", "емельяна пугачева"], 90),
  figure("Александр Суворов", ["суворов", "суворова"], 96),
  figure("Павел I", ["павел i", "павла i", "павел 1"], 84),
  figure("Александр I", ["александр i", "александра i", "александр 1"], 93),
  figure("Наполеон Бонапарт", ["наполеон", "наполеона"], 96),
  figure("Михаил Кутузов", ["кутузов", "кутузова"], 95),
  figure("Михаил Сперанский", ["сперанский", "сперанского"], 87),
  figure("Николай I", ["николай i", "николая i", "николай 1"], 88),
  figure("Александр II", ["александр ii", "александра ii", "александр 2"], 96),
  figure("Дмитрий Милютин", ["милютин", "милютина"], 78),
  figure("Александр III", ["александр iii", "александра iii", "александр 3"], 90),
  figure("Николай II", ["николай ii", "николая ii", "николай 2"], 94),
  figure("Сергей Витте", ["витте", "сергей витте"], 87),
  figure("Петр Столыпин", ["столыпин", "столыпина"], 91),
  figure("Владимир Ленин", ["ленин", "ленина", "в и ленин"], 98),
  figure("Георгий Плеханов", ["плеханов", "плеханова"], 84),
  figure("Георгий Гапон", ["гапон", "гапона"], 79),
  figure("Александр Керенский", ["керенский", "керенского"], 84),
  figure("Лев Троцкий", ["троцкий", "троцкого"], 86),
];

const EVENT_FIGURE_OVERRIDES = {
  4: [
    figure("Олег", ["олег", "олега", "вещий олег"], 90),
  ],
  10: [
    figure("Чингисхан", ["чингисхан", "чингисхана", "чигисхан", "чигисхана", "темучин"], 92),
    figure("Джэбэ", ["джебе", "джэбэ"], 84),
    figure("Субэдэй", ["субэдей", "субэдэя", "субэдэй", "субэдэя"], 84),
    figure("Мстислав Удатный", ["мстислав удатный", "мстислава удатного"], 78),
    figure("Мстислав Киевский", ["мстислав киевский", "мстислава киевского"], 72),
  ],
};

const MAP_RULES = [
  mapRule("константиноп|византи|царьград", "Константинополь", 41.0082, 28.9784, 10),
  mapRule("новгород", "Великий Новгород", 58.5215, 31.2755, 9),
  mapRule("киев", "Киев", 50.4501, 30.5234, 9),
  mapRule("хазар", "Нижнее Поволжье", 46.35, 47.99, 6),
  mapRule("любеч", "Любеч", 51.702, 30.664, 11),
  mapRule("москв", "Москва", 55.7558, 37.6173, 9),
  mapRule("калк", "Река Калка", 47.32, 37.64, 8),
  mapRule("невск|нева", "Нева", 59.953, 30.49, 10),
  mapRule("ледов|чудск", "Чудское озеро", 58.45, 27.55, 8),
  mapRule("куликов", "Куликово поле", 53.67, 38.65, 9),
  mapRule("грюнвальд", "Грюнвальд", 53.486, 20.094, 10),
  mapRule("угр", "Река Угра", 54.75, 35.21, 8),
  mapRule("казан", "Казань", 55.7963, 49.1088, 9),
  mapRule("астрахан", "Астрахань", 46.3497, 48.0408, 9),
  mapRule("ливон|нарв", "Нарва", 59.3797, 28.1791, 9),
  mapRule("сибир|ермак", "Сибирское ханство", 57.15, 65.53, 6),
  mapRule("нижн|ополчен", "Нижний Новгород", 56.2965, 43.9361, 10),
  mapRule("смолен", "Смоленск", 54.7826, 32.0453, 9),
  mapRule("петербург|петроград|кровав", "Санкт-Петербург", 59.9343, 30.3351, 10),
  mapRule("полтав", "Полтава", 49.5883, 34.5514, 9),
  mapRule("прут", "Прут", 47.16, 27.59, 8),
  mapRule("гангут", "Ханко", 59.82, 22.97, 9),
  mapRule("крым|севастоп", "Севастополь", 44.6167, 33.5254, 9),
  mapRule("чесм", "Чесме", 38.322, 26.302, 9),
  mapRule("измаил", "Измаил", 45.3503, 28.8378, 10),
  mapRule("аустерлиц", "Аустерлиц", 49.153, 16.876, 10),
  mapRule("тильзит", "Тильзит", 55.0839, 21.8781, 10),
  mapRule("финлянд", "Хельсинки", 60.1699, 24.9384, 8),
  mapRule("бородин", "Бородино", 55.529, 35.821, 10),
  mapRule("венск|вена", "Вена", 48.2082, 16.3738, 9),
  mapRule("перс|кавказ", "Кавказ", 42.98, 44.68, 6),
  mapRule("балкан|сан-стефан", "Балканы", 42.6977, 23.3219, 6),
  mapRule("порт-артур|маньчжур|япон", "Порт-Артур", 38.812, 121.246, 8),
];

let state = loadState();
let currentEvent = EVENTS.find((item) => item.id === state.currentId) || EVENTS[0] || null;

const dom = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  bindDom();
  bindEvents();
  renderTheme();
  renderEvent();
  renderLists();
  renderStats();
}

function bindDom() {
  [
    "statsPill",
    "backgroundButton",
    "eventCounter",
    "eventTitle",
    "eventDate",
    "answerForm",
    "centuryInput",
    "yearInput",
    "figureInput",
    "yearRow",
    "yearLabel",
    "hintCentury",
    "hintYear",
    "hintFigure",
    "centuryStatus",
    "yearStatus",
    "figureStatus",
    "togglePeople",
    "peoplePanel",
    "nextEvent",
    "randomEvent",
    "feedbackPanel",
    "unansweredList",
    "reviewList",
    "clearUnanswered",
    "clearReview",
    "videoButton",
    "referencePanel",
    "referenceTitle",
    "referenceText",
    "referencePeople",
    "mapTitle",
    "mapFrame",
    "mapLink",
    "imageTrack",
    "imageCounter",
    "prevImage",
    "nextImage",
    "factCard",
    "factCounter",
    "prevFact",
    "nextFact",
    "questionsBox",
    "videoDialog",
    "videoTitle",
    "videoFrame",
    "videoMessage",
    "closeVideo",
  ].forEach((id) => {
    dom[id] = document.getElementById(id);
  });
}

function bindEvents() {
  dom.answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    checkCurrentAnswer();
  });
  dom.hintCentury.addEventListener("click", () => showHint("century"));
  dom.hintYear.addEventListener("click", () => showHint("years"));
  dom.hintFigure.addEventListener("click", () => showHint("figure"));
  dom.togglePeople.addEventListener("click", togglePeoplePanel);
  dom.nextEvent.addEventListener("click", () => loadEvent(getNextEventId()));
  dom.randomEvent.addEventListener("click", () => loadEvent(getRandomEventId()));
  dom.backgroundButton.addEventListener("click", cycleTheme);
  dom.prevImage.addEventListener("click", () => moveImage(-1));
  dom.nextImage.addEventListener("click", () => moveImage(1));
  dom.prevFact.addEventListener("click", () => moveFact(-1));
  dom.nextFact.addEventListener("click", () => moveFact(1));
  dom.videoButton.addEventListener("click", openVideoReview);
  dom.closeVideo.addEventListener("click", closeVideoDialog);
  dom.videoDialog.addEventListener("close", stopReviewVideo);
  dom.videoDialog.addEventListener("cancel", stopReviewVideo);
  dom.clearUnanswered.addEventListener("click", () => clearList("unanswered"));
  dom.clearReview.addEventListener("click", () => clearList("review"));
  dom.unansweredList.addEventListener("click", handleStudyListClick);
  dom.reviewList.addEventListener("click", handleStudyListClick);
}

function renderEvent() {
  if (!currentEvent) {
    dom.eventTitle.textContent = "Нет данных";
    return;
  }

  const index = EVENTS.findIndex((item) => item.id === currentEvent.id);
  const expectedCentury = getCentury(currentEvent);
  const yearRequired = isYearRequired(currentEvent);

  dom.eventCounter.textContent = `Событие ${index + 1} из ${EVENTS.length}`;
  dom.eventTitle.textContent = currentEvent.title;
  dom.eventDate.textContent = state.referenceVisible ? currentEvent.date : "дата скрыта";
  dom.yearRow.classList.toggle("is-required", yearRequired);
  dom.yearLabel.innerHTML = yearRequired ? "Годы <span aria-hidden=\"true\">*</span>" : "Годы";

  dom.centuryInput.value = "";
  dom.yearInput.value = "";
  dom.figureInput.value = "";
  state.peopleVisible = false;
  state.imageIndex = 0;
  state.factIndex = 0;
  setFieldStatus("century", "", "");
  setFieldStatus("year", yearRequired ? "warn" : "", yearRequired ? "Дата этого события обязательна." : "");
  setFieldStatus("figure", "", "");
  dom.feedbackPanel.hidden = true;
  dom.referencePanel.hidden = !state.referenceVisible;

  if (expectedCentury) {
    dom.centuryInput.placeholder = `например: ${toRoman(expectedCentury)} или ${expectedCentury}`;
  }

  renderPeoplePanel();
  renderReference();
  saveState();
}

function checkCurrentAnswer() {
  if (!currentEvent) return;

  const centuryAnswer = dom.centuryInput.value.trim();
  const yearAnswer = dom.yearInput.value.trim();
  const figureAnswer = dom.figureInput.value.trim();
  const expectedCentury = getCentury(currentEvent);
  const yearRequired = isYearRequired(currentEvent);
  const figures = getFigures(currentEvent);
  const feedback = [];

  const centuryValue = parseCenturyAnswer(centuryAnswer);
  const centuryCorrect = centuryValue === expectedCentury;
  if (!centuryAnswer || !centuryCorrect) {
    addToStudyList("unanswered", currentEvent, "century", !centuryAnswer ? "нет ответа на обязательный век" : "ошибка в обязательном веке");
    setFieldStatus("century", "bad", `Правильно: ${formatCentury(expectedCentury)}.`);
    feedback.push(feedbackItem("bad", `Век: ${!centuryAnswer ? "нет ответа" : "ошибка"}. Правильно - ${formatCentury(expectedCentury)}.`));
  } else {
    setFieldStatus("century", "ok", "Верно.");
    feedback.push(feedbackItem("ok", `Век: верно - ${formatCentury(expectedCentury)}.`));
  }

  let yearCorrect = false;
  if (yearAnswer) {
    yearCorrect = checkYears(yearAnswer, currentEvent);
    if (yearCorrect) {
      setFieldStatus("year", "ok", "Верно.");
      feedback.push(feedbackItem("ok", `Годы: верно - ${currentEvent.date}.`));
    } else if (yearRequired) {
      addToStudyList("unanswered", currentEvent, "years", "ошибка в обязательной дате");
      setFieldStatus("year", "bad", `Правильно: ${currentEvent.date}.`);
      feedback.push(feedbackItem("bad", `Годы: ошибка. Правильно - ${currentEvent.date}.`));
    } else {
      addToStudyList("review", currentEvent, "years", "ошибка в дате");
      setFieldStatus("year", "warn", `Правильно: ${currentEvent.date}.`);
      feedback.push(feedbackItem("warn", `Годы: стоит повторить. Правильно - ${currentEvent.date}.`));
    }
  } else if (yearRequired) {
    addToStudyList("unanswered", currentEvent, "years", "нет ответа на обязательную дату");
    setFieldStatus("year", "bad", `Правильно: ${currentEvent.date}.`);
    feedback.push(feedbackItem("bad", `Годы: нет ответа. Правильно - ${currentEvent.date}.`));
  } else {
    setFieldStatus("year", "", "Поле не было обязательным.");
    feedback.push(feedbackItem("warn", `Годы: пропущено без штрафа. Дата - ${currentEvent.date}.`));
  }

  let figureCorrect = false;
  if (figureAnswer && figures.length) {
    figureCorrect = checkFigure(figureAnswer, figures);
    if (figureCorrect) {
      setFieldStatus("figure", "ok", "Верно.");
      feedback.push(feedbackItem("ok", `Деятель: ответ принят.`));
    } else {
      addToStudyList("review", currentEvent, "figure", "ошибка в историческом деятеле");
      setFieldStatus("figure", "warn", `Основной вариант: ${figures[0].name}.`);
      feedback.push(feedbackItem("warn", `Деятель: стоит повторить. Основной вариант - ${figures[0].name}.`));
    }
  } else if (figureAnswer && !figures.length) {
    setFieldStatus("figure", "", "Для события нет уверенного списка деятелей.");
    feedback.push(feedbackItem("warn", "Деятель: список для проверки не найден."));
  } else {
    setFieldStatus("figure", "", figures.length ? `Можно указать: ${figures[0].name}.` : "");
  }

  const allRequiredCorrect = centuryCorrect && (!yearRequired || yearCorrect);
  const optionalClean = (!yearAnswer || yearCorrect || yearRequired) && (!figureAnswer || figureCorrect || !figures.length);
  state.stats.attempts += 1;
  if (allRequiredCorrect && optionalClean) {
    state.stats.correct += 1;
  }

  state.referenceVisible = true;
  dom.referencePanel.hidden = false;
  renderFeedback(feedback);
  renderReference();
  renderLists();
  renderStats();
  saveState();
}

function showHint(field) {
  if (!currentEvent) return;

  if (field === "century") {
    const century = getCentury(currentEvent);
    dom.centuryInput.value = formatCentury(century);
    addToStudyList("unanswered", currentEvent, "century", "подсмотрен обязательный век");
    setFieldStatus("century", "warn", "Событие добавлено в неотвеченные.");
  }

  if (field === "years") {
    dom.yearInput.value = currentEvent.date;
    addToStudyList("review", currentEvent, "years", "подсмотрена дата");
    setFieldStatus("year", "warn", "Дата добавлена в повторение.");
  }

  if (field === "figure") {
    const figures = getFigures(currentEvent);
    dom.figureInput.value = figures[0]?.name || "";
    addToStudyList("review", currentEvent, "figure", "подсмотрен исторический деятель");
    setFieldStatus("figure", "warn", figures[0] ? "Деятель добавлен в повторение." : "Список деятелей не найден.");
  }

  state.referenceVisible = true;
  dom.referencePanel.hidden = false;
  renderReference();
  renderLists();
  renderStats();
  saveState();
}

function renderFeedback(items) {
  dom.feedbackPanel.hidden = false;
  dom.feedbackPanel.innerHTML = `<ul>${items.map((item) => `<li class="${item.type}">${escapeHtml(item.text)}</li>`).join("")}</ul>`;
}

function feedbackItem(type, text) {
  return { type, text };
}

function renderReference() {
  if (!currentEvent) return;

  const facts = currentEvent.facts.slice(0, 10);
  const figures = getFigures(currentEvent);
  const century = getCentury(currentEvent);
  const map = getEventMap(currentEvent);

  if (state.referenceVisible) {
    dom.eventDate.textContent = currentEvent.date;
  }
  dom.referenceTitle.textContent = currentEvent.title;
  dom.referenceText.textContent = `${currentEvent.date}, ${formatCentury(century)}. ${facts[0] || "Краткая справка будет расширена после добавления фактов."}`;
  dom.referencePeople.innerHTML = figures.length
    ? figures.slice(0, 8).map((item) => `<span class="chip">${escapeHtml(item.name)}</span>`).join("")
    : `<span class="chip">деятели не определены</span>`;

  dom.mapTitle.textContent = map.label;
  dom.mapFrame.src = buildMapEmbed(map);
  dom.mapLink.href = buildMapLink(map);

  renderImageCarousel();
  renderFactCarousel();
  renderQuestions();
}

function renderImageCarousel() {
  const slides = getIllustrations(currentEvent);
  state.imageIndex = wrapIndex(state.imageIndex || 0, slides.length);
  const slide = slides[state.imageIndex];
  dom.imageCounter.textContent = `${state.imageIndex + 1}/${slides.length}`;
  dom.imageTrack.innerHTML = `
    <article class="illustration-slide">
      <img class="visual-photo" src="${escapeHtml(slide.src)}" alt="${escapeHtml(slide.alt)}">
      <div class="slide-copy">
        <h4>${escapeHtml(slide.title)}</h4>
        <p>${escapeHtml(slide.caption)}</p>
      </div>
    </article>
  `;
}

function renderFactCarousel() {
  const facts = currentEvent.facts.slice(0, 10);
  if (!facts.length) {
    dom.factCounter.textContent = "0/0";
    dom.factCard.textContent = "Факты не добавлены.";
    return;
  }
  state.factIndex = wrapIndex(state.factIndex || 0, facts.length);
  dom.factCounter.textContent = `${state.factIndex + 1}/${facts.length}`;
  dom.factCard.textContent = facts[state.factIndex];
}

function renderQuestions() {
  const questions = currentEvent.questions.slice(0, 4);
  if (!questions.length) {
    dom.questionsBox.hidden = true;
    return;
  }
  dom.questionsBox.hidden = false;
  dom.questionsBox.innerHTML = `
    <h4>Вопросы для разбора</h4>
    <ol>${questions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>
  `;
}

function moveImage(delta) {
  const slides = getIllustrations(currentEvent);
  state.imageIndex = wrapIndex((state.imageIndex || 0) + delta, slides.length);
  renderImageCarousel();
  saveState();
}

function moveFact(delta) {
  const facts = currentEvent.facts.slice(0, 10);
  state.factIndex = wrapIndex((state.factIndex || 0) + delta, facts.length || 1);
  renderFactCarousel();
  saveState();
}

function togglePeoplePanel() {
  if (!state.peopleVisible && !state.referenceVisible && currentEvent) {
    addToStudyList("review", currentEvent, "figure", "открыт список деятелей");
    setFieldStatus("figure", "warn", "Список деятелей добавлен в повторение.");
    renderLists();
  }
  state.peopleVisible = !state.peopleVisible;
  renderPeoplePanel();
  saveState();
}

function renderPeoplePanel() {
  const figures = getFigures(currentEvent);
  dom.peoplePanel.hidden = !state.peopleVisible;
  if (!state.peopleVisible) return;
  dom.peoplePanel.innerHTML = figures.length
    ? `<div class="chip-row">${figures.map((item) => `<span class="chip">${escapeHtml(item.name)}</span>`).join("")}</div>`
    : `<p class="field-status">Для события нет уверенного списка деятелей.</p>`;
}

function renderLists() {
  renderStudyList("unanswered", dom.unansweredList, "Пока пусто");
  renderStudyList("review", dom.reviewList, "Пока пусто");
}

function renderStudyList(listName, container, emptyText) {
  const items = Object.entries(state[listName] || {}).sort((a, b) => b[1].time - a[1].time);
  container.classList.toggle("empty", items.length === 0);
  container.dataset.empty = emptyText;
  container.innerHTML = items.map(([key, item]) => `
    <li class="study-item">
      <button class="study-open" type="button" data-event-id="${item.id}">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(FIELD_LABELS[item.field] || item.field)} - ${escapeHtml(item.reason)}</span>
      </button>
      <button class="study-remove" type="button" data-list="${listName}" data-key="${escapeHtml(key)}" aria-label="Убрать">×</button>
    </li>
  `).join("");
}

function handleStudyListClick(event) {
  const remove = event.target.closest(".study-remove");
  if (remove) {
    const listName = remove.dataset.list;
    const key = remove.dataset.key;
    delete state[listName][key];
    renderLists();
    renderStats();
    saveState();
    return;
  }

  const open = event.target.closest(".study-open");
  if (open) {
    loadEvent(Number(open.dataset.eventId));
  }
}

function clearList(listName) {
  state[listName] = {};
  renderLists();
  renderStats();
  saveState();
}

function addToStudyList(listName, event, field, reason) {
  const key = `${event.id}:${field}`;
  state[listName][key] = {
    id: event.id,
    title: event.title,
    field,
    reason,
    time: Date.now(),
  };
}

function renderStats() {
  const unansweredCount = Object.keys(state.unanswered || {}).length;
  const reviewCount = Object.keys(state.review || {}).length;
  const attempts = state.stats.attempts || 0;
  const correct = state.stats.correct || 0;
  dom.statsPill.textContent = `${attempts} попыток, ${correct} верно, ${unansweredCount} без ответа, ${reviewCount} повторить`;
}

function openVideoReview() {
  if (!currentEvent) return;

  const used = state.videosUsed || 0;
  dom.videoTitle.textContent = `Видеоразбор: ${currentEvent.title}`;

  if (used >= FREE_VIDEO_LIMIT) {
    dom.videoFrame.innerHTML = `
      <div>
        <strong>Лимит бесплатных видеоразборов исчерпан</strong>
        <span>Доступно по подписке</span>
      </div>
    `;
    dom.videoMessage.textContent = "Для продолжения нужен доступ по подписке.";
  } else {
    state.videosUsed = used + 1;
    stopReviewVideo();
    dom.videoFrame.innerHTML = `
      <div>
        <strong>${escapeHtml(currentEvent.title)}</strong>
        <video class="review-video" src="${REVIEW_VIDEO_SRC}" controls autoplay playsinline></video>
      </div>
    `;
    dom.videoMessage.textContent = "Видеоразбор открыт.";
    const video = dom.videoFrame.querySelector("video");
    if (video) {
      video.volume = 1;
      video.currentTime = 0;
      video.play().catch(() => {});
    }
  }

  renderStats();
  saveState();
  if (typeof dom.videoDialog.showModal === "function") {
    dom.videoDialog.showModal();
  } else {
    dom.videoDialog.setAttribute("open", "open");
  }
}

function closeVideoDialog() {
  stopReviewVideo();
  if (typeof dom.videoDialog.close === "function") {
    dom.videoDialog.close();
  } else {
    dom.videoDialog.removeAttribute("open");
  }
}

function stopReviewVideo() {
  const video = dom.videoFrame?.querySelector("video");
  if (!video) return;
  video.pause();
  video.currentTime = 0;
  video.removeAttribute("src");
  video.load();
}

function loadEvent(id) {
  currentEvent = EVENTS.find((item) => item.id === id) || EVENTS[0] || null;
  state.currentId = currentEvent?.id || null;
  state.referenceVisible = false;
  renderEvent();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getNextEventId() {
  const index = EVENTS.findIndex((item) => item.id === currentEvent?.id);
  return EVENTS[(index + 1) % EVENTS.length].id;
}

function getRandomEventId() {
  if (EVENTS.length < 2) return currentEvent?.id;
  let next = currentEvent?.id;
  while (next === currentEvent?.id) {
    next = EVENTS[Math.floor(Math.random() * EVENTS.length)].id;
  }
  return next;
}

function cycleTheme() {
  state.themeIndex = ((state.themeIndex || 0) + 1) % THEMES.length;
  renderTheme();
  saveState();
}

function renderTheme() {
  document.body.dataset.theme = THEMES[state.themeIndex || 0];
}

function setFieldStatus(field, type, text) {
  const node = dom[`${field}Status`];
  if (!node) return;
  node.className = `field-status ${type || ""}`.trim();
  node.textContent = text;
}

function getCentury(event) {
  const year = extractYears(event.date)[0];
  if (!year) return null;
  return Math.floor((year - 1) / 100) + 1;
}

function parseCenturyAnswer(value) {
  const text = normalizeText(value);
  if (!text) return null;

  const romanMatch = text.match(/\b[ivxlcdm]+\b/i);
  if (romanMatch) {
    const romanValue = romanToNumber(romanMatch[0]);
    if (romanValue > 0 && romanValue < 40) return romanValue;
  }

  const numberMatch = text.match(/\b\d{1,2}\b/);
  if (numberMatch) {
    return Number(numberMatch[0]);
  }

  return Object.entries(CENTURY_WORDS).find(([word]) => text.includes(word))?.[1] || null;
}

function checkYears(answer, event) {
  const expected = unique(extractYears(event.date));
  const given = unique(extractYears(answer));
  if (!expected.length || !given.length) return false;
  return expected.every((year) => given.includes(year));
}

function isYearRequired(event) {
  return /[–—-]|,|\d{1,2}\.\d{1,2}\.|(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)/i.test(event.date);
}

function extractYears(text) {
  return Array.from(String(text || "").matchAll(/(?:^|[^\d])(\d{3,4})(?!\d)/g), (match) => Number(match[1]));
}

function formatCentury(value) {
  return `${toRoman(value)} век`;
}

function toRoman(value) {
  const numbers = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rest = Number(value) || 0;
  let result = "";
  numbers.forEach(([number, roman]) => {
    while (rest >= number) {
      result += roman;
      rest -= number;
    }
  });
  return result;
}

function romanToNumber(value) {
  const roman = String(value || "").toUpperCase();
  const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < roman.length; i += 1) {
    const current = map[roman[i]] || 0;
    const next = map[roman[i + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total;
}

function getFigures(event) {
  if (!event) return [];
  const titleText = normalizeText(event.title);
  const fullText = normalizeText([event.title, event.date, ...event.facts, ...event.questions].join(" "));
  const overrides = EVENT_FIGURE_OVERRIDES[event.id] || [];

  const known = FIGURE_RULES
    .map((rule) => {
      const aliases = unique([rule.name, ...rule.aliases]).map(normalizeText).filter(Boolean);
      let score = 0;
      aliases.forEach((alias) => {
        if (titleText.includes(alias)) score += 45;
        if (fullText.includes(alias)) score += 16;
      });
      return score > 0 ? { ...rule, score: score + rule.fame / 10 } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  return mergeFigures([
    ...overrides.map((item) => ({ ...item, score: item.fame + 100 })),
    ...known,
  ]).slice(0, 8);
}

function checkFigure(answer, figures) {
  const normalizedAnswer = normalizeText(answer);
  if (!normalizedAnswer) return false;

  return figures.some((item) => {
    const aliases = unique([item.name, ...item.aliases]).map(normalizeText).filter((alias) => alias.length > 2);
    return aliases.some((alias) => normalizedAnswer.includes(alias) || (normalizedAnswer.length > 3 && alias.includes(normalizedAnswer)));
  });
}

function mergeFigures(figures) {
  const byName = new Map();
  figures.forEach((item) => {
    const key = normalizeText(item.name);
    const existing = byName.get(key);
    if (!existing || item.score > existing.score) {
      byName.set(key, {
        ...item,
        aliases: unique([...(existing?.aliases || []), ...(item.aliases || [])]),
      });
    }
  });
  return Array.from(byName.values()).sort((a, b) => b.score - a.score);
}

function getEventMap(event) {
  const text = normalizeText([event.title, ...event.facts].join(" "));
  return MAP_RULES.find((rule) => rule.rx.test(text)) || {
    label: "Историческая Россия",
    lat: 55.7558,
    lon: 37.6173,
    zoom: 5,
  };
}

function buildMapEmbed(map) {
  const span = map.zoom >= 10 ? 0.18 : map.zoom >= 8 ? 0.65 : map.zoom >= 6 ? 2.4 : 6.2;
  const left = map.lon - span;
  const right = map.lon + span;
  const top = map.lat + span * 0.65;
  const bottom = map.lat - span * 0.65;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${map.lat}%2C${map.lon}`;
}

function buildMapLink(map) {
  return `https://www.openstreetmap.org/?mlat=${map.lat}&mlon=${map.lon}#map=${map.zoom}/${map.lat}/${map.lon}`;
}

function getIllustrations(event) {
  return Array.from({ length: 4 }, (_, index) => ({
      src: "assets/tulip-field.jpg?v=pink-20260502",
      alt: "Поле тюльпанов",
      title: `Поле нежно-розовых тюльпанов ${index + 1}`,
      caption: "Одна и та же фотография для всех четырех иллюстраций. Фото: Acediscovery, CC BY 4.0, Wikimedia Commons.",
    }));
}

function figure(name, aliases = [], fame = 50) {
  return { name, aliases, fame };
}

function mapRule(pattern, label, lat, lon, zoom) {
  return { rx: new RegExp(pattern, "i"), label, lat, lon, zoom };
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^0-9a-zа-я]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unique(items) {
  return Array.from(new Set(items));
}

function wrapIndex(index, length) {
  if (!length) return 0;
  return ((index % length) + length) % length;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function loadState() {
  const fallback = {
    currentId: EVENTS[0]?.id || null,
    unanswered: {},
    review: {},
    stats: { attempts: 0, correct: 0 },
    videosUsed: 0,
    themeIndex: 0,
    peopleVisible: false,
    referenceVisible: false,
    imageIndex: 0,
    factIndex: 0,
  };

  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return fallback;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Тренажер остается рабочим даже в браузерах, где file:// ограничивает localStorage.
  }
}
