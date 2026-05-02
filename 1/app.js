const DATA_FILES = {
  substances: "assets/data/substances.txt",
  physical: "assets/data/physical.txt",
  chemical: "assets/data/chemical.txt",
};

const CLASS_LABELS = {
  acid: "кислота",
  base: "основание",
  salt: "соль",
  binary: "бинарное соединение",
};

const MODEL_LIMIT = 30;
const BACKGROUND_STORAGE_KEY = "chemistryTrainerBackground";
const DEFAULT_BACKGROUND = "#f5f7f4";

const ATOM_COLORS = {
  H: "#f8faf9",
  C: "#2f3b35",
  O: "#e74d3d",
  N: "#3c6fd7",
  S: "#f2c84b",
  P: "#f18b37",
  F: "#8edc65",
  Cl: "#52b35d",
  Br: "#9d4d34",
  I: "#7c4ba2",
  Na: "#8b7cf6",
  K: "#9f6ce0",
  Li: "#d47f7f",
  Mg: "#69c7a1",
  Ca: "#62bf83",
  Ba: "#78b95f",
  Al: "#b8c0c4",
  Fe: "#d18455",
  Cu: "#c97943",
  Zn: "#9aa8c8",
  Pb: "#6d7787",
  Sn: "#a8b0b7",
  Ag: "#cfd7de",
  Au: "#e6b93e",
  Hg: "#9bb7cc",
  Ni: "#77b680",
  Co: "#5b77c7",
  Cr: "#8aa36f",
  Mn: "#b17cb7",
  Si: "#d9a064",
  B: "#e0a66f",
  Se: "#d88943",
  Te: "#8f8b55",
  As: "#a978b4",
};

const ATOM_RADII = {
  H: 12,
  C: 17,
  O: 16,
  N: 16,
  S: 19,
  P: 19,
  Cl: 18,
  Br: 19,
  I: 20,
  Na: 19,
  K: 21,
  Ca: 20,
  Ba: 22,
  Fe: 18,
  Cu: 18,
  Ag: 19,
  Au: 19,
};

const ROMAN = new Map([
  [1, "I"],
  [2, "II"],
  [3, "III"],
  [4, "IV"],
  [5, "V"],
  [6, "VI"],
  [7, "VII"],
  [8, "VIII"],
]);

const ROMAN_TO_NUMBER = new Map([...ROMAN.entries()].map(([number, roman]) => [roman, String(number)]));

const ELEMENT_NAMES = {
  H: { nominative: "водород", genitive: "водорода" },
  O: { nominative: "кислород", genitive: "кислорода" },
  N: { nominative: "азот", genitive: "азота" },
  F: { nominative: "фтор", genitive: "фтора" },
  Cl: { nominative: "хлор", genitive: "хлора" },
  Br: { nominative: "бром", genitive: "брома" },
  I: { nominative: "йод", genitive: "йода" },
  P: { nominative: "фосфор", genitive: "фосфора" },
  S: { nominative: "сера", genitive: "серы" },
  C: { nominative: "углерод", genitive: "углерода" },
  Si: { nominative: "кремний", genitive: "кремния" },
  Na: { nominative: "натрий", genitive: "натрия", fixed: 1 },
  K: { nominative: "калий", genitive: "калия", fixed: 1 },
  Li: { nominative: "литий", genitive: "лития", fixed: 1 },
  Mg: { nominative: "магний", genitive: "магния", fixed: 2 },
  Ca: { nominative: "кальций", genitive: "кальция", fixed: 2 },
  Ba: { nominative: "барий", genitive: "бария", fixed: 2 },
  Al: { nominative: "алюминий", genitive: "алюминия", fixed: 3 },
  Fe: { nominative: "железо", genitive: "железа", variable: true },
  Cu: { nominative: "медь", genitive: "меди", variable: true },
  Zn: { nominative: "цинк", genitive: "цинка", fixed: 2 },
  Pb: { nominative: "свинец", genitive: "свинца", variable: true },
  Sn: { nominative: "олово", genitive: "олова", variable: true },
  Ag: { nominative: "серебро", genitive: "серебра", fixed: 1 },
  Au: { nominative: "золото", genitive: "золота", variable: true },
  Hg: { nominative: "ртуть", genitive: "ртути", variable: true },
  Ni: { nominative: "никель", genitive: "никеля", variable: true },
  Co: { nominative: "кобальт", genitive: "кобальта", variable: true },
  Cr: { nominative: "хром", genitive: "хрома", variable: true },
  Mn: { nominative: "марганец", genitive: "марганца", variable: true },
  Se: { nominative: "селен", genitive: "селена" },
  Te: { nominative: "теллур", genitive: "теллура" },
  As: { nominative: "мышьяк", genitive: "мышьяка" },
  B: { nominative: "бор", genitive: "бора" },
  Be: { nominative: "бериллий", genitive: "бериллия", fixed: 2 },
  Sr: { nominative: "стронций", genitive: "стронция", fixed: 2 },
  Ra: { nominative: "радий", genitive: "радия", fixed: 2 },
  Cs: { nominative: "цезий", genitive: "цезия", fixed: 1 },
  Rb: { nominative: "рубидий", genitive: "рубидия", fixed: 1 },
  Tl: { nominative: "таллий", genitive: "таллия", variable: true },
  Bi: { nominative: "висмут", genitive: "висмута", variable: true },
  Sb: { nominative: "сурьма", genitive: "сурьмы", variable: true },
  Ga: { nominative: "галлий", genitive: "галлия", fixed: 3 },
  In: { nominative: "индий", genitive: "индия", fixed: 3 },
  Sc: { nominative: "скандий", genitive: "скандия", fixed: 3 },
};

const SIMPLE_NAMES = {
  H2: ["водород"],
  O2: ["кислород"],
  N2: ["азот"],
  F2: ["фтор"],
  Cl2: ["хлор"],
  Br2: ["бром"],
  I2: ["йод", "иод"],
  O3: ["озон"],
  P4: ["фосфор"],
  S8: ["сера"],
  C: ["углерод"],
  Si: ["кремний"],
  Na: ["натрий"],
  K: ["калий"],
  Li: ["литий"],
  Mg: ["магний"],
  Ca: ["кальций"],
  Ba: ["барий"],
  Al: ["алюминий"],
  Fe: ["железо"],
  Cu: ["медь"],
  Zn: ["цинк"],
  Pb: ["свинец"],
  Sn: ["олово"],
  Ag: ["серебро"],
  Au: ["золото"],
  Hg: ["ртуть"],
  Ni: ["никель"],
  Co: ["кобальт"],
  Cr: ["хром"],
};

const NAME_OVERRIDES = {
  H2O: ["вода", "оксид водорода"],
  CO2: ["оксид углерода(IV)", "диоксид углерода", "углекислый газ"],
  CO: ["оксид углерода(II)", "монооксид углерода", "угарный газ"],
  SO2: ["оксид серы(IV)", "диоксид серы", "сернистый газ"],
  SO3: ["оксид серы(VI)", "триоксид серы"],
  NO: ["оксид азота(II)", "монооксид азота"],
  NO2: ["оксид азота(IV)", "диоксид азота"],
  N2O: ["оксид азота(I)", "закись азота"],
  N2O5: ["оксид азота(V)", "пентаоксид диазота"],
  P2O5: ["оксид фосфора(V)", "пентаоксид дифосфора"],
  P2O3: ["оксид фосфора(III)"],
  SiO2: ["оксид кремния(IV)", "диоксид кремния", "кремнезём"],
  Fe3O4: ["оксид железа(II,III)", "железная окалина"],
  Cl2O: ["оксид хлора(I)"],
  Cl2O7: ["оксид хлора(VII)"],
  Br2O: ["оксид брома(I)"],
  I2O5: ["оксид йода(V)", "оксид иода(V)"],
  HCl: ["хлороводород", "хлорид водорода"],
  HBr: ["бромоводород", "бромид водорода"],
  HI: ["йодоводород", "иодоводород", "иодид водорода", "йодид водорода"],
  HF: ["фтороводород", "фторид водорода"],
  H2S: ["сероводород", "сульфид водорода"],
  H2Se: ["селеноводород", "селенид водорода"],
  H2Te: ["теллуроводород", "теллурид водорода"],
  NH3: ["аммиак", "нитрид водорода"],
  PH3: ["фосфин", "фосфид водорода"],
  AsH3: ["арсин", "арсенид водорода"],
  CH4: ["метан"],
  SiH4: ["силан"],
  B2H6: ["диборан"],
  H2SO4: ["серная кислота"],
  H2SO3: ["сернистая кислота"],
  HNO3: ["азотная кислота"],
  HNO2: ["азотистая кислота"],
  H3PO4: ["ортофосфорная кислота", "фосфорная кислота"],
  H3PO3: ["фосфористая кислота"],
  H2CO3: ["угольная кислота"],
  H2SiO3: ["кремниевая кислота"],
  HClO: ["хлорноватистая кислота"],
  HClO2: ["хлористая кислота"],
  HClO3: ["хлорноватая кислота"],
  HClO4: ["хлорная кислота"],
  HBrO: ["бромноватистая кислота"],
  HBrO3: ["бромноватая кислота"],
  HIO3: ["йодноватая кислота", "иодноватая кислота"],
  H2SeO4: ["селеновая кислота"],
  HMnO4: ["марганцовая кислота"],
  H2CrO4: ["хромовая кислота"],
  H2Cr2O7: ["дихромовая кислота"],
  H3AsO4: ["мышьяковая кислота"],
  H3AsO3: ["мышьяковистая кислота"],
  HCN: ["синильная кислота", "циановодородная кислота", "циановодород"],
  HSCN: ["родановодородная кислота", "тиоциановая кислота"],
  H3BO3: ["борная кислота"],
  CH3COOH: ["уксусная кислота", "этановая кислота"],
  HCOOH: ["муравьиная кислота", "метановая кислота"],
  C2H5COOH: ["пропионовая кислота", "пропановая кислота"],
  C6H5COOH: ["бензойная кислота"],
  H2C2O4: ["щавелевая кислота", "этандиовая кислота"],
  C6H8O7: ["лимонная кислота"],
  CH3COONa: ["ацетат натрия", "этаноат натрия"],
  CH3COOK: ["ацетат калия", "этаноат калия"],
  "(CH3COO)2Ca": ["ацетат кальция", "этаноат кальция"],
  "K3[Fe(CN)6]": ["гексацианоферрат(III) калия", "феррицианид калия", "красная кровяная соль"],
  "K4[Fe(CN)6]": ["гексацианоферрат(II) калия", "ферроцианид калия", "жёлтая кровяная соль"],
  "[Ag(NH3)2]Cl": ["хлорид диамминсеребра(I)", "хлорид диамминсеребра"],
  "Na[Al(OH)4]": ["тетрагидроксоалюминат натрия"],
  "K[Zn(OH)4]": ["тетрагидроксоцинкат калия"],
  MgNH4PO4: ["фосфат магния-аммония", "магний-аммоний фосфат"],
  C2H6: ["этан"],
  C3H8: ["пропан"],
  C4H10: ["бутан"],
  C2H4: ["этен", "этилен"],
  C3H6: ["пропен", "пропилен"],
  C4H8: ["бутен", "бутилен"],
  C2H2: ["этин", "ацетилен"],
  C3H4: ["пропин"],
  C6H6: ["бензол"],
  CH3OH: ["метанол", "метиловый спирт"],
  C2H5OH: ["этанол", "этиловый спирт"],
  C3H7OH: ["пропанол", "пропиловый спирт"],
  C6H5OH: ["фенол"],
  HCHO: ["метаналь", "формальдегид"],
  CH3CHO: ["этаналь", "ацетальдегид"],
  C6H12O6: ["глюкоза"],
  C12H22O11: ["сахароза"],
  "(C6H10O5)n": ["крахмал", "целлюлоза"],
  CH3NH2: ["метиламин"],
  C6H5NH2: ["анилин", "фениламин"],
};

const ANION_NAMES = [
  ["H2PO4", "дигидрофосфат"],
  ["HPO4", "гидрофосфат"],
  ["HSO4", "гидросульфат"],
  ["HCO3", "гидрокарбонат"],
  ["S2O3", "тиосульфат"],
  ["Cr2O7", "дихромат"],
  ["ClO4", "перхлорат"],
  ["ClO3", "хлорат"],
  ["BrO3", "бромат"],
  ["IO3", "йодат"],
  ["MnO4", "перманганат"],
  ["CrO4", "хромат"],
  ["SO4", "сульфат"],
  ["SO3", "сульфит"],
  ["NO3", "нитрат"],
  ["NO2", "нитрит"],
  ["CO3", "карбонат"],
  ["PO4", "фосфат"],
  ["SiO3", "силикат"],
  ["ClO", "гипохлорит"],
  ["CH3COO", "ацетат"],
  ["CN", "цианид"],
  ["SCN", "роданид"],
  ["Cl", "хлорид"],
  ["Br", "бромид"],
  ["I", "йодид"],
  ["F", "фторид"],
  ["S", "сульфид"],
  ["N", "нитрид"],
  ["C", "карбид"],
];

const ANION_ALIASES = {
  IO3: "иодат",
  I: "иодид",
};

const VARIABLE_CATIONS = new Set(["Fe", "Cu", "Pb", "Sn", "Hg", "Ni", "Co", "Cr", "Mn", "Au", "Tl", "Bi", "Sb"]);
const METAL_SYMBOLS = new Set(["Na", "K", "Li", "Mg", "Ca", "Ba", "Al", "Fe", "Cu", "Zn", "Pb", "Sn", "Ag", "Au", "Hg", "Ni", "Co", "Cr", "Mn", "Be", "Sr", "Ra", "Cs", "Rb", "Tl", "Bi", "Sb", "Ga", "In", "Sc"]);
const HALOGENS = new Set(["F", "Cl", "Br", "I"]);

const VALENCE_OVERRIDES = {
  Fe3O4: { Fe: ["2", "3"], O: ["2"] },
  H3PO3: { H: ["1"], P: ["3"], O: ["2"] },
  HSCN: { H: ["1"], S: ["2"], C: ["4"], N: ["3"] },
  CH3COOH: { C: ["4"], H: ["1"], O: ["2"] },
  HCOOH: { H: ["1"], C: ["4"], O: ["2"] },
  C2H5COOH: { C: ["4"], H: ["1"], O: ["2"] },
  C6H5COOH: { C: ["4"], H: ["1"], O: ["2"] },
  H2C2O4: { H: ["1"], C: ["4"], O: ["2"] },
  C6H8O7: { C: ["4"], H: ["1"], O: ["2"] },
  FeS2: { Fe: ["2"], S: ["1"] },
  CaC2: { Ca: ["2"], C: ["1"] },
  Na2S2O3: { Na: ["1"], S: ["2", "6"], O: ["2"] },
  "K3[Fe(CN)6]": { K: ["1"], Fe: ["3"], C: ["4"], N: ["3"] },
  "K4[Fe(CN)6]": { K: ["1"], Fe: ["2"], C: ["4"], N: ["3"] },
  "[Ag(NH3)2]Cl": { Ag: ["1"], N: ["3"], H: ["1"], Cl: ["1"] },
  "Na[Al(OH)4]": { Na: ["1"], Al: ["3"], O: ["2"], H: ["1"] },
  "K[Zn(OH)4]": { K: ["1"], Zn: ["2"], O: ["2"], H: ["1"] },
  MgNH4PO4: { Mg: ["2"], N: ["3"], H: ["1"], P: ["5"], O: ["2"] },
};

const ORGANIC_VALENCE = {
  H: ["1"],
  C: ["4"],
  O: ["2"],
  N: ["3"],
};

const state = {
  substances: [],
  available: [],
  current: null,
  currentIndex: 0,
  stats: {
    total: 0,
    kind: 0,
    class: 0,
    final: 0,
  },
  kindAnswered: false,
  classAnswered: false,
};

const dom = {
  loadingState: document.querySelector("#loadingState"),
  trainer: document.querySelector("#trainer"),
  formulaView: document.querySelector("#formulaView"),
  modelView: document.querySelector("#modelView"),
  modelCaption: document.querySelector("#modelCaption"),
  backgroundToggle: document.querySelector("#backgroundToggle"),
  backgroundMenu: document.querySelector("#backgroundMenu"),
  backgroundSwatches: [...document.querySelectorAll(".background-swatch")],
  progressBadge: document.querySelector("#progressBadge"),
  kindButtons: [...document.querySelectorAll("[data-kind]")],
  classButtons: [...document.querySelectorAll("[data-class]")],
  kindStatus: document.querySelector("#kindStatus"),
  classStatus: document.querySelector("#classStatus"),
  classStep: document.querySelector("#classStep"),
  answerForm: document.querySelector("#answerForm"),
  valenceStep: document.querySelector("#valenceStep"),
  valenceInputs: document.querySelector("#valenceInputs"),
  valenceStatus: document.querySelector("#valenceStatus"),
  nameInput: document.querySelector("#nameInput"),
  resultTitle: document.querySelector("#resultTitle"),
  resultBody: document.querySelector("#resultBody"),
  referenceSection: document.querySelector("#referenceSection"),
  referenceTitle: document.querySelector("#referenceTitle"),
  physicalList: document.querySelector("#physicalList"),
  chemicalList: document.querySelector("#chemicalList"),
  videoSection: document.querySelector("#videoSection"),
  youtubeLink: document.querySelector("#youtubeLink"),
  rutubeLink: document.querySelector("#rutubeLink"),
  chemicalYoutubeLink: document.querySelector("#chemicalYoutubeLink"),
  chemicalRutubeLink: document.querySelector("#chemicalRutubeLink"),
  nextTask: document.querySelector("#nextTask"),
  nextTaskTop: document.querySelector("#nextTaskTop"),
};

init();

async function init() {
  wireEvents();
  restoreBackgroundColor();

  try {
    const [substancesText, physicalText, chemicalText] = await Promise.all([
      fetchText(DATA_FILES.substances),
      fetchText(DATA_FILES.physical),
      fetchText(DATA_FILES.chemical),
    ]);

    const physical = parseNumberedBlocks(physicalText);
    const chemical = parseNumberedBlocks(chemicalText);

    state.substances = parseSubstances(substancesText).map((substance) => {
      const kind = substance.elements.length === 1 ? "simple" : "complex";
      const compoundClass = kind === "complex" ? deriveCompoundClass(substance) : null;
      return {
        ...substance,
        kind,
        compoundClass,
        physical: physical.get(substance.id) || [],
        chemical: chemical.get(substance.id) || [],
      };
    });

    state.available = state.substances.filter((substance) => {
      return substance.kind === "simple" || Boolean(substance.compoundClass);
    });

    dom.loadingState.classList.add("is-hidden");
    dom.trainer.classList.remove("is-hidden");
    pickTask();
  } catch (error) {
    dom.loadingState.textContent = "Не удалось загрузить данные тренажёра.";
    console.error(error);
  }
}

function wireEvents() {
  dom.kindButtons.forEach((button) => {
    button.addEventListener("click", () => answerKind(button.dataset.kind));
  });

  dom.classButtons.forEach((button) => {
    button.addEventListener("click", () => answerClass(button.dataset.class));
  });

  dom.answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitFinalAnswer();
  });

  dom.nextTask.addEventListener("click", pickTask);
  dom.nextTaskTop.addEventListener("click", pickTask);
  window.addEventListener("resize", debounce(fitFormulaToAvailableSpace, 80));

  dom.backgroundToggle.addEventListener("click", () => {
    const isOpen = !dom.backgroundMenu.classList.contains("is-hidden");
    setBackgroundMenuOpen(!isOpen);
  });

  dom.backgroundSwatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      applyBackgroundColor(swatch.dataset.bg);
      setBackgroundMenuOpen(false);
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".background-picker")) {
      setBackgroundMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setBackgroundMenuOpen(false);
    }
  });
}

function setBackgroundMenuOpen(open) {
  dom.backgroundMenu.classList.toggle("is-hidden", !open);
  dom.backgroundToggle.setAttribute("aria-expanded", String(open));
}

function applyBackgroundColor(color) {
  const selectedColor = color || DEFAULT_BACKGROUND;
  document.documentElement.style.setProperty("--bg", selectedColor);
  dom.backgroundSwatches.forEach((swatch) => {
    swatch.classList.toggle("is-selected", swatch.dataset.bg === selectedColor);
  });

  try {
    localStorage.setItem(BACKGROUND_STORAGE_KEY, selectedColor);
  } catch {
    // Цвет всё равно применён; сохранение может быть недоступно в приватном режиме.
  }
}

function restoreBackgroundColor() {
  let savedColor = DEFAULT_BACKGROUND;

  try {
    savedColor = localStorage.getItem(BACKGROUND_STORAGE_KEY) || DEFAULT_BACKGROUND;
  } catch {
    savedColor = DEFAULT_BACKGROUND;
  }

  applyBackgroundColor(savedColor);
}

async function fetchText(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Cannot load ${path}`);
  }

  return response.text();
}

function parseSubstances(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+)\.\s+\$(.+)\$$/);
      if (!match) return null;

      const latex = match[2];
      const formula = latexToPlain(latex);
      return {
        id: Number(match[1]),
        latex,
        formula,
        html: latexToHtml(latex),
        elements: distinctElements(formula),
      };
    })
    .filter(Boolean);
}

function parseNumberedBlocks(text) {
  const blocks = new Map();
  let current = null;
  let lines = [];

  text.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.trim();
    if (/^\d+$/.test(line)) {
      if (current !== null) {
        blocks.set(current, lines);
      }
      current = Number(line);
      lines = [];
      return;
    }

    if (line) {
      lines.push(line);
    }
  });

  if (current !== null) {
    blocks.set(current, lines);
  }

  return blocks;
}

function latexToPlain(latex) {
  return latex
    .replace(/_\{([^}]+)\}/g, "$1")
    .replace(/[{}$]/g, "");
}

function latexToHtml(latex) {
  return latex
    .replace(/_\{([^}]+)\}/g, "<sub>$1</sub>")
    .replace(/[{}$]/g, "");
}

function deriveCompoundClass(substance) {
  const { id, formula, elements } = substance;

  if (id >= 131 && id <= 160) return "acid";
  if (id >= 161 && id <= 190) return "base";
  if ((id >= 89 && id <= 130) || (id >= 191 && id <= 280)) return "salt";
  if (elements.length === 2) return "binary";
  if (/^C\d*H\d*(?:$|\d*$)/.test(formula) && elements.length === 2) return "binary";

  return null;
}

function pickTask() {
  if (!state.available.length) return;

  state.currentIndex = Math.floor(Math.random() * state.available.length);
  state.current = state.available[state.currentIndex];
  state.kindAnswered = false;
  state.classAnswered = false;
  state.stats.total += 1;

  resetUi();
  renderTask();
  updateProgress();
}

function resetUi() {
  [dom.kindStatus, dom.classStatus, dom.valenceStatus].forEach((node) => {
    node.textContent = "";
  });

  [...dom.kindButtons, ...dom.classButtons].forEach((button) => {
    button.disabled = false;
    button.classList.remove("is-correct", "is-wrong", "is-dimmed");
  });

  dom.classStep.classList.add("is-hidden");
  dom.answerForm.classList.add("is-hidden");
  dom.valenceStep.classList.add("is-hidden");
  dom.valenceInputs.replaceChildren();
  dom.nameInput.value = "";
  dom.nameInput.disabled = false;
  dom.answerForm.querySelector(".primary-button").disabled = false;
  dom.referenceSection.classList.add("is-hidden");
  dom.videoSection.classList.add("is-hidden");
  dom.resultTitle.textContent = "Ожидается выбор";
  dom.resultBody.innerHTML = "<p>Сначала определите, простое это вещество или сложное.</p>";
}

function renderTask() {
  dom.formulaView.innerHTML = state.current.html;
  renderMoleculeModel(state.current);
  fitFormulaToAvailableSpace();
  requestAnimationFrame(fitFormulaToAvailableSpace);
}

function fitFormulaToAvailableSpace() {
  if (!dom.formulaView || !dom.formulaView.isConnected) return;

  const maxSize = 82;
  const minSize = 32;
  const formula = dom.formulaView;

  formula.style.whiteSpace = "nowrap";
  formula.style.setProperty("--formula-size", `${maxSize}px`);

  const availableWidth = formula.clientWidth;
  if (!availableWidth) return;

  let size = maxSize;
  while (size > minSize && formula.scrollWidth > availableWidth) {
    size -= 2;
    formula.style.setProperty("--formula-size", `${size}px`);
  }

  if (formula.scrollWidth > availableWidth) {
    formula.style.whiteSpace = "normal";
  }
}

function debounce(callback, delay) {
  let timer = 0;
  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => callback(...args), delay);
  };
}

function renderMoleculeModel(substance) {
  const model = createMoleculeModel(substance);
  dom.modelView.innerHTML = model.svg;
  dom.modelCaption.textContent = model.caption;
}

function buildPhysicalVideoLinks(substance) {
  const name = getPrimaryName(substance);
  const label = `${name} ${formulaPlainText(substance.formula)}`;
  const query = `${name} ${substance.formula} внешний вид физические свойства демонстрация вещества`;

  return {
    label,
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    rutube: `https://rutube.ru/search/?query=${encodeURIComponent(query)}`,
  };
}

function buildChemicalVideoLinks(substance) {
  const name = getPrimaryName(substance);
  const label = `${name} ${formulaPlainText(substance.formula)}`;
  const query = `${name} ${substance.formula} химические свойства объяснение реакции демонстрация`;

  return {
    label,
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    rutube: `https://rutube.ru/search/?query=${encodeURIComponent(query)}`,
  };
}

function createMoleculeModel(substance) {
  const counts = parseFormulaCounts(substance.formula);
  const atoms = buildModelAtoms(counts);
  const positioned = positionModelAtoms(atoms);
  const bonds = buildModelBonds(positioned);
  const hiddenCount = Math.max(0, sumCounts(counts) - atoms.length);
  const formulaText = formulaPlainText(substance.formula);

  const gradients = positioned.map((atom, index) => atomGradient(substance.id, index, atom.symbol)).join("");
  const bondMarkup = bonds.map((bond) => {
    const first = positioned[bond.from];
    const second = positioned[bond.to];
    const depth = (first.z + second.z) / 2;
    const width = Math.max(4, 7 + depth / 60);
    return `<line x1="${first.px}" y1="${first.py}" x2="${second.px}" y2="${second.py}" stroke="rgba(80, 95, 88, 0.42)" stroke-width="${width.toFixed(2)}" stroke-linecap="round"/>`;
  }).join("");

  const atomMarkup = [...positioned]
    .sort((first, second) => first.z - second.z)
    .map((atom) => {
      const labelColor = atom.symbol === "H" || atom.symbol === "Ag" || atom.symbol === "Al" ? "#17211c" : "#ffffff";
      const textShadow = atom.symbol === "H" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.25)";
      return `
        <g>
          <circle cx="${atom.px}" cy="${atom.py}" r="${atom.radius}" fill="url(#atom-${substance.id}-${atom.modelIndex})" filter="url(#sphere-shadow)"/>
          <circle cx="${(atom.px - atom.radius * 0.28).toFixed(2)}" cy="${(atom.py - atom.radius * 0.34).toFixed(2)}" r="${(atom.radius * 0.24).toFixed(2)}" fill="rgba(255,255,255,0.45)"/>
          <text x="${atom.px}" y="${(atom.py + 4).toFixed(2)}" text-anchor="middle" font-size="${Math.max(10, atom.radius * 0.72).toFixed(1)}" font-weight="800" fill="${labelColor}" stroke="${textShadow}" stroke-width="0.8">${escapeHtml(atom.symbol)}</text>
        </g>
      `;
    })
    .join("");

  const hiddenMarkup = hiddenCount
    ? `<g><rect x="240" y="18" width="58" height="28" rx="8" fill="rgba(255,255,255,0.78)" stroke="rgba(35,131,91,0.22)"/><text x="269" y="37" text-anchor="middle" font-size="13" font-weight="800" fill="#617069">+${hiddenCount}</text></g>`
    : "";

  return {
    caption: hiddenCount ? `3D-модель: ${formulaText}, фрагмент` : `3D-модель: ${formulaText}`,
    svg: `
      <svg class="molecule-svg" viewBox="0 0 320 240" aria-hidden="true">
        <defs>
          <linearGradient id="model-bg-${substance.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#e3f1ea"/>
          </linearGradient>
          <filter id="sphere-shadow" x="-45%" y="-45%" width="190%" height="190%">
            <feDropShadow dx="0" dy="8" stdDeviation="5" flood-color="#20352b" flood-opacity="0.18"/>
          </filter>
          ${gradients}
        </defs>
        <rect x="0" y="0" width="320" height="240" rx="18" fill="url(#model-bg-${substance.id})"/>
        <ellipse cx="160" cy="198" rx="104" ry="18" fill="rgba(23,33,28,0.08)"/>
        ${bondMarkup}
        ${atomMarkup}
        ${hiddenMarkup}
      </svg>
    `,
  };
}

function buildModelAtoms(counts) {
  const entries = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((first, second) => modelElementScore(first[0]) - modelElementScore(second[0]) || second[1] - first[1]);

  const total = sumCounts(counts);
  const quotas = total > MODEL_LIMIT ? compactModelQuotas(entries, total) : entries.map(([, count]) => count);
  const atoms = [];

  entries.forEach(([symbol], entryIndex) => {
    const count = quotas[entryIndex] || 0;
    for (let index = 0; index < count; index += 1) {
      atoms.push({ symbol });
    }
  });

  return atoms.length ? atoms : [{ symbol: "?" }];
}

function compactModelQuotas(entries, total) {
  const base = entries.map(() => 1);
  const remainingSlots = Math.max(0, MODEL_LIMIT - entries.length);
  const remainingAtoms = Math.max(1, total - entries.length);
  const fractional = entries.map(([, count], index) => {
    const exact = ((count - 1) / remainingAtoms) * remainingSlots;
    base[index] += Math.floor(exact);
    return { index, rest: exact - Math.floor(exact), count };
  });

  while (base.reduce((sum, count) => sum + count, 0) < MODEL_LIMIT) {
    fractional
      .sort((first, second) => second.rest - first.rest || second.count - first.count)
      .some((item) => {
        if (base[item.index] >= entries[item.index][1]) return false;
        base[item.index] += 1;
        return true;
      });
  }

  return base;
}

function positionModelAtoms(atoms) {
  const width = 320;
  const height = 240;
  const center = { x: 0, y: -2, z: 22 };

  if (atoms.length === 1) {
    return [projectModelAtom({ ...atoms[0], x: 0, y: 0, z: 10, modelIndex: 0 }, width, height)];
  }

  if (atoms.length === 2) {
    return [
      projectModelAtom({ ...atoms[0], x: -45, y: 0, z: -7, modelIndex: 0 }, width, height),
      projectModelAtom({ ...atoms[1], x: 45, y: 0, z: 14, modelIndex: 1 }, width, height),
    ];
  }

  const centralIndex = chooseModelCenter(atoms);
  const placed = [];
  const outerAtoms = atoms
    .map((atom, index) => ({ ...atom, sourceIndex: index }))
    .filter((atom) => atom.sourceIndex !== centralIndex);

  placed[centralIndex] = { ...atoms[centralIndex], ...center, modelIndex: centralIndex, isCenter: true };

  outerAtoms.forEach((atom, index) => {
    const count = outerAtoms.length;
    const theta = index * 2.39996323;
    const layer = count <= 8 ? 0 : index % 3;
    const radius = count > 20 ? 74 : count > 10 ? 68 : 60;
    const z = -48 + (96 * (index + 0.5)) / count;
    const ring = Math.sqrt(Math.max(0.18, 1 - (z / 78) ** 2));
    placed[atom.sourceIndex] = {
      symbol: atom.symbol,
      x: Math.cos(theta) * radius * ring,
      y: Math.sin(theta) * radius * ring * 0.72 + (layer - 1) * 5,
      z,
      modelIndex: atom.sourceIndex,
    };
  });

  return placed.map((atom) => projectModelAtom(atom, width, height));
}

function projectModelAtom(atom, width, height) {
  const depthScale = 1 + atom.z / 250;
  const radius = (ATOM_RADII[atom.symbol] || 17) * depthScale;
  return {
    ...atom,
    radius: Number(Math.max(9, radius).toFixed(2)),
    px: Number((width / 2 + atom.x * depthScale).toFixed(2)),
    py: Number((height / 2 + atom.y * depthScale - atom.z * 0.18).toFixed(2)),
  };
}

function buildModelBonds(positioned) {
  if (positioned.length < 2) return [];
  if (positioned.length === 2) return [{ from: 0, to: 1 }];

  const center = positioned.findIndex((atom) => atom.isCenter);
  const centerIndex = center >= 0 ? center : 0;
  const bonds = positioned
    .map((atom, index) => ({ atom, index }))
    .filter(({ index }) => index !== centerIndex)
    .map(({ index }) => ({ from: centerIndex, to: index }));

  const outer = positioned
    .map((atom, index) => ({ atom, index }))
    .filter(({ index }) => index !== centerIndex)
    .sort((first, second) => Math.atan2(first.atom.py - 120, first.atom.px - 160) - Math.atan2(second.atom.py - 120, second.atom.px - 160));

  if (outer.length > 5) {
    for (let index = 0; index < outer.length; index += 3) {
      const first = outer[index];
      const second = outer[(index + 1) % outer.length];
      if (first && second) bonds.push({ from: first.index, to: second.index });
    }
  }

  return bonds;
}

function chooseModelCenter(atoms) {
  let bestIndex = 0;
  let bestScore = Infinity;
  atoms.forEach((atom, index) => {
    const score = modelElementScore(atom.symbol);
    if (score < bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return bestIndex;
}

function modelElementScore(symbol) {
  const priority = {
    C: 1,
    Si: 2,
    P: 3,
    S: 4,
    N: 5,
    B: 6,
    Fe: 7,
    Cr: 8,
    Mn: 9,
    Al: 10,
    Cu: 11,
    Zn: 12,
    Mg: 13,
    Ca: 14,
    Na: 15,
    K: 16,
    O: 40,
    H: 50,
  };
  return priority[symbol] || (HALOGENS.has(symbol) ? 42 : 25);
}

function atomGradient(substanceId, index, symbol) {
  const color = ATOM_COLORS[symbol] || "#8aa0a0";
  const dark = mixHex(color, "#000000", 0.28);
  return `
    <radialGradient id="atom-${substanceId}-${index}" cx="32%" cy="24%" r="72%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="34%" stop-color="${color}"/>
      <stop offset="100%" stop-color="${dark}"/>
    </radialGradient>
  `;
}

function sumCounts(counts) {
  return Object.values(counts).reduce((sum, count) => sum + count, 0);
}

function formulaPlainText(formula) {
  return formula.replace(/(\d+)/g, (_, digits) => toSubscriptDigits(digits));
}

function toSubscriptDigits(value) {
  const digits = {
    0: "₀",
    1: "₁",
    2: "₂",
    3: "₃",
    4: "₄",
    5: "₅",
    6: "₆",
    7: "₇",
    8: "₈",
    9: "₉",
  };
  return String(value).replace(/\d/g, (digit) => digits[digit]);
}

function mixHex(first, second, amount) {
  const left = hexToRgb(first);
  const right = hexToRgb(second);
  const mixed = left.map((channel, index) => Math.round(channel * (1 - amount) + right[index] * amount));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

function hexToRgb(value) {
  const hex = value.replace("#", "");
  return [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function updateProgress() {
  dom.progressBadge.textContent = `${state.stats.final} / ${state.stats.total}`;
}

function answerKind(selectedKind) {
  if (!state.current || state.kindAnswered) return;

  const correctKind = state.current.kind;
  const isCorrect = selectedKind === correctKind;
  state.kindAnswered = true;

  if (isCorrect) {
    state.stats.kind += 1;
  }

  dom.kindButtons.forEach((button) => {
    const isCorrectButton = button.dataset.kind === correctKind;
    const isSelected = button.dataset.kind === selectedKind;
    button.disabled = true;
    button.classList.toggle("is-correct", isCorrectButton);
    button.classList.toggle("is-wrong", isSelected && !isCorrect);
    button.classList.toggle("is-dimmed", !isCorrectButton);
  });

  dom.kindStatus.textContent = isCorrect ? "верно" : "неверно";

  if (!isCorrect) {
    showExpectedKind();
    return;
  }

  if (correctKind === "complex") {
    dom.classStep.classList.remove("is-hidden");
    dom.resultTitle.textContent = "Сложное вещество";
    dom.resultBody.innerHTML = "<p>Выберите класс вещества.</p>";
    return;
  }

  revealAnswerForm(false);
  dom.resultTitle.textContent = "Простое вещество";
  dom.resultBody.innerHTML = "<p>Введите наименование вещества.</p>";
}

function answerClass(selectedClass) {
  if (!state.current || state.classAnswered) return;

  const correctClass = state.current.compoundClass;
  const isCorrect = selectedClass === correctClass;
  state.classAnswered = true;

  if (isCorrect) {
    state.stats.class += 1;
  }

  dom.classButtons.forEach((button) => {
    const isCorrectButton = button.dataset.class === correctClass;
    const isSelected = button.dataset.class === selectedClass;
    button.disabled = true;
    button.classList.toggle("is-correct", isCorrectButton);
    button.classList.toggle("is-wrong", isSelected && !isCorrect);
    button.classList.toggle("is-dimmed", !isCorrectButton);
  });

  dom.classStatus.textContent = isCorrect ? "верно" : "неверно";

  if (!isCorrect) {
    showExpectedClass();
    return;
  }

  revealAnswerForm(true);
  dom.resultTitle.textContent = CLASS_LABELS[correctClass];
  dom.resultBody.innerHTML = "<p>Укажите валентности и наименование вещества.</p>";
}

function revealAnswerForm(withValences) {
  dom.answerForm.classList.remove("is-hidden");
  if (withValences) {
    renderValenceInputs();
    dom.valenceStep.classList.remove("is-hidden");
  }
  dom.nameInput.focus();
}

function renderValenceInputs() {
  const expected = getExpectedValences(state.current);
  const fragment = document.createDocumentFragment();

  state.current.elements.forEach((element) => {
    const label = document.createElement("label");
    label.className = "valence-item";
    label.dataset.element = element;
    label.innerHTML = `
      <span><strong class="element-token">${element}</strong></span>
      <input inputmode="text" autocomplete="off" aria-label="Валентность ${element}" placeholder="${placeholderForValence(expected[element])}">
    `;
    fragment.append(label);
  });

  dom.valenceInputs.replaceChildren(fragment);
}

function placeholderForValence(expected) {
  return Array.isArray(expected) && expected.length > 1 ? "например: 2, 3" : "например: 2";
}

function submitFinalAnswer() {
  if (!state.current) return;

  const needsValences = state.current.kind === "complex";
  const valenceResult = needsValences ? checkValences() : { ok: true, details: [] };
  const nameResult = checkName(dom.nameInput.value, state.current);
  const allCorrect = valenceResult.ok && nameResult.ok;

  if (allCorrect) {
    state.stats.final += 1;
  }

  dom.nameInput.disabled = true;
  dom.answerForm.querySelector(".primary-button").disabled = true;
  dom.valenceStatus.textContent = needsValences ? (valenceResult.ok ? "верно" : "есть ошибки") : "";

  renderResult(allCorrect, valenceResult, nameResult);
  renderReference();
  renderVideoLinks();
  updateProgress();
}

function checkValences() {
  const expected = getExpectedValences(state.current);
  const details = [];
  let ok = true;

  [...dom.valenceInputs.querySelectorAll(".valence-item")].forEach((item) => {
    const element = item.dataset.element;
    const input = item.querySelector("input");
    const actual = normalizeValenceList(input.value);
    const correct = normalizeValenceList((expected[element] || []).join(","));
    const isCorrect = sameSet(actual, correct);

    item.classList.toggle("is-ok", isCorrect);
    item.classList.toggle("is-bad", !isCorrect);
    input.disabled = true;

    if (!isCorrect) ok = false;
    details.push({
      element,
      actual: input.value.trim(),
      expected: (expected[element] || ["-"]).join(", "),
      ok: isCorrect,
    });
  });

  return { ok, details };
}

function checkName(value, substance) {
  const accepted = getAcceptedNames(substance);
  const normalizedValue = normalizeName(value);
  const normalizedAccepted = accepted.map(normalizeName);

  return {
    ok: normalizedAccepted.includes(normalizedValue),
    actual: value.trim(),
    accepted,
  };
}

function renderResult(allCorrect, valenceResult, nameResult) {
  const primaryName = getPrimaryName(state.current);
  const classLine = state.current.kind === "simple"
    ? "простое вещество"
    : `сложное вещество, ${CLASS_LABELS[state.current.compoundClass]}`;

  dom.resultTitle.textContent = allCorrect ? "Ответ принят" : "Ответ разобран";

  const valenceHtml = state.current.kind === "complex"
    ? `
      <div class="answer-line">
        <strong>Валентности:</strong>
        <span>${valenceResult.details.map((item) => `${item.element}: ${item.expected}`).join("; ")}</span>
      </div>
    `
    : "";

  dom.resultBody.innerHTML = `
    <p class="answer-mark ${allCorrect ? "" : "is-bad"}">${allCorrect ? "Верно" : "Нужно поправить"}</p>
    <div class="answer-line">
      <strong>Классификация:</strong>
      <span>${classLine}</span>
    </div>
    ${valenceHtml}
    <div class="answer-line">
      <strong>Название:</strong>
      <span>${escapeHtml(primaryName)}</span>
    </div>
    ${nameResult.ok ? "" : `<p>Также принимается: ${nameResult.accepted.slice(1, 4).map(escapeHtml).join(", ") || escapeHtml(primaryName)}.</p>`}
  `;
}

function renderReference() {
  const name = getPrimaryName(state.current);
  dom.referenceTitle.innerHTML = `${state.current.html} — ${escapeHtml(name)}`;
  fillList(dom.physicalList, state.current.physical);
  fillChemicalList(dom.chemicalList, state.current.chemical, state.current);
  dom.referenceSection.classList.remove("is-hidden");
}

function renderVideoLinks() {
  const physicalLinks = buildPhysicalVideoLinks(state.current);
  const chemicalLinks = buildChemicalVideoLinks(state.current);

  dom.youtubeLink.href = physicalLinks.youtube;
  dom.rutubeLink.href = physicalLinks.rutube;
  dom.chemicalYoutubeLink.href = chemicalLinks.youtube;
  dom.chemicalRutubeLink.href = chemicalLinks.rutube;
  dom.youtubeLink.setAttribute("aria-label", `Найти видео о физических свойствах: ${physicalLinks.label}`);
  dom.rutubeLink.setAttribute("aria-label", `Найти видео о физических свойствах: ${physicalLinks.label}`);
  dom.chemicalYoutubeLink.setAttribute("aria-label", `Найти объяснение химических свойств: ${chemicalLinks.label}`);
  dom.chemicalRutubeLink.setAttribute("aria-label", `Найти объяснение химических свойств: ${chemicalLinks.label}`);
  dom.videoSection.classList.remove("is-hidden");
}

function fillList(target, lines) {
  target.replaceChildren();

  const fragment = document.createDocumentFragment();
  lines.forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    fragment.append(li);
  });

  if (!lines.length) {
    const li = document.createElement("li");
    li.textContent = "Нет данных";
    fragment.append(li);
  }

  target.append(fragment);
}

function fillChemicalList(target, lines, substance) {
  target.replaceChildren();

  const fragment = document.createDocumentFragment();
  lines.forEach((line) => {
    const li = document.createElement("li");
    li.className = "chemical-reaction";

    const equation = document.createElement("span");
    equation.className = "reaction-equation";
    equation.textContent = line;

    const conditions = document.createElement("span");
    conditions.className = "reaction-conditions";
    conditions.innerHTML = `<strong>Условия:</strong> ${escapeHtml(getReactionConditions(line, substance).join("; "))}`;

    li.append(equation, conditions);
    fragment.append(li);
  });

  if (!lines.length) {
    const li = document.createElement("li");
    li.textContent = "Нет данных";
    fragment.append(li);
  }

  target.append(fragment);
}

function getReactionConditions(line, substance = null) {
  const text = normalizeReactionText(line);
  const lower = text.toLowerCase();
  const left = text.split(/[→⇌]/)[0] || text;
  const conditions = [];

  if (/\(конц\.\)/i.test(lower)) {
    conditions.push("высокая концентрация реагента, отмеченного как «конц.»");
  }

  if (/\(разб\.\)/i.test(lower)) {
    conditions.push("разбавленный реагент, отмеченный как «разб.»");
  }

  if (/\(гор\.\)/i.test(lower)) {
    conditions.push("нагревание или горячий реагент");
  }

  if (/расплав/i.test(lower)) {
    conditions.push("нагревание до расплава");
  }

  if (needsUltraviolet(text, substance)) {
    conditions.push("ультрафиолетовое облучение");
  }

  if (needsHeating(text, substance)) {
    conditions.push("нагревание");
  }

  if (needsPressure(text, substance)) {
    conditions.push("повышенное давление");
  }

  if (needsExcessBase(left, text)) {
    conditions.push("высокая концентрация или избыток щёлочи");
  }

  const unique = [...new Set(conditions)];
  return unique.length ? unique : ["специальные условия не требуются"];
}

function normalizeReactionText(line) {
  return line
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => "₀₁₂₃₄₅₆₇₈₉".indexOf(digit))
    .replace(/ₙ/g, "n")
    .replace(/½/g, "1/2")
    .replace(/\s+/g, " ")
    .trim();
}

function needsUltraviolet(text, substance) {
  const normalized = compactReactionText(text);
  const left = normalized.split(/[→⇌]/)[0] || normalized;
  const id = substance?.id || 0;

  if (hasReactant(left, "H2") && hasReactant(left, "Cl2")) return true;
  if (hasReactant(left, "CO") && hasReactant(left, "Cl2")) return true;
  if (id >= 281 && id <= 283 && hasReactant(left, "Cl2")) return true;
  if (/2O3→3O2/.test(normalized)) return true;

  return false;
}

function needsHeating(text, substance) {
  const normalized = compactReactionText(text);
  const left = normalized.split(/[→⇌]/)[0] || normalized;
  const right = normalized.split(/[→⇌]/)[1] || "";
  const reactants = left.split("+").filter(Boolean);
  const id = substance?.id || 0;

  if (/\(гор\.\)|расплав/i.test(text)) return false;
  if (hasReactant(left, "O2")) return true;
  if (hasReactant(left, "N2") && hasReactant(left, "O2")) return true;
  if (/H2\+Br2|Br2\+H2|H2\+I2|I2\+H2/.test(normalized)) return true;
  if (/N2\+3H2|3H2\+N2|2SO2\+O2|O2\+2SO2/.test(left)) return true;
  if (hasReactant(left, "N2") && reactants.some((token) => ["Mg", "Ca", "Li", "Al"].includes(stripReactionCoefficient(token)))) return true;
  if (/SiO2\+|CaO\+SiO2|SiO2\+2NaOH|SiO2\+Na2CO3/.test(normalized)) return true;
  if (/CuO\+H2|H2\+CuO|CuO\+CO|CO\+CuO|Fe2O3\+2Al|Al\+Fe2O3/.test(normalized)) return true;
  if (/\+H2→/.test(normalized) && hasOrganicCarbon(left)) return true;
  if (/\+H2O→/.test(normalized) && id >= 284 && id <= 288) return true;
  if (id >= 281 && id <= 283 && reactants.length === 1) return true;
  if (reactants.length === 1 && right.includes("+") && !isBiochemicalDecomposition(normalized)) return true;
  if (hasHalogenReactant(left) && !hasOrganicCarbon(left) && !needsUltraviolet(text, substance) && !isAqueousHalogenExchange(normalized)) return true;

  return false;
}

function needsPressure(text, substance) {
  const normalized = compactReactionText(text);
  const left = normalized.split(/[→⇌]/)[0] || normalized;
  const id = substance?.id || 0;

  if (/N2\+3H2|3H2\+N2/.test(left)) return true;
  if (/2SO2\+O2|O2\+2SO2/.test(left)) return true;
  if (/2NO2⇌N2O4/.test(normalized)) return true;
  if (/\+H2→/.test(normalized) && hasOrganicCarbon(normalized)) return true;
  if (/\+H2O→/.test(normalized) && id >= 284 && id <= 288) return true;

  return false;
}

function needsExcessBase(left, text) {
  const normalized = compactReactionText(text);
  if (!/NaOH|KOH|LiOH/.test(left)) return false;
  return /Al\(OH\)4|Zn\(OH\)4|NaAlO2|Na2ZnO2|Na2Pb\(OH\)4|Na2SnO3|Na2SiO3|KZn\(OH\)4/.test(normalized);
}

function compactReactionText(text) {
  return normalizeReactionText(text)
    .replace(/\((конц|разб|гор)\.\)/gi, "")
    .replace(/\(медленно\)/gi, "")
    .replace(/\s+/g, "")
    .replace(/↓|↑/g, "");
}

function hasOrganicCarbon(text) {
  return /C\d*H|CH\d|C6H6|HCHO|CH3|C2H|C3H|C4H|C6H/.test(text) && !/CO2|CO\+|CO→|COCl2|CO3/.test(text);
}

function isBiochemicalDecomposition(text) {
  return /C6H12O6→2C2H5OH\+2CO2/.test(text);
}

function isAqueousHalogenExchange(text) {
  return /NaCl|KCl|NaBr|KBr|KI|NaI|AgNO3|BaCl2|CaCl2|HCl→|HCl\+/.test(text);
}

function hasReactant(left, formula) {
  return left.split("+").some((token) => stripReactionCoefficient(token) === formula);
}

function hasHalogenReactant(left) {
  return ["F2", "Cl2", "Br2", "I2"].some((formula) => hasReactant(left, formula));
}

function stripReactionCoefficient(token) {
  return token.replace(/^\d+(?:\/\d+)?/, "");
}

function showExpectedKind() {
  const classLine = state.current.kind === "simple" ? "простое вещество" : "сложное вещество";
  dom.resultTitle.textContent = "Правильный выбор";
  dom.resultBody.innerHTML = `<p>${state.current.html} — ${classLine}.</p><p>Справочная информация раскрыта ниже.</p>`;
  renderReference();
  renderVideoLinks();
}

function showExpectedClass() {
  dom.resultTitle.textContent = "Правильный класс";
  dom.resultBody.innerHTML = `<p>${state.current.html} — ${CLASS_LABELS[state.current.compoundClass]}.</p><p>Справочная информация раскрыта ниже.</p>`;
  renderReference();
  renderVideoLinks();
}

function getAcceptedNames(substance) {
  const names = SIMPLE_NAMES[substance.formula] || NAME_OVERRIDES[substance.formula] || [generateName(substance)];
  const generated = generateName(substance);
  const full = [...names, generated].filter(Boolean);

  return [...new Set(full.flatMap((name) => {
    const variants = [name];
    variants.push(name.replace(/йод/g, "иод"));
    variants.push(name.replace(/иод/g, "йод"));
    variants.push(name.replace(/\((I|II|III|IV|V|VI|VII|VIII)\)/g, " $1"));
    variants.push(name.replace(/\((I|II|III|IV|V|VI|VII|VIII)\)/g, ""));
    return variants;
  }))];
}

function getPrimaryName(substance) {
  return (SIMPLE_NAMES[substance.formula] || NAME_OVERRIDES[substance.formula] || [generateName(substance)])[0];
}

function generateName(substance) {
  if (substance.kind === "simple") {
    return SIMPLE_NAMES[substance.formula]?.[0] || substance.formula;
  }

  if (substance.compoundClass === "base") {
    return baseName(substance);
  }

  if (substance.compoundClass === "salt") {
    return saltName(substance);
  }

  if (substance.formula.includes("O") && substance.elements.length === 2) {
    return oxideName(substance);
  }

  return binaryName(substance);
}

function baseName(substance) {
  const cation = firstMetalOrAmmonium(substance.formula);
  if (!cation) return `гидроксид ${substance.formula}`;

  const valences = getExpectedValences(substance);
  return `гидроксид ${formatCation(cation, valences[cation])}`;
}

function saltName(substance) {
  if (substance.formula === "K2MnO4") {
    return "манганат калия";
  }

  const anion = ANION_NAMES.find(([token]) => substance.formula.includes(token));
  const cation = firstMetalOrAmmonium(substance.formula);
  if (!anion || !cation) return substance.formula;

  const valences = getExpectedValences(substance);
  const [, anionName] = anion;
  return `${anionName} ${formatCation(cation, valences[cation])}`;
}

function oxideName(substance) {
  const other = substance.elements.find((element) => element !== "O");
  const valence = getExpectedValences(substance)[other]?.[0];
  return `оксид ${elementGenitive(other)}${romanSuffix(other, valence, true)}`;
}

function binaryName(substance) {
  const elements = substance.elements;
  const anion = chooseBinaryAnion(elements);
  const cation = elements.find((element) => element !== anion) || elements[0];
  const valence = getExpectedValences(substance)[cation]?.[0];
  return `${binaryAnionName(anion)} ${elementGenitive(cation)}${romanSuffix(cation, valence)}`;
}

function firstMetalOrAmmonium(formula) {
  if (formula.includes("NH4") && formula.startsWith("(NH4)")) return "NH4";
  if (formula === "NH4NO3" || formula === "NH4Cl" || formula === "NH4OH") return "NH4";

  const firstElement = formula.match(/[A-Z][a-z]?/)?.[0];
  if (firstElement && METAL_SYMBOLS.has(firstElement)) return firstElement;

  const lastElement = [...formula.matchAll(/[A-Z][a-z]?/g)].map((match) => match[0]).at(-1);
  if (lastElement && METAL_SYMBOLS.has(lastElement)) return lastElement;

  return null;
}

function formatCation(symbol, valences = []) {
  if (symbol === "NH4") return "аммония";
  const base = elementGenitive(symbol);
  const valence = Array.isArray(valences) ? valences[0] : valences;
  return `${base}${romanSuffix(symbol, valence)}`;
}

function romanSuffix(symbol, valence, force = false) {
  const number = Number(valence);
  if (!number || !ROMAN.has(number)) return "";
  if (!force && !VARIABLE_CATIONS.has(symbol)) return "";
  return `(${ROMAN.get(number)})`;
}

function elementGenitive(symbol) {
  return ELEMENT_NAMES[symbol]?.genitive || symbol;
}

function chooseBinaryAnion(elements) {
  const priority = ["F", "Cl", "Br", "I", "O", "S", "Se", "Te", "N", "P", "C", "H"];
  return priority.find((element) => elements.includes(element)) || elements.at(-1);
}

function binaryAnionName(symbol) {
  const names = {
    F: "фторид",
    Cl: "хлорид",
    Br: "бромид",
    I: "йодид",
    O: "оксид",
    S: "сульфид",
    Se: "селенид",
    Te: "теллурид",
    N: "нитрид",
    P: "фосфид",
    C: "карбид",
    H: "гидрид",
  };
  return names[symbol] || symbol;
}

function getExpectedValences(substance) {
  if (VALENCE_OVERRIDES[substance.formula]) {
    return VALENCE_OVERRIDES[substance.formula];
  }

  if (substance.id >= 281) {
    return mapByElements(substance.elements, ORGANIC_VALENCE);
  }

  if (substance.compoundClass === "base") {
    return baseValences(substance);
  }

  if (substance.compoundClass === "acid") {
    return acidValences(substance);
  }

  if (substance.compoundClass === "salt") {
    return saltValences(substance);
  }

  return binaryValences(substance);
}

function baseValences(substance) {
  const counts = parseFormulaCounts(substance.formula);
  const result = defaultValences(substance.elements);
  result.O = ["2"];
  result.H = ["1"];

  const cation = firstMetalOrAmmonium(substance.formula);
  if (cation && cation !== "NH4") {
    const ohCount = counts.O || 1;
    const cationCount = counts[cation] || 1;
    result[cation] = [formatNumber(ohCount / cationCount)];
  }

  if (cation === "NH4") {
    result.N = ["3"];
  }

  return result;
}

function acidValences(substance) {
  const result = defaultValences(substance.elements);
  result.H = ["1"];
  if (substance.elements.includes("O")) result.O = ["2"];

  const central = acidCentralElement(substance);
  if (central) {
    const counts = parseFormulaCounts(substance.formula);
    const total = (counts.O || 0) * 2 - (counts.H || 0);
    const centralCount = counts[central] || 1;
    result[central] = [formatNumber(total / centralCount)];
  }

  return result;
}

function acidCentralElement(substance) {
  return substance.elements.find((element) => !["H", "O"].includes(element)) || null;
}

function saltValences(substance) {
  const result = defaultValences(substance.elements);
  const counts = parseFormulaCounts(substance.formula);

  if (substance.elements.includes("O")) result.O = ["2"];
  if (substance.elements.includes("H")) result.H = ["1"];

  const known = knownCationCharge(substance.formula);
  Object.entries(known).forEach(([symbol, valence]) => {
    result[symbol] = [String(valence)];
  });

  const oxyanion = detectOxyanion(substance.formula);
  if (oxyanion) {
    const { central, valence } = oxyanion;
    result[central] = Array.isArray(valence) ? valence.map(String) : [String(valence)];
  }

  if (!substance.elements.includes("O")) {
    return binaryValences(substance, result);
  }

  return result;
}

function detectOxyanion(formula) {
  const entries = [
    ["S2O3", { central: "S", valence: ["2", "6"] }],
    ["Cr2O7", { central: "Cr", valence: 6 }],
    ["MnO4", { central: "Mn", valence: formula === "K2MnO4" ? 6 : 7 }],
    ["ClO4", { central: "Cl", valence: 7 }],
    ["ClO3", { central: "Cl", valence: 5 }],
    ["ClO", { central: "Cl", valence: 1 }],
    ["BrO3", { central: "Br", valence: 5 }],
    ["IO3", { central: "I", valence: 5 }],
    ["CrO4", { central: "Cr", valence: 6 }],
    ["SO4", { central: "S", valence: 6 }],
    ["SO3", { central: "S", valence: 4 }],
    ["NO3", { central: "N", valence: 5 }],
    ["NO2", { central: "N", valence: 3 }],
    ["CO3", { central: "C", valence: 4 }],
    ["PO4", { central: "P", valence: 5 }],
    ["SiO3", { central: "Si", valence: 4 }],
    ["CH3COO", { central: "C", valence: 4 }],
  ];

  return entries.find(([token]) => formula.includes(token))?.[1] || null;
}

function knownCationCharge(formula) {
  const result = {};
  if (formula.includes("NH4")) result.N = 3;

  const cation = firstMetalOrAmmonium(formula);
  if (!cation || cation === "NH4") return result;

  const element = ELEMENT_NAMES[cation];
  if (element?.fixed) {
    result[cation] = element.fixed;
    return result;
  }

  const counts = parseFormulaCounts(formula);
  const anionCharge = estimateAnionCharge(formula);
  const cationCount = counts[cation] || 1;
  if (anionCharge) {
    result[cation] = Math.abs(anionCharge / cationCount);
  }

  return result;
}

function estimateAnionCharge(formula) {
  const charges = [
    ["H2PO4", -1],
    ["HPO4", -2],
    ["HSO4", -1],
    ["HCO3", -1],
    ["S2O3", -2],
    ["Cr2O7", -2],
    ["SO4", -2],
    ["SO3", -2],
    ["NO3", -1],
    ["NO2", -1],
    ["CO3", -2],
    ["PO4", -3],
    ["SiO3", -2],
    ["MnO4", formula === "K2MnO4" ? -2 : -1],
    ["CrO4", -2],
    ["ClO4", -1],
    ["ClO3", -1],
    ["ClO", -1],
    ["BrO3", -1],
    ["IO3", -1],
    ["CH3COO", -1],
  ];

  const match = charges.find(([token]) => formula.includes(token));
  if (!match) return null;

  const [token, charge] = match;
  const groupMatch = formula.match(new RegExp(`\\(${escapeRegExp(token)}\\)(\\d+)`));
  const multiplier = groupMatch ? Number(groupMatch[1]) : countTokenOccurrences(formula, token);
  return charge * Math.max(1, multiplier);
}

function countTokenOccurrences(formula, token) {
  return formula.split(token).length - 1 || 1;
}

function binaryValences(substance, seed = null) {
  const result = seed ? { ...seed } : defaultValences(substance.elements);
  const counts = parseFormulaCounts(substance.formula);
  const elements = substance.elements;

  if (elements.includes("O") && elements.length === 2) {
    const other = elements.find((element) => element !== "O");
    result.O = ["2"];
    result[other] = [formatNumber((counts.O * 2) / counts[other])];
    return result;
  }

  const anion = chooseBinaryAnion(elements);
  const cation = elements.find((element) => element !== anion);
  if (!anion || !cation) return result;

  const anionValence = commonAnionValence(anion, substance.formula);
  result[anion] = [String(anionValence)];
  result[cation] = [formatNumber((counts[anion] * anionValence) / counts[cation])];
  return result;
}

function commonAnionValence(symbol, formula) {
  if (HALOGENS.has(symbol)) return 1;
  if (symbol === "O") return 2;
  if (symbol === "S" || symbol === "Se" || symbol === "Te") return 2;
  if (symbol === "N" || symbol === "P" || symbol === "As") return 3;
  if (symbol === "H") return 1;
  if (symbol === "C") return formula.includes("C2") ? 1 : 4;
  return ELEMENT_NAMES[symbol]?.fixed || 1;
}

function defaultValences(elements) {
  const values = {};
  elements.forEach((element) => {
    values[element] = [String(ELEMENT_NAMES[element]?.fixed || commonDefaultValence(element))];
  });
  return values;
}

function commonDefaultValence(element) {
  const defaults = {
    H: 1,
    O: 2,
    F: 1,
    Cl: 1,
    Br: 1,
    I: 1,
    S: 2,
    Se: 2,
    Te: 2,
    N: 3,
    P: 3,
    As: 3,
    C: 4,
    Si: 4,
    B: 3,
    Mn: 2,
    Fe: 2,
    Cu: 2,
    Cr: 3,
    Pb: 2,
    Sn: 2,
    Hg: 2,
    Ni: 2,
    Co: 2,
  };
  return defaults[element] || 1;
}

function mapByElements(elements, source) {
  const result = {};
  elements.forEach((element) => {
    result[element] = source[element] || [String(commonDefaultValence(element))];
  });
  return result;
}

function parseFormulaCounts(formula) {
  const stack = [{}];
  let index = 0;

  while (index < formula.length) {
    const char = formula[index];

    if (char === "(" || char === "[") {
      stack.push({});
      index += 1;
      continue;
    }

    if (char === ")" || char === "]") {
      const group = stack.pop();
      index += 1;
      const { value, nextIndex } = readNumber(formula, index);
      mergeCounts(stack.at(-1), group, value || 1);
      index = nextIndex;
      continue;
    }

    if (/[A-Z]/.test(char)) {
      let symbol = char;
      index += 1;
      if (/[a-z]/.test(formula[index] || "")) {
        symbol += formula[index];
        index += 1;
      }
      const { value, nextIndex } = readNumber(formula, index);
      stack.at(-1)[symbol] = (stack.at(-1)[symbol] || 0) + (value || 1);
      index = nextIndex;
      continue;
    }

    index += 1;
  }

  return stack[0];
}

function readNumber(text, index) {
  let digits = "";
  let nextIndex = index;
  while (/\d/.test(text[nextIndex] || "")) {
    digits += text[nextIndex];
    nextIndex += 1;
  }

  return {
    value: digits ? Number(digits) : 1,
    nextIndex,
  };
}

function mergeCounts(target, source, multiplier) {
  Object.entries(source).forEach(([element, count]) => {
    target[element] = (target[element] || 0) + count * multiplier;
  });
}

function distinctElements(formula) {
  return Object.keys(parseFormulaCounts(formula));
}

function normalizeValenceList(value) {
  return value
    .toUpperCase()
    .replace(/[IVX]+/g, (match) => ROMAN_TO_NUMBER.get(match) || match)
    .split(/[,; ]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .sort((a, b) => Number(a) - Number(b));
}

function sameSet(first, second) {
  if (first.length !== second.length) return false;
  return first.every((value, index) => value === second[index]);
}

function normalizeName(value) {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/\((i|ii|iii|iv|v|vi|vii|viii)\)/g, (_, roman) => ` ${ROMAN_TO_NUMBER.get(roman.toUpperCase())}`)
    .replace(/\b(i|ii|iii|iv|v|vi|vii|viii)\b/g, (_, roman) => ROMAN_TO_NUMBER.get(roman.toUpperCase()))
    .replace(/[.,;:]+/g, " ")
    .replace(/[-–—]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(2))).replace(".", ",");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
