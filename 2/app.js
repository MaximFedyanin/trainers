"use strict";

const STORAGE_KEY = "planimetry-trainer-stats-v1";
const EMA_ALPHA = 0.28;
const PI = 3.14;
const DEFAULT_GRADE = "7 класс";
const TASK_IMAGE_SRC = "assets/red-tulips-flower-heart.jpg";
const TASK_IMAGE_ALT = "Сердечко из тюльпанов";
const USE_REMOTE_STATS = location.protocol === "http:" || location.protocol === "https:";

const elements = {
  taskStats: document.querySelector("#task-stats"),
  taskKind: document.querySelector("#task-kind"),
  taskText: document.querySelector("#task-text"),
  diagramToggle: document.querySelector("#diagram-toggle"),
  diagram: document.querySelector("#diagram"),
  answerForm: document.querySelector("#answer-form"),
  answerHint: document.querySelector("#answer-hint"),
  answerInput: document.querySelector("#answer-input"),
  answerStatus: document.querySelector("#answer-status"),
  checkAnswer: document.querySelector("#check-answer"),
  referenceInfo: document.querySelector("#reference-info"),
  showSolution: document.querySelector("#show-solution"),
  sameTask: document.querySelector("#same-task"),
  previousTask: document.querySelector("#previous-task"),
  nextTask: document.querySelector("#next-task"),
  solution: document.querySelector("#solution"),
  solutionTitle: document.querySelector("#solution-title"),
  solutionBody: document.querySelector("#solution-body"),
  solutionAnswer: document.querySelector("#solution-answer"),
  referenceModal: document.querySelector("#reference-modal"),
  referenceClose: document.querySelector("#reference-close"),
  referenceTitle: document.querySelector("#reference-title"),
  referenceDiagram: document.querySelector("#reference-diagram"),
  referenceBody: document.querySelector("#reference-body"),
};

const state = {
  current: null,
  attempt: null,
  lastAnsweredTask: null,
  stats: loadStats(),
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function formatNumber(value, digits = 2) {
  const rounded = Number(value.toFixed(digits));
  return String(rounded).replace(".", ",");
}

function withUnit(value, unit = "") {
  if (!unit) {
    return formatNumber(value);
  }

  return unit === "°" ? `${formatNumber(value)}°` : `${formatNumber(value)} ${unit}`;
}

function timesWord(number) {
  if (number === 2 || number === 3 || number === 4) {
    return "раза";
  }
  return "раз";
}

function svg(content, viewBox = "0 0 420 260") {
  return `<svg viewBox="${viewBox}" role="img" aria-hidden="true" focusable="false">${content}</svg>`;
}

const taskTemplates = [
  {
    id: "adjacent-ratio",
    name: "Смежные углы",
    create() {
      const ratio = choice([2, 3, 4, 5, 8]);
      const answer = 180 / (ratio + 1);

      return {
        condition: `Сумма двух смежных углов равна 180°. Один из них в ${ratio} ${timesWord(ratio)} больше другого. Найдите меньший угол.`,
        answer,
        unit: "°",
        solution: `
          <p>Пусть меньший угол равен x. Тогда второй угол равен ${ratio}x.</p>
          <p>x + ${ratio}x = 180, значит ${ratio + 1}x = 180.</p>
          <p>x = 180 : ${ratio + 1} = ${formatNumber(answer)}.</p>
        `,
        diagram: svg(`
          <path class="line" d="M44 174H376M210 174L318 78"/>
          <path class="thin" d="M250 174A40 40 0 0 0 240 147"/>
          <path class="thin" d="M176 174A54 54 0 0 1 251 124"/>
          <text x="265" y="150">x</text>
          <text x="158" y="126">${ratio}x</text>
        `),
      };
    },
  },
  {
    id: "triangle-third-angle",
    name: "Углы треугольника",
    create() {
      let first = randomInt(35, 78);
      let second = randomInt(42, 82);
      while (first + second > 145 || first + second < 85) {
        first = randomInt(35, 78);
        second = randomInt(42, 82);
      }
      const answer = 180 - first - second;

      return {
        condition: `Два угла треугольника равны ${first}° и ${second}°. Найдите третий угол треугольника.`,
        answer,
        unit: "°",
        solution: `
          <p>Сумма углов треугольника равна 180°.</p>
          <p>Третий угол равен 180° − ${first}° − ${second}° = ${answer}°.</p>
        `,
        diagram: svg(`
          <path class="line" d="M64 210L356 210L176 54Z"/>
          <text x="78" y="196">${first}°</text>
          <text x="298" y="196">${second}°</text>
          <text x="178" y="86">?</text>
        `),
      };
    },
  },
  {
    id: "isosceles-vertex",
    name: "Равнобедренный треугольник",
    create() {
      const baseAngle = choice([38, 40, 42, 45, 50, 55, 58, 62, 65, 70]);
      const answer = 180 - 2 * baseAngle;

      return {
        condition: `В равнобедренном треугольнике угол при основании равен ${baseAngle}°. Найдите угол при вершине.`,
        answer,
        unit: "°",
        solution: `
          <p>Углы при основании равнобедренного треугольника равны.</p>
          <p>Угол при вершине равен 180° − ${baseAngle}° − ${baseAngle}° = ${answer}°.</p>
        `,
        diagram: svg(`
          <path class="line" d="M70 210L350 210L210 48Z"/>
          <path class="thin" d="M133 137l16 -14M271 123l16 14"/>
          <text x="86" y="196">${baseAngle}°</text>
          <text x="290" y="196">${baseAngle}°</text>
          <text x="211" y="86">?</text>
        `),
      };
    },
  },
  {
    id: "rectangle-side",
    name: "Площадь прямоугольника",
    create() {
      const side = randomInt(4, 12);
      const unknown = randomInt(6, 18);
      const area = side * unknown;

      return {
        condition: `Площадь прямоугольника равна ${area} см², а одна из его сторон — ${side} см. Найдите длину другой стороны.`,
        answer: unknown,
        unit: "см",
        solution: `
          <p>Площадь прямоугольника равна произведению его сторон.</p>
          <p>Другая сторона равна ${area} : ${side} = ${unknown} см.</p>
        `,
        diagram: svg(`
          <rect class="line" x="72" y="70" width="276" height="132" rx="0"/>
          <text x="196" y="226">${side} см</text>
          <text x="354" y="141">?</text>
          <text x="178" y="140">S = ${area}</text>
        `),
      };
    },
  },
  {
    id: "right-triangle-leg",
    name: "Прямоугольный треугольник",
    create() {
      const triple = choice([
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
        [9, 12, 15],
        [6, 8, 10],
      ]);
      const scale = choice([1, 1, 2]);
      const legs = [triple[0] * scale, triple[1] * scale];
      const hypotenuse = triple[2] * scale;
      const knownIndex = choice([0, 1]);
      const known = legs[knownIndex];
      const answer = legs[1 - knownIndex];

      return {
        condition: `В прямоугольном треугольнике гипотенуза равна ${hypotenuse} см, а один из катетов — ${known} см. Найдите длину второго катета.`,
        answer,
        unit: "см",
        solution: `
          <p>По теореме Пифагора неизвестный катет равен √(${hypotenuse}² − ${known}²).</p>
          <p>√(${hypotenuse * hypotenuse} − ${known * known}) = √${answer * answer} = ${answer} см.</p>
        `,
        diagram: svg(`
          <path class="line" d="M88 210H346L88 58Z"/>
          <path class="thin" d="M88 184H114V210"/>
          <text x="190" y="229">${known} см</text>
          <text x="206" y="122">${hypotenuse} см</text>
          <text x="52" y="139">?</text>
        `),
      };
    },
  },
  {
    id: "trapezoid-area",
    name: "Площадь трапеции",
    create() {
      const lowerBase = randomInt(12, 24);
      const upperBase = randomInt(5, lowerBase - 4);
      const height = choice([4, 5, 6, 8, 10, 12]);
      const answer = ((lowerBase + upperBase) * height) / 2;

      return {
        condition: `В трапеции основания равны ${upperBase} см и ${lowerBase} см, а высота — ${height} см. Найдите площадь трапеции.`,
        answer,
        unit: "см²",
        solution: `
          <p>Площадь трапеции равна половине произведения суммы оснований на высоту.</p>
          <p>S = (${upperBase} + ${lowerBase}) · ${height} : 2 = ${formatNumber(answer)} см².</p>
        `,
        diagram: svg(`
          <path class="line" d="M70 208H350L302 72H144Z"/>
          <path class="thin dash" d="M144 72V208"/>
          <path class="thin" d="M144 184H168V208"/>
          <text x="205" y="62">${upperBase} см</text>
          <text x="190" y="232">${lowerBase} см</text>
          <text x="107" y="145">${height} см</text>
        `),
      };
    },
  },
  {
    id: "circle-radius",
    name: "Окружность",
    create() {
      const radius = choice([3, 4, 5, 6, 7, 8, 10, 12]);
      const circumference = 2 * PI * radius;

      return {
        condition: `Длина окружности равна ${formatNumber(circumference)} см. Найдите радиус окружности, считая π ≈ 3,14.`,
        answer: radius,
        unit: "см",
        tolerance: 0.02,
        solution: `
          <p>Длина окружности вычисляется по формуле C = 2πr.</p>
          <p>r = ${formatNumber(circumference)} : (2 · 3,14) = ${radius} см.</p>
        `,
        diagram: svg(`
          <circle class="line" cx="210" cy="134" r="86"/>
          <path class="thin" d="M210 134L296 134"/>
          <circle class="mark" cx="210" cy="134" r="4"/>
          <text x="242" y="124">r?</text>
          <text x="150" y="240">C = ${formatNumber(circumference)} см</text>
        `),
      };
    },
  },
  {
    id: "parallelogram-acute",
    name: "Углы параллелограмма",
    create() {
      const obtuse = choice([100, 105, 110, 115, 120, 125, 130, 135, 140]);
      const answer = 180 - obtuse;

      return {
        condition: `Один из углов параллелограмма равен ${obtuse}°. Найдите острый угол параллелограмма.`,
        answer,
        unit: "°",
        solution: `
          <p>Соседние углы параллелограмма в сумме дают 180°.</p>
          <p>Острый угол равен 180° − ${obtuse}° = ${answer}°.</p>
        `,
        diagram: svg(`
          <path class="line" d="M95 206H326L268 74H38Z"/>
          <text x="82" y="186">${obtuse}°</text>
          <text x="284" y="186">?</text>
          <path class="thin" d="M112 206A42 42 0 0 0 78 168"/>
          <path class="thin" d="M296 206A38 38 0 0 1 311 174"/>
        `),
      };
    },
  },
  {
    id: "rhombus-area",
    name: "Площадь ромба",
    create() {
      const firstDiagonal = choice([10, 12, 14, 16, 18, 20, 24]);
      const secondDiagonal = choice([12, 16, 18, 22, 26, 30]);
      const answer = (firstDiagonal * secondDiagonal) / 2;

      return {
        condition: `Диагонали ромба равны ${firstDiagonal} см и ${secondDiagonal} см. Найдите площадь ромба.`,
        answer,
        unit: "см²",
        solution: `
          <p>Площадь ромба равна половине произведения диагоналей.</p>
          <p>S = ${firstDiagonal} · ${secondDiagonal} : 2 = ${formatNumber(answer)} см².</p>
        `,
        diagram: svg(`
          <path class="line" d="M210 36L350 130L210 224L70 130Z"/>
          <path class="thin dash" d="M70 130H350M210 36V224"/>
          <text x="178" y="120">${firstDiagonal} см</text>
          <text x="218" y="136">${secondDiagonal} см</text>
        `),
      };
    },
  },
  {
    id: "midline-perimeter",
    name: "Средняя линия треугольника",
    create() {
      const perimeter = choice([30, 34, 38, 42, 48, 54, 60, 66]);
      const answer = perimeter / 2;

      return {
        condition: `Периметр треугольника равен ${perimeter} см. Найдите периметр треугольника, вершинами которого являются середины сторон исходного треугольника.`,
        answer,
        unit: "см",
        solution: `
          <p>Треугольник, соединяющий середины сторон, подобен исходному с коэффициентом 1 : 2.</p>
          <p>Его периметр в 2 раза меньше: ${perimeter} : 2 = ${formatNumber(answer)} см.</p>
        `,
        diagram: svg(`
          <path class="line" d="M68 214L356 214L182 48Z"/>
          <path class="thin" d="M125 131L212 214L269 131Z"/>
          <circle class="mark" cx="125" cy="131" r="4"/>
          <circle class="mark" cx="212" cy="214" r="4"/>
          <circle class="mark" cx="269" cy="131" r="4"/>
          <text x="142" y="240">P = ${perimeter} см</text>
        `),
      };
    },
  },
  {
    id: "quadrilateral-angle",
    name: "Углы четырёхугольника",
    create() {
      let first = randomInt(62, 118);
      let second = randomInt(72, 126);
      let third = randomInt(68, 122);
      while (first + second + third > 320 || first + second + third < 235) {
        first = randomInt(62, 118);
        second = randomInt(72, 126);
        third = randomInt(68, 122);
      }
      const answer = 360 - first - second - third;

      return {
        condition: `В четырёхугольнике три угла равны ${first}°, ${second}° и ${third}°. Найдите четвёртый угол.`,
        answer,
        unit: "°",
        solution: `
          <p>Сумма углов выпуклого четырёхугольника равна 360°.</p>
          <p>Четвёртый угол равен 360° − ${first}° − ${second}° − ${third}° = ${answer}°.</p>
        `,
        diagram: svg(`
          <path class="line" d="M92 204L64 88L236 46L354 174Z"/>
          <text x="92" y="180">${first}°</text>
          <text x="82" y="102">${second}°</text>
          <text x="226" y="75">${third}°</text>
          <text x="308" y="166">?</text>
        `),
      };
    },
  },
  {
    id: "equilateral-side",
    name: "Равносторонний треугольник",
    create() {
      const side = randomInt(5, 16);
      const perimeter = side * 3;

      return {
        condition: `Периметр равностороннего треугольника равен ${perimeter} см. Найдите длину одной его стороны.`,
        answer: side,
        unit: "см",
        solution: `
          <p>У равностороннего треугольника все три стороны равны.</p>
          <p>Одна сторона равна ${perimeter} : 3 = ${side} см.</p>
        `,
        diagram: svg(`
          <path class="line" d="M84 214L336 214L210 48Z"/>
          <path class="thin" d="M137 214v-22M283 214v-22M197 78l19 -14"/>
          <text x="174" y="238">P = ${perimeter} см</text>
          <text x="204" y="196">?</text>
        `),
      };
    },
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function solutionParagraphs(lines) {
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

function diagramLabel(value) {
  return value ? `<text x="24" y="30">${escapeHtml(value)}</text>` : "";
}

function diagramFor(type, labels = {}) {
  const label = diagramLabel(labels.caption);

  switch (type) {
    case "angle-adjacent":
      return svg(`${label}<path class="line" d="M44 174H376M210 174L318 78"/><path class="thin" d="M250 174A40 40 0 0 0 240 147"/><path class="thin" d="M176 174A54 54 0 0 1 251 124"/><text x="266" y="150">x</text><text x="156" y="126">?</text>`);
    case "intersecting-lines":
      return svg(`${label}<path class="line" d="M58 218L356 42M62 42L358 218"/><text x="204" y="98">?</text><text x="192" y="180">?</text>`);
    case "angle-bisector":
      return svg(`${label}<path class="line" d="M84 204L336 204M84 204L252 58M84 204L316 116"/><path class="thin" d="M129 204A45 45 0 0 0 118 175M126 167A62 62 0 0 0 152 150"/><text x="148" y="184">=</text><text x="174" y="150">=</text>`);
    case "parallel-lines":
      return svg(`${label}<path class="line" d="M54 86H368M54 184H368M132 224L292 44"/><text x="228" y="76">?</text><text x="152" y="212">?</text>`);
    case "straight-angle":
      return svg(`${label}<path class="line" d="M48 174H372M210 174L284 72"/><path class="thin" d="M176 174A60 60 0 0 1 245 118"/><path class="thin" d="M252 174A42 42 0 0 0 235 137"/><text x="158" y="118">?</text><text x="260" y="146">?</text>`);
    case "triangle":
      return svg(`${label}<path class="line" d="M64 210L356 210L176 54Z"/><text x="82" y="196">?</text><text x="298" y="196">?</text><text x="178" y="86">?</text>`);
    case "isosceles-triangle":
      return svg(`${label}<path class="line" d="M70 210L350 210L210 48Z"/><path class="thin" d="M133 137l16 -14M271 123l16 14"/><text x="90" y="196">?</text><text x="292" y="196">?</text><text x="211" y="86">?</text>`);
    case "right-triangle":
      return svg(`${label}<path class="line" d="M88 210H346L88 58Z"/><path class="thin" d="M88 184H114V210"/><text x="192" y="229">?</text><text x="208" y="122">?</text><text x="54" y="139">?</text>`);
    case "triangle-exterior":
      return svg(`${label}<path class="line" d="M72 210H302L156 66Z"/><path class="line" d="M302 210H370"/><path class="thin" d="M276 210A46 46 0 0 0 305 168"/><text x="318" y="190">?</text>`);
    case "triangle-sides":
      return svg(`${label}<path class="line" d="M72 214L350 214L178 58Z"/><text x="174" y="238">a</text><text x="85" y="132">b</text><text x="278" y="132">c</text>`);
    case "medial-triangle":
      return svg(`${label}<path class="line" d="M68 214L356 214L182 48Z"/><path class="thin" d="M125 131L212 214L269 131Z"/><circle class="mark" cx="125" cy="131" r="4"/><circle class="mark" cx="212" cy="214" r="4"/><circle class="mark" cx="269" cy="131" r="4"/>`);
    case "rectangle":
      return svg(`${label}<rect class="line" x="72" y="70" width="276" height="132"/><text x="196" y="226">?</text><text x="354" y="141">?</text>`);
    case "square":
      return svg(`${label}<rect class="line" x="114" y="58" width="190" height="190"/><path class="thin dash" d="M114 248L304 58"/><text x="206" y="155">d</text><text x="190" y="270">a</text>`);
    case "parallelogram":
      return svg(`${label}<path class="line" d="M95 206H326L268 74H38Z"/><text x="82" y="186">?</text><text x="284" y="186">?</text>`);
    case "rhombus":
      return svg(`${label}<path class="line" d="M210 36L350 130L210 224L70 130Z"/><path class="thin dash" d="M70 130H350M210 36V224"/><text x="176" y="120">d₁</text><text x="218" y="136">d₂</text>`);
    case "trapezoid":
      return svg(`${label}<path class="line" d="M70 208H350L302 72H144Z"/><path class="thin dash" d="M144 72V208"/><path class="thin" d="M144 184H168V208"/><text x="205" y="62">a</text><text x="198" y="232">b</text><text x="106" y="145">h</text>`);
    case "circle":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="86"/><path class="thin" d="M210 134L296 134"/><circle class="mark" cx="210" cy="134" r="4"/><text x="242" y="124">r</text>`);
    case "circle-angle":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="86"/><path class="thin" d="M210 134L274 76M210 134L294 150M148 190L274 76M148 190L294 150"/><circle class="mark" cx="210" cy="134" r="4"/><text x="222" y="114">?</text><text x="154" y="176">?</text>`);
    case "chord":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="88"/><path class="line" d="M128 106L310 174M126 176L304 90"/><circle class="mark" cx="216" cy="139" r="4"/><text x="174" y="128">a</text><text x="236" y="152">b</text>`);
    case "tangent":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="76"/><path class="thin" d="M210 134L286 134"/><path class="line" d="M286 54V214"/><path class="thin" d="M286 134H314V106"/><text x="296" y="126">90°</text>`);
    case "two-tangents":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="74"/><path class="line" d="M354 46L264 74M354 222L264 194M210 134L264 74M210 134L264 194"/><text x="326" y="134">?</text><text x="220" y="134">?</text>`);
    case "secant-tangent":
      return svg(`${label}<circle class="line" cx="190" cy="134" r="76"/><path class="line" d="M330 62L250 86M330 62L112 188"/><text x="282" y="83">t</text><text x="244" y="128">s</text>`);
    case "triangle-altitude":
      return svg(`${label}<path class="line" d="M70 214H350L188 58Z"/><path class="thin dash" d="M188 58V214"/><path class="thin" d="M188 190H212V214"/><text x="120" y="238">m</text><text x="250" y="238">n</text><text x="196" y="140">h</text>`);
    case "median":
      return svg(`${label}<path class="line" d="M70 214L350 214L188 58Z"/><path class="thin" d="M188 58L210 214"/><circle class="mark" cx="202" cy="158" r="4"/><text x="210" y="146">2:1</text>`);
    case "ladder":
      return svg(`${label}<path class="line" d="M104 218V48M104 218H344M104 74L308 218"/><path class="thin" d="M104 192H130V218"/><text x="196" y="132">?</text>`);
    case "polygon":
      return svg(`${label}<path class="line" d="M210 42L330 104L304 216L116 216L88 104Z"/><text x="198" y="88">?</text><text x="276" y="128">?</text><text x="260" y="198">?</text><text x="132" y="198">?</text><text x="112" y="128">?</text>`);
    case "two-circles":
      return svg(`${label}<circle class="line" cx="158" cy="134" r="66"/><circle class="line" cx="282" cy="134" r="58"/><path class="thin dash" d="M158 134H282"/><text x="192" y="120">d</text><text x="128" y="134">r₁</text><text x="294" y="134">r₂</text>`);
    case "points-circle":
      return svg(`${label}<circle class="line" cx="210" cy="134" r="88"/><circle class="mark" cx="160" cy="76" r="5"/><circle class="mark" cx="286" cy="92" r="5"/><circle class="mark" cx="198" cy="220" r="5"/><text x="150" y="60">A</text><text x="294" y="82">B</text><text x="202" y="244">C</text>`);
    default:
      return diagramFor("triangle", labels);
  }
}

function taskSearchText(definition) {
  return `${definition.name || ""} ${definition.condition || ""}`.toLowerCase();
}

function includesAny(text, fragments) {
  return fragments.some((fragment) => text.includes(fragment));
}

function randomEven(min, max) {
  return randomInt(Math.ceil(min / 2), Math.floor(max / 2)) * 2;
}

function fractionAnswerText(numerator, denominator) {
  const value = numerator / denominator;
  return `${numerator}/${denominator} ≈ ${formatNumber(value)}`;
}

function divisorsInRange(value, min, max) {
  const result = [];

  for (let divisor = min; divisor <= max; divisor += 1) {
    if (value % divisor === 0) {
      result.push(divisor);
    }
  }

  return result;
}

function pythagoreanTriple(maxScale = 8) {
  const triples = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
    [9, 40, 41],
    [12, 35, 37],
    [20, 21, 29],
    [11, 60, 61],
  ];
  const triple = choice(triples);
  const scale = randomInt(1, maxScale);
  return triple.map((value) => value * scale);
}

function hasNoSolutionAnswer(definition) {
  const answerText = String(definition.answerText || "").toLowerCase();
  const acceptedText = Array.isArray(definition.acceptedText) ? definition.acceptedText.join(" ").toLowerCase() : "";
  return /нет решения|недостаточно данных|невозможно|не определяется|не существует/.test(`${answerText} ${acceptedText}`);
}

function noSolutionVariant() {
  const difference = randomInt(5, 85);

  return {
    condition: `В треугольнике провели биссектрису. Она делит один из углов на два угла, разность которых равна ${difference}°. Найдите величину исходного угла.`,
    answerText: "нет решения",
    acceptedText: ["нет решения", "невозможно", "противоречие", "нет"],
    answerHint: "Если условие противоречиво, введите: нет решения.",
    unit: "",
    solution: [
      "Биссектриса по определению делит угол на две равные части.",
      `Разность этих частей должна быть 0°, а не ${difference}°.`,
      "Условие противоречиво, поэтому решений нет.",
    ],
  };
}

function triangleAngles() {
  let first = randomInt(24, 92);
  let second = randomInt(24, 92);

  while (first + second >= 160 || first + second <= 55) {
    first = randomInt(24, 92);
    second = randomInt(24, 92);
  }

  return [first, second, 180 - first - second];
}

function angleVariant(definition) {
  const text = taskSearchText(definition);

  if (text.includes("смеж")) {
    const ratio = choice([2, 3, 4, 5, 8]);
    const answer = 180 / (ratio + 1);

    return {
      condition: `Сумма двух смежных углов равна 180°. Один из них в ${ratio} ${timesWord(ratio)} больше другого. Найдите меньший угол.`,
      answer,
      unit: "°",
      solution: [
        `Пусть меньший угол равен x, тогда больший равен ${ratio}x.`,
        `x + ${ratio}x = 180, значит ${ratio + 1}x = 180.`,
        `x = ${formatNumber(answer)}°.`,
      ],
    };
  }

  if (text.includes("вертикаль")) {
    const answer = randomInt(25, 155);
    const sum = 360 - answer;

    return {
      condition: `Вертикальные углы образованы при пересечении двух прямых. Сумма трёх из четырёх углов равна ${sum}°. Найдите четвёртый угол.`,
      answer,
      unit: "°",
      solution: [
        "Сумма всех четырёх углов при пересечении двух прямых равна 360°.",
        `Четвёртый угол равен 360° − ${sum}° = ${answer}°.`,
      ],
    };
  }

  if (text.includes("односторон")) {
    const difference = randomEven(10, 120);
    const answer = (180 - difference) / 2;

    return {
      condition: `Сумма односторонних углов при параллельных прямых и секущей равна 180°. Один из них на ${difference}° больше другого. Найдите меньший угол.`,
      answer,
      unit: "°",
      solution: [
        `Пусть меньший угол равен x, тогда больший равен x + ${difference}°.`,
        `x + x + ${difference} = 180, значит 2x = ${180 - difference}.`,
        `x = ${answer}°.`,
      ],
    };
  }

  if (text.includes("развёрнут") || text.includes("развернут")) {
    const ratios = [
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 7],
      [4, 5],
      [5, 7],
    ];
    const [firstRatio, secondRatio] = choice(ratios);
    const part = 180 / (firstRatio + secondRatio);
    const answer = Math.max(firstRatio, secondRatio) * part;

    return {
      condition: `Луч делит развёрнутый угол на два угла, градусные меры которых относятся как ${firstRatio}:${secondRatio}. Найдите больший из полученных углов.`,
      answer,
      unit: "°",
      solution: [
        "Развёрнутый угол равен 180°.",
        `Всего частей ${firstRatio} + ${secondRatio} = ${firstRatio + secondRatio}.`,
        `Больший угол равен ${Math.max(firstRatio, secondRatio)} · ${formatNumber(part)}° = ${formatNumber(answer)}°.`,
      ],
    };
  }

  if (text.includes("биссектрис")) {
    const half = randomInt(12, 82);
    const answer = half * 2;

    return {
      condition: `Биссектриса угла делит его на два равных угла. Один из полученных углов равен ${half}°. Найдите величину исходного угла.`,
      answer,
      unit: "°",
      solution: [
        "Биссектриса делит угол на две равные части.",
        `Исходный угол равен ${half}° + ${half}° = ${answer}°.`,
      ],
    };
  }

  if (text.includes("равнобедрен")) {
    const baseAngle = randomInt(25, 75);
    const answer = 180 - 2 * baseAngle;

    return {
      condition: `В равнобедренном треугольнике угол при основании равен ${baseAngle}°. Найдите угол при вершине.`,
      answer,
      unit: "°",
      solution: [
        "У равнобедренного треугольника углы при основании равны.",
        `Угол при вершине равен 180° − ${baseAngle}° − ${baseAngle}° = ${answer}°.`,
      ],
    };
  }

  if (text.includes("параллелограмм")) {
    const obtuse = randomInt(96, 154);
    const answer = 180 - obtuse;

    return {
      condition: `Один из углов параллелограмма равен ${obtuse}°. Найдите острый угол параллелограмма.`,
      answer,
      unit: "°",
      solution: [
        "Соседние углы параллелограмма в сумме дают 180°.",
        `Острый угол равен 180° − ${obtuse}° = ${answer}°.`,
      ],
    };
  }

  if (text.includes("четырёхуголь") || text.includes("четырехуголь")) {
    let first = randomInt(55, 125);
    let second = randomInt(55, 125);
    let third = randomInt(55, 125);

    while (first + second + third >= 345 || first + second + third <= 220) {
      first = randomInt(55, 125);
      second = randomInt(55, 125);
      third = randomInt(55, 125);
    }

    const answer = 360 - first - second - third;

    return {
      condition: `В четырёхугольнике три угла равны ${first}°, ${second}° и ${third}°. Найдите четвёртый угол.`,
      answer,
      unit: "°",
      solution: [
        "Сумма углов выпуклого четырёхугольника равна 360°.",
        `Четвёртый угол равен 360° − ${first}° − ${second}° − ${third}° = ${answer}°.`,
      ],
    };
  }

  if (text.includes("пятиуголь") || text.includes("многоуголь") || text.includes("шестиуголь")) {
    const sides = choice([5, 6, 8, 9, 10, 12]);
    const answer = ((sides - 2) * 180) / sides;

    return {
      condition: `В правильном ${sides}-угольнике все углы равны. Найдите величину одного внутреннего угла.`,
      answer,
      unit: "°",
      solution: [
        `Сумма внутренних углов ${sides}-угольника равна (${sides} − 2) · 180° = ${(sides - 2) * 180}°.`,
        `Один угол правильного ${sides}-угольника равен ${(sides - 2) * 180}° : ${sides} = ${formatNumber(answer)}°.`,
      ],
    };
  }

  if (text.includes("вписан") || text.includes("центральн") || text.includes("дуг") || text.includes("касатель")) {
    const central = randomEven(40, 300);
    const answer = central / 2;

    return {
      condition: `Центральный угол окружности равен ${central}°. Найдите градусную меру вписанного угла, опирающегося на ту же дугу.`,
      answer,
      unit: "°",
      solution: [
        "Вписанный угол, опирающийся на ту же дугу, в 2 раза меньше центрального.",
        `Искомый угол равен ${central}° : 2 = ${answer}°.`,
      ],
    };
  }

  if (text.includes("внешн")) {
    const first = randomInt(25, 85);
    const second = randomInt(25, 85);
    const answer = first + second;

    return {
      condition: `Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним. Эти углы равны ${first}° и ${second}°. Найдите внешний угол.`,
      answer,
      unit: "°",
      solution: [
        "Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним.",
        `Внешний угол равен ${first}° + ${second}° = ${answer}°.`,
      ],
    };
  }

  const [first, second, answer] = triangleAngles();
  return {
    condition: `Два угла треугольника равны ${first}° и ${second}°. Найдите третий угол треугольника.`,
    answer,
    unit: "°",
    solution: [
      "Сумма углов треугольника равна 180°.",
      `Третий угол равен 180° − ${first}° − ${second}° = ${answer}°.`,
    ],
  };
}

function rectangleVariant(definition) {
  const text = taskSearchText(definition);
  const width = randomInt(3, 48);
  const height = randomInt(4, 60);
  const area = width * height;

  if (text.includes("периметр")) {
    const answer = 2 * (width + height);
    return {
      condition: `Стороны прямоугольника равны ${width} см и ${height} см. Найдите его периметр.`,
      answer,
      unit: "см",
      solution: [`Периметр прямоугольника равен 2(a + b).`, `P = 2 · (${width} + ${height}) = ${answer} см.`],
    };
  }

  return {
    condition: `Площадь прямоугольника равна ${area} см², а одна из его сторон — ${width} см. Найдите длину другой стороны.`,
    answer: height,
    unit: "см",
    solution: [
      "Площадь прямоугольника равна произведению его сторон.",
      `Другая сторона равна ${area} : ${width} = ${height} см.`,
    ],
  };
}

function squareVariant(definition) {
  const text = taskSearchText(definition);
  const side = randomInt(3, 50);

  if (text.includes("диагонал")) {
    const answer = side * Math.SQRT2;
    return {
      condition: `Сторона квадрата равна ${side} см. Найдите длину диагонали квадрата.`,
      answer,
      answerText: `${side}√2 ≈ ${formatNumber(answer)} см`,
      tolerance: 0.03,
      unit: "см",
      solution: [
        "Диагональ квадрата со стороной a равна a√2.",
        `d = ${side}√2 ≈ ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("периметр")) {
    const answer = side * 4;
    return {
      condition: `Сторона квадрата равна ${side} см. Найдите его периметр.`,
      answer,
      unit: "см",
      solution: [`Периметр квадрата равен 4a.`, `P = 4 · ${side} = ${answer} см.`],
    };
  }

  const answer = side * side;
  return {
    condition: `Сторона квадрата равна ${side} см. Найдите его площадь.`,
    answer,
    unit: "см²",
    solution: [`Площадь квадрата равна a².`, `S = ${side}² = ${answer} см².`],
  };
}

function triangleAreaVariant() {
  const base = randomInt(4, 90);
  const height = randomInt(3, 70);
  const answer = (base * height) / 2;

  return {
    condition: `Основание треугольника равно ${base} см, а высота, проведённая к этому основанию, равна ${height} см. Найдите площадь треугольника.`,
    answer,
    unit: "см²",
    solution: [
      "Площадь треугольника равна половине произведения основания на высоту.",
      `S = ${base} · ${height} : 2 = ${formatNumber(answer)} см².`,
    ],
  };
}

function trapezoidVariant(definition) {
  const text = taskSearchText(definition);
  const firstBase = randomInt(6, 55);
  const secondBase = randomInt(firstBase + 2, firstBase + 50);
  const height = randomInt(4, 45);

  if (text.includes("средняя линия")) {
    const answer = (firstBase + secondBase) / 2;
    return {
      condition: `Основания трапеции равны ${firstBase} см и ${secondBase} см. Найдите среднюю линию трапеции.`,
      answer,
      unit: "см",
      solution: [
        "Средняя линия трапеции равна полусумме оснований.",
        `m = (${firstBase} + ${secondBase}) : 2 = ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("периметр")) {
    const firstSide = randomInt(5, 45);
    const secondSide = randomInt(5, 45);
    const answer = firstBase + secondBase + firstSide + secondSide;
    return {
      condition: `Основания трапеции равны ${firstBase} см и ${secondBase} см, а боковые стороны — ${firstSide} см и ${secondSide} см. Найдите периметр трапеции.`,
      answer,
      unit: "см",
      solution: [
        "Периметр трапеции равен сумме длин всех её сторон.",
        `P = ${firstBase} + ${secondBase} + ${firstSide} + ${secondSide} = ${answer} см.`,
      ],
    };
  }

  if (text.includes("высот")) {
    const area = ((firstBase + secondBase) * height) / 2;
    return {
      condition: `Площадь трапеции равна ${formatNumber(area)} см², а основания равны ${firstBase} см и ${secondBase} см. Найдите высоту трапеции.`,
      answer: height,
      unit: "см",
      solution: [
        "Площадь трапеции равна половине произведения суммы оснований на высоту.",
        `h = 2S : (${firstBase} + ${secondBase}) = ${formatNumber(2 * area)} : ${firstBase + secondBase} = ${height} см.`,
      ],
    };
  }

  const answer = ((firstBase + secondBase) * height) / 2;
  return {
    condition: `В трапеции основания равны ${firstBase} см и ${secondBase} см, а высота — ${height} см. Найдите площадь трапеции.`,
    answer,
    unit: "см²",
    solution: [
      "Площадь трапеции равна половине произведения суммы оснований на высоту.",
      `S = (${firstBase} + ${secondBase}) · ${height} : 2 = ${formatNumber(answer)} см².`,
    ],
  };
}

function rhombusVariant(definition) {
  const text = taskSearchText(definition);

  if (text.includes("диагон") || text.includes("сторон")) {
    const [halfFirst, halfSecond, side] = pythagoreanTriple(5);
    const firstDiagonal = 2 * halfFirst;
    const secondDiagonal = 2 * halfSecond;

    return {
      condition: `Диагонали ромба равны ${firstDiagonal} см и ${secondDiagonal} см. Найдите сторону ромба.`,
      answer: side,
      unit: "см",
      solution: [
        "Диагонали ромба перпендикулярны и делятся пополам.",
        `Сторона ромба является гипотенузой прямоугольного треугольника с катетами ${halfFirst} см и ${halfSecond} см.`,
        `a = √(${halfFirst}² + ${halfSecond}²) = ${side} см.`,
      ],
    };
  }

  const firstDiagonal = randomEven(8, 80);
  const secondDiagonal = randomEven(10, 90);
  const answer = (firstDiagonal * secondDiagonal) / 2;

  return {
    condition: `Диагонали ромба равны ${firstDiagonal} см и ${secondDiagonal} см. Найдите площадь ромба.`,
    answer,
    unit: "см²",
    solution: [
      "Площадь ромба равна половине произведения диагоналей.",
      `S = ${firstDiagonal} · ${secondDiagonal} : 2 = ${answer} см².`,
    ],
  };
}

function parallelogramVariant() {
  const side = randomInt(5, 70);
  const height = randomInt(4, 55);
  const answer = side * height;

  return {
    condition: `Сторона параллелограмма равна ${side} см, а высота, проведённая к этой стороне, равна ${height} см. Найдите площадь параллелограмма.`,
    answer,
    unit: "см²",
    solution: [
      "Площадь параллелограмма равна произведению стороны на проведённую к ней высоту.",
      `S = ${side} · ${height} = ${answer} см².`,
    ],
  };
}

function rightTriangleVariant(definition) {
  const text = taskSearchText(definition);
  const [firstLeg, secondLeg, hypotenuse] = pythagoreanTriple(6);

  if (text.includes("гипотенуз") && !text.includes("катет")) {
    return {
      condition: `Катеты прямоугольного треугольника равны ${firstLeg} см и ${secondLeg} см. Найдите длину гипотенузы.`,
      answer: hypotenuse,
      unit: "см",
      solution: [
        "По теореме Пифагора квадрат гипотенузы равен сумме квадратов катетов.",
        `c = √(${firstLeg}² + ${secondLeg}²) = ${hypotenuse} см.`,
      ],
    };
  }

  if (text.includes("площад")) {
    const answer = (firstLeg * secondLeg) / 2;
    return {
      condition: `Катеты прямоугольного треугольника равны ${firstLeg} см и ${secondLeg} см. Найдите площадь треугольника.`,
      answer,
      unit: "см²",
      solution: [
        "Площадь прямоугольного треугольника равна половине произведения катетов.",
        `S = ${firstLeg} · ${secondLeg} : 2 = ${formatNumber(answer)} см².`,
      ],
    };
  }

  const known = choice([firstLeg, secondLeg]);
  const answer = known === firstLeg ? secondLeg : firstLeg;

  return {
    condition: `В прямоугольном треугольнике гипотенуза равна ${hypotenuse} см, а один из катетов — ${known} см. Найдите длину второго катета.`,
    answer,
    unit: "см",
    solution: [
      "По теореме Пифагора неизвестный катет равен корню из разности квадратов гипотенузы и известного катета.",
      `√(${hypotenuse}² − ${known}²) = ${answer} см.`,
    ],
  };
}

function circleVariant(definition) {
  const text = taskSearchText(definition);
  const radius = randomInt(2, 40);

  if (text.includes("площадь круга") || text.includes("площадь окруж")) {
    const answer = PI * radius * radius;
    return {
      condition: `Радиус круга равен ${radius} см. Найдите площадь круга, считая π ≈ 3,14.`,
      answer,
      answerText: `${formatNumber(answer)} см²`,
      tolerance: 0.05,
      unit: "см²",
      solution: [`Площадь круга равна S = πr².`, `S ≈ 3,14 · ${radius}² = ${formatNumber(answer)} см².`],
    };
  }

  if (text.includes("длина дуг") || text.includes("сектор")) {
    const angle = choice([30, 45, 60, 90, 120, 150, 180, 240, 270]);
    const answer = (2 * PI * radius * angle) / 360;
    return {
      condition: `Радиус окружности равен ${radius} см, а центральный угол дуги равен ${angle}°. Найдите длину этой дуги, считая π ≈ 3,14.`,
      answer,
      answerText: `≈ ${formatNumber(answer)} см`,
      tolerance: 0.05,
      unit: "см",
      solution: [
        "Длина дуги равна соответствующей части длины окружности.",
        `l = 2 · 3,14 · ${radius} · ${angle} : 360 ≈ ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("диаметр")) {
    const answer = 2 * radius;
    return {
      condition: `Радиус окружности равен ${radius} см. Найдите диаметр окружности.`,
      answer,
      unit: "см",
      solution: [`Диаметр в 2 раза больше радиуса.`, `d = 2 · ${radius} = ${answer} см.`],
    };
  }

  if (text.includes("вписан") && text.includes("прямоуголь")) {
    const [firstLeg, secondLeg, hypotenuse] = pythagoreanTriple(5);
    const answer = (firstLeg + secondLeg - hypotenuse) / 2;
    return {
      condition: `В прямоугольный треугольник с катетами ${firstLeg} см и ${secondLeg} см вписана окружность. Найдите её радиус.`,
      answer,
      unit: "см",
      solution: [
        `Гипотенуза равна ${hypotenuse} см.`,
        "Радиус вписанной окружности прямоугольного треугольника равен (a + b − c) : 2.",
        `r = (${firstLeg} + ${secondLeg} − ${hypotenuse}) : 2 = ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("описан") || text.includes("около")) {
    const [firstLeg, secondLeg, hypotenuse] = pythagoreanTriple(6);
    const answer = hypotenuse / 2;
    return {
      condition: `Окружность описана около прямоугольного треугольника с катетами ${firstLeg} см и ${secondLeg} см. Найдите радиус описанной окружности.`,
      answer,
      unit: "см",
      solution: [
        `Гипотенуза равна ${hypotenuse} см.`,
        "Радиус описанной окружности прямоугольного треугольника равен половине гипотенузы.",
        `R = ${hypotenuse} : 2 = ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("хорд") || text.includes("секущ") || text.includes("касатель")) {
    const firstSegment = randomInt(2, 18);
    const secondSegment = randomInt(2, 18);
    const product = firstSegment * secondSegment;
    const thirdSegment = choice(divisorsInRange(product, 2, 18));
    const answer = product / thirdSegment;

    return {
      condition: `Две хорды окружности пересекаются. Одна хорда делится точкой пересечения на отрезки ${firstSegment} см и ${secondSegment} см, а другая — на отрезки, один из которых равен ${thirdSegment} см. Найдите второй отрезок второй хорды.`,
      answer,
      unit: "см",
      solution: [
        "Произведения отрезков пересекающихся хорд равны.",
        `${firstSegment} · ${secondSegment} = ${thirdSegment} · x.`,
        `x = ${product} : ${thirdSegment} = ${formatNumber(answer)} см.`,
      ],
    };
  }

  const answer = 2 * PI * radius;
  return {
    condition: `Радиус окружности равен ${radius} см. Найдите длину окружности, считая π ≈ 3,14.`,
    answer,
    answerText: `${formatNumber(answer)} см`,
    tolerance: 0.05,
    unit: "см",
    solution: [`Длина окружности равна C = 2πr.`, `C ≈ 2 · 3,14 · ${radius} = ${formatNumber(answer)} см.`],
  };
}

function similarityVariant() {
  const first = randomInt(2, 9);
  const second = randomInt(first + 1, 14);
  const numerator = first * first;
  const denominator = second * second;
  const answer = numerator / denominator;
  const decimal = formatNumber(answer);

  return {
    condition: `Отношение периметров двух подобных фигур равно ${first}:${second}. Найдите отношение их площадей в том же порядке.`,
    answer,
    answerText: `${numerator}:${denominator}`,
    acceptedText: [`${numerator}:${denominator}`, `${numerator}/${denominator}`, decimal, decimal.replace(",", ".")],
    answerHint: "Введите отношение в формате a:b. Можно также ввести дробь или десятичное число.",
    unit: "",
    tolerance: 0.02,
    solution: [
      "Отношение периметров подобных фигур равно коэффициенту подобия.",
      "Отношение площадей подобных фигур равно квадрату коэффициента подобия.",
      `Площади относятся как ${first}²:${second}² = ${numerator}:${denominator}.`,
    ],
  };
}

function trigVariant(definition) {
  const text = taskSearchText(definition);

  if (text.includes("косинусов")) {
    const firstSide = randomInt(4, 30);
    const secondSide = randomInt(4, 30);
    const answer = Math.sqrt(firstSide * firstSide + secondSide * secondSide - firstSide * secondSide);

    return {
      condition: `В треугольнике две стороны равны ${firstSide} см и ${secondSide} см, а угол между ними равен 60°. Найдите длину третьей стороны.`,
      answer,
      answerText: `≈ ${formatNumber(answer)} см`,
      tolerance: 0.03,
      unit: "см",
      solution: [
        "По теореме косинусов c² = a² + b² − 2ab·cos60°.",
        `c² = ${firstSide}² + ${secondSide}² − ${firstSide} · ${secondSide}.`,
        `c ≈ ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("синусов")) {
    const side = randomInt(4, 40);
    const answer = side * 2;

    return {
      condition: `В треугольнике сторона, противолежащая углу 30°, равна ${side} см. Найдите сторону, противолежащую углу 90°.`,
      answer,
      unit: "см",
      solution: [
        "По теореме синусов стороны пропорциональны синусам противолежащих углов.",
        "sin90° в 2 раза больше sin30°.",
        `Искомая сторона равна ${side} · 2 = ${answer} см.`,
      ],
    };
  }

  const [firstLeg, secondLeg, hypotenuse] = pythagoreanTriple(6);
  const numerator = choice([firstLeg, secondLeg]);
  const answer = numerator / hypotenuse;
  const decimal = formatNumber(answer);

  return {
    condition: `В прямоугольном треугольнике катеты равны ${firstLeg} см и ${secondLeg} см, гипотенуза равна ${hypotenuse} см. Найдите синус угла, противолежащего катету ${numerator} см.`,
    answer,
    answerText: fractionAnswerText(numerator, hypotenuse),
    acceptedText: [`${numerator}/${hypotenuse}`, decimal, decimal.replace(",", ".")],
    answerHint: "Можно ввести дробь или десятичное число.",
    unit: "",
    tolerance: 0.02,
    solution: [
      "Синус острого угла прямоугольного треугольника равен отношению противолежащего катета к гипотенузе.",
      `sin = ${numerator}/${hypotenuse} ≈ ${decimal}.`,
    ],
  };
}

function coordinateVariant(definition) {
  const text = taskSearchText(definition);

  if (text.includes("уравнение окружности")) {
    const centerX = randomInt(-12, 12);
    const centerY = randomInt(-12, 12);
    const radius = randomInt(2, 20);
    const xSign = centerX < 0 ? "+" : "-";
    const ySign = centerY < 0 ? "+" : "-";

    return {
      condition: `Окружность задана уравнением (x ${xSign} ${Math.abs(centerX)})² + (y ${ySign} ${Math.abs(centerY)})² = ${radius * radius}. Найдите её радиус.`,
      answer: radius,
      unit: "",
      solution: [
        "В стандартном уравнении окружности правая часть равна R².",
        `R² = ${radius * radius}, значит R = ${radius}.`,
      ],
    };
  }

  if (text.includes("скаляр")) {
    const firstX = randomInt(-12, 12);
    const firstY = randomInt(-12, 12);
    const secondX = randomInt(-12, 12);
    const secondY = randomInt(-12, 12);
    const answer = firstX * secondX + firstY * secondY;

    return {
      condition: `Даны векторы a(${firstX}; ${firstY}) и b(${secondX}; ${secondY}). Найдите их скалярное произведение.`,
      answer,
      unit: "",
      solution: [
        "Скалярное произведение векторов находится покоординатно.",
        `a·b = ${firstX} · ${secondX} + ${firstY} · ${secondY} = ${answer}.`,
      ],
    };
  }

  if (text.includes("гомотет")) {
    const x = randomInt(-12, 12);
    const y = randomInt(-12, 12);
    const coefficient = randomInt(2, 8);
    const answer = x * coefficient;

    return {
      condition: `При гомотетии с центром в начале координат и коэффициентом ${coefficient} точка A(${x}; ${y}) переходит в точку A'. Найдите абсциссу точки A'.`,
      answer,
      unit: "",
      solution: [
        "При такой гомотетии координаты точки умножаются на коэффициент.",
        `Абсцисса точки A' равна ${x} · ${coefficient} = ${answer}.`,
      ],
    };
  }

  const [dx, dy, distance] = pythagoreanTriple(4);
  const startX = randomInt(-20, 20);
  const startY = randomInt(-20, 20);
  const endX = startX + choice([-dx, dx]);
  const endY = startY + choice([-dy, dy]);

  return {
    condition: `Даны точки A(${startX}; ${startY}) и B(${endX}; ${endY}). Найдите длину отрезка AB.`,
    answer: distance,
    unit: "",
    solution: [
      "Расстояние между точками находится по формуле √((x₂ − x₁)² + (y₂ − y₁)²).",
      `AB = √((${endX} − ${startX})² + (${endY} − ${startY})²) = ${distance}.`,
    ],
  };
}

function triangleMeasureVariant(definition) {
  const text = taskSearchText(definition);

  if (text.includes("неравенств")) {
    const firstSide = randomInt(5, 60);
    const secondSide = randomInt(5, 60);
    const lower = Math.abs(firstSide - secondSide);
    const answer = lower + 1;

    return {
      condition: `Две стороны треугольника равны ${firstSide} см и ${secondSide} см. Найдите наименьшее возможное целое значение третьей стороны, при котором треугольник существует.`,
      answer,
      unit: "см",
      solution: [
        `Третья сторона x должна быть больше |${firstSide} − ${secondSide}| = ${lower}.`,
        `Наименьшее целое число больше ${lower} равно ${answer}.`,
      ],
    };
  }

  if (text.includes("средняя линия")) {
    const side = randomEven(8, 120);
    const answer = side / 2;

    return {
      condition: `В треугольнике провели среднюю линию, параллельную стороне длиной ${side} см. Найдите длину этой средней линии.`,
      answer,
      unit: "см",
      solution: [
        "Средняя линия треугольника равна половине параллельной ей стороны.",
        `Искомая длина равна ${side} : 2 = ${answer} см.`,
      ],
    };
  }

  if (text.includes("медиан")) {
    const median = randomInt(6, 60);
    const answer = (2 * median) / 3;

    return {
      condition: `Медиана треугольника равна ${median} см. Найдите длину отрезка от вершины до точки пересечения медиан.`,
      answer,
      unit: "см",
      solution: [
        "Точка пересечения медиан делит каждую медиану в отношении 2:1, считая от вершины.",
        `Нужный отрезок равен 2/3 медианы: ${median} · 2 : 3 = ${formatNumber(answer)} см.`,
      ],
    };
  }

  if (text.includes("периметр")) {
    const firstSide = randomInt(5, 60);
    const secondSide = randomInt(5, 60);
    const thirdSide = randomInt(Math.abs(firstSide - secondSide) + 1, firstSide + secondSide - 1);
    const answer = firstSide + secondSide + thirdSide;

    return {
      condition: `Стороны треугольника равны ${firstSide} см, ${secondSide} см и ${thirdSide} см. Найдите периметр треугольника.`,
      answer,
      unit: "см",
      solution: [
        "Периметр треугольника равен сумме длин его сторон.",
        `P = ${firstSide} + ${secondSide} + ${thirdSide} = ${answer} см.`,
      ],
    };
  }

  if (text.includes("площад")) {
    return triangleAreaVariant();
  }

  const [firstSide, secondSide, thirdSide] = pythagoreanTriple(6);
  const answer = firstSide + secondSide + thirdSide;

  return {
    condition: `Стороны треугольника равны ${firstSide} см, ${secondSide} см и ${thirdSide} см. Найдите его периметр.`,
    answer,
    unit: "см",
    solution: [
      "Периметр треугольника равен сумме длин его сторон.",
      `P = ${firstSide} + ${secondSide} + ${thirdSide} = ${answer} см.`,
    ],
  };
}

function createParameterizedFileVariant(definition) {
  const text = taskSearchText(definition);

  if (hasNoSolutionAnswer(definition)) {
    return noSolutionVariant(definition);
  }

  if (includesAny(text, ["координат", "вектор", "гомотет", "уравнение окружности", "ось ox", "ось oy"])) {
    return coordinateVariant(definition);
  }

  if (includesAny(text, ["подоб", "отношение периметров", "отношение площадей"])) {
    return similarityVariant(definition);
  }

  if (includesAny(text, ["теорема синусов", "теорема косинусов", "синус", "косинус", "тангенс", "тригонометр"])) {
    return trigVariant(definition);
  }

  if (includesAny(text, ["длина дуг", "сектор"])) {
    return circleVariant(definition);
  }

  if (definition.unit === "°" || includesAny(text, ["угол", "углы", "градус", "°", "дуг"])) {
    return angleVariant(definition);
  }

  if (includesAny(text, ["окруж", "круг", "радиус", "диаметр", "хорд", "касатель", "секущ"])) {
    return circleVariant(definition);
  }

  if (text.includes("квадрат")) {
    return squareVariant(definition);
  }

  if (text.includes("прямоугольник")) {
    return rectangleVariant(definition);
  }

  if (text.includes("трапец")) {
    return trapezoidVariant(definition);
  }

  if (text.includes("ромб")) {
    return rhombusVariant(definition);
  }

  if (text.includes("параллелограмм")) {
    return parallelogramVariant(definition);
  }

  if (includesAny(text, ["прямоугольн", "пифагор", "гипотенуз", "катет", "лестниц", "тень"])) {
    return rightTriangleVariant(definition);
  }

  if (text.includes("площад")) {
    return triangleAreaVariant(definition);
  }

  return triangleMeasureVariant(definition);
}

function createFileTaskTemplate(definition) {
  return {
    id: definition.id || `file-task-${String(definition.number).padStart(3, "0")}`,
    name: `Задача ${definition.number}. ${definition.name}`,
    family: definition.family || definition.name,
    grade: definition.grade || DEFAULT_GRADE,
    create() {
      const variantDefinition = createParameterizedFileVariant(definition);

      return {
        grade: definition.grade || DEFAULT_GRADE,
        condition: variantDefinition.condition,
        answer: variantDefinition.answer,
        answers: variantDefinition.answers,
        answerText: variantDefinition.answerText,
        acceptedText: variantDefinition.acceptedText,
        answerHint: variantDefinition.answerHint,
        unit: variantDefinition.unit || "",
        tolerance: variantDefinition.tolerance,
        solution: solutionParagraphs(variantDefinition.solution),
        reference: definition.reference,
        diagramType: definition.diagram,
        diagram: diagramFor(definition.diagram, definition.diagramLabels),
      };
    },
  };
}

if (Array.isArray(window.PLANIMETRY_FILE_TASKS)) {
  taskTemplates.splice(0, taskTemplates.length, ...window.PLANIMETRY_FILE_TASKS.map(createFileTaskTemplate));
}

const REFERENCE_TOPICS = [
  {
    title: "Справка: векторы и координаты",
    diagram: "polygon",
    keywords: [/вектор/, /координат/, /проекц/, /угловой коэффициент/, /начал[ао] координат/, /ось ox/, /ось oy/],
    facts: [
      "Длина вектора с координатами (x; y) равна √(x² + y²).",
      "Сумма векторов находится покоординатно: (a; b) + (c; d) = (a + c; b + d).",
      "Скалярное произведение векторов (a; b) и (c; d) равно ac + bd. Если скалярное произведение равно 0, векторы перпендикулярны.",
      "Расстояние между точками A(x₁; y₁) и B(x₂; y₂) равно √((x₂ − x₁)² + (y₂ − y₁)²).",
      "Координаты середины отрезка — средние арифметические координат его концов.",
    ],
  },
  {
    title: "Справка: уравнение окружности",
    diagram: "circle",
    keywords: [/уравнени[ея] окружности/, /окружность задана уравнением/, /x² \+ y²/],
    facts: [
      "Стандартный вид уравнения окружности: (x − a)² + (y − b)² = R².",
      "Центр такой окружности имеет координаты (a; b), радиус равен R.",
      "Чтобы перейти к стандартному виду, обычно выделяют полные квадраты по x и y.",
    ],
  },
  {
    title: "Справка: гомотетия и подобие",
    diagram: "triangle",
    keywords: [/гомотет/, /подоб/],
    facts: [
      "У подобных фигур соответствующие углы равны, а соответствующие стороны пропорциональны.",
      "Отношение периметров подобных фигур равно коэффициенту подобия k.",
      "Отношение площадей подобных фигур равно k².",
      "При гомотетии с центром в начале координат координаты точки умножаются на коэффициент гомотетии.",
    ],
  },
  {
    title: "Справка: тригонометрия и стороны треугольника",
    diagram: "right-triangle",
    keywords: [/синус/, /косинус/, /тангенс/, /теорема синусов/, /теорема косинусов/, /угол между/, /противолежащ/, /прилежащ/],
    facts: [
      "В прямоугольном треугольнике sin α = противолежащий катет / гипотенуза.",
      "В прямоугольном треугольнике cos α = прилежащий катет / гипотенуза.",
      "В прямоугольном треугольнике tg α = противолежащий катет / прилежащий катет.",
      "Основное тождество: sin²α + cos²α = 1.",
      "Теорема синусов: сторона треугольника, делённая на синус противолежащего угла, равна 2R.",
      "Теорема косинусов: c² = a² + b² − 2ab·cos γ, где γ — угол между сторонами a и b.",
    ],
  },
  {
    title: "Справка: прямоугольный треугольник",
    diagram: "right-triangle",
    keywords: [/прямоугольн/, /пифагор/, /гипотенуз/, /катет/, /проекц.*гипотенуз/, /высот.*гипотенуз/, /медиан.*гипотенуз/],
    facts: [
      "Теорема Пифагора: квадрат гипотенузы равен сумме квадратов катетов.",
      "Площадь прямоугольного треугольника равна половине произведения катетов.",
      "Высота к гипотенузе удовлетворяет формуле h² = mn, где m и n — отрезки гипотенузы.",
      "Квадрат катета равен произведению гипотенузы на проекцию этого катета на гипотенузу.",
      "Медиана, проведённая к гипотенузе, равна половине гипотенузы.",
      "В треугольнике 30°–60°–90° катет напротив 30° равен половине гипотенузы.",
    ],
  },
  {
    title: "Справка: биссектрисы",
    diagram: "angle-bisector",
    keywords: [/биссектрис/],
    facts: [
      "Биссектриса угла делит угол на две равные части.",
      "В треугольнике биссектриса делит противоположную сторону в отношении прилежащих сторон.",
      "Если биссектриса проведена из вершины угла треугольника, то для прилежащих сторон a и b выполняется отношение отрезков a:b.",
      "В справочных формулах важно различать саму биссектрису угла и отрезки, на которые она делит сторону.",
    ],
  },
  {
    title: "Справка: медианы треугольника",
    diagram: "median",
    keywords: [/медиан/, /середин/],
    facts: [
      "Медиана треугольника соединяет вершину с серединой противоположной стороны.",
      "Три медианы пересекаются в одной точке.",
      "Точка пересечения медиан делит каждую медиану в отношении 2:1, считая от вершины.",
      "Средняя линия треугольника соединяет середины двух сторон, параллельна третьей стороне и равна её половине.",
    ],
  },
  {
    title: "Справка: высоты и площадь треугольника",
    diagram: "triangle-altitude",
    keywords: [/высот/, /площадь треугольника/, /формул[аы] герон/, /основани[ея] треугольника/, /ортоцентр/],
    facts: [
      "Высота треугольника — перпендикуляр, проведённый из вершины к прямой, содержащей противоположную сторону.",
      "Площадь треугольника равна половине произведения основания на проведённую к нему высоту.",
      "Формула Герона: S = √(p(p − a)(p − b)(p − c)), где p — полупериметр.",
      "Высоты треугольника пересекаются в одной точке, называемой ортоцентром.",
    ],
  },
  {
    title: "Справка: окружность, хорды, дуги и касательные",
    diagram: "circle-angle",
    keywords: [/окруж/, /круг/, /хорд/, /дуг/, /касатель/, /сектор/, /центральн/, /вписанн.*угол/, /секущ/],
    facts: [
      "Радиус, проведённый в точку касания, перпендикулярен касательной.",
      "Вписанный угол равен половине дуги, на которую он опирается.",
      "Центральный угол равен градусной мере дуги, на которую он опирается.",
      "Произведения отрезков пересекающихся хорд равны.",
      "Квадрат касательной из внешней точки равен произведению внешней части секущей на всю секущую.",
      "Длина окружности равна 2πR, площадь круга равна πR².",
      "Длина дуги и площадь сектора пропорциональны центральному углу.",
    ],
  },
  {
    title: "Справка: вписанная и описанная окружности",
    diagram: "circle",
    keywords: [/вписанн.*окруж/, /описанн.*окруж/, /радиус вписанн/, /радиус описанн/, /около окружности/, /вокруг окружности/],
    facts: [
      "Окружность, вписанная в многоугольник, касается всех его сторон.",
      "Площадь треугольника через радиус вписанной окружности: S = r·p, где p — полупериметр.",
      "В прямоугольном треугольнике радиус описанной окружности равен половине гипотенузы.",
      "В правильном треугольнике R = a/√3, r = a√3/6.",
      "В четырёхугольнике, описанном около окружности, суммы противоположных сторон равны.",
    ],
  },
  {
    title: "Справка: треугольники",
    diagram: "triangle",
    keywords: [/треугольник/, /углы треугольника/, /неравенство треугольника/, /внешний угол/, /сторон[аы] треугольника/],
    facts: [
      "Сумма внутренних углов треугольника равна 180°.",
      "Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним.",
      "В равнобедренном треугольнике углы при основании равны.",
      "Неравенство треугольника: каждая сторона меньше суммы двух других и больше их разности.",
      "Периметр треугольника равен сумме длин всех его сторон.",
    ],
  },
  {
    title: "Справка: параллелограмм и ромб",
    diagram: "parallelogram",
    keywords: [/параллелограмм/, /ромб/],
    facts: [
      "В параллелограмме противоположные стороны равны и параллельны, противоположные углы равны.",
      "Соседние углы параллелограмма в сумме дают 180°.",
      "Площадь параллелограмма равна произведению стороны на проведённую к ней высоту.",
      "Площадь параллелограмма также равна ab·sin α.",
      "У ромба все стороны равны, диагонали перпендикулярны и делят углы пополам.",
      "Площадь ромба равна половине произведения его диагоналей.",
    ],
  },
  {
    title: "Справка: прямоугольник и квадрат",
    diagram: "rectangle",
    keywords: [/прямоугольник/, /квадрат/, /диагональ квадрата/, /диагонали прямоугольника/],
    facts: [
      "Площадь прямоугольника равна произведению его соседних сторон.",
      "Периметр прямоугольника равен удвоенной сумме соседних сторон.",
      "Диагональ прямоугольника находится по теореме Пифагора.",
      "У квадрата все стороны равны, диагональ квадрата равна a√2.",
      "Окружность, описанная около прямоугольника, имеет диаметр, равный диагонали прямоугольника.",
    ],
  },
  {
    title: "Справка: трапеция",
    diagram: "trapezoid",
    keywords: [/трапец/, /основани[яе].*трапец/, /средняя линия трапеции/],
    facts: [
      "Трапеция — четырёхугольник, у которого две стороны параллельны. Эти стороны называются основаниями.",
      "Средняя линия трапеции равна полусумме оснований.",
      "Площадь трапеции равна произведению средней линии на высоту.",
      "В равнобедренной трапеции боковые стороны равны, а высоты образуют с основаниями равные прямоугольные треугольники.",
      "Диагонали трапеции пересекаются и делятся в отношении оснований.",
    ],
  },
  {
    title: "Справка: правильные многоугольники",
    diagram: "polygon",
    keywords: [/правильн.*многоугольник/, /правильн.*шестиугольник/, /правильн.*восьмиугольник/, /внутренних углов/, /пятиугольник/, /шестиугольник/],
    facts: [
      "Правильный многоугольник имеет равные стороны и равные углы.",
      "Сумма внутренних углов n-угольника равна (n − 2)·180°.",
      "Площадь правильного многоугольника равна половине произведения периметра на апофему.",
      "В правильном шестиугольнике сторона равна радиусу описанной окружности.",
    ],
  },
  {
    title: "Справка: углы при прямых",
    diagram: "intersecting-lines",
    keywords: [/смежн/, /вертикальн/, /односторонн/, /разв[её]рнутый угол/, /параллельн.*прям/],
    facts: [
      "Смежные углы имеют общую сторону, а две другие стороны образуют прямую; их сумма равна 180°.",
      "Вертикальные углы равны.",
      "Развёрнутый угол равен 180°.",
      "При параллельных прямых и секущей соответственные и накрест лежащие углы равны.",
      "Односторонние углы при параллельных прямых и секущей в сумме дают 180°.",
    ],
  },
];

const DEFAULT_REFERENCE = {
  title: "Справка: базовые факты планиметрии",
  diagram: "triangle",
  facts: [
    "Перед решением полезно выписать известные величины и отметить, какую величину требуется найти.",
    "Часто используются суммы углов, формулы площади, теорема Пифагора, подобие и свойства окружностей.",
    "Единицы измерения в ответ обычно не вводятся, если поле просит числовой ответ.",
  ],
};

function theorySearchText(template, variant) {
  return `${template.name} ${template.family || ""} ${variant.condition || ""}`.toLowerCase();
}

function referenceInfoForTask(template, variant) {
  if (variant.reference) {
    return variant.reference;
  }

  const searchText = theorySearchText(template, variant);
  const incircleReference = REFERENCE_TOPICS.find((topic) => topic.title === "Справка: вписанная и описанная окружности");

  if (incircleReference?.keywords.some((pattern) => pattern.test(searchText))) {
    return incircleReference;
  }

  return REFERENCE_TOPICS.find((topic) => topic.keywords.some((pattern) => pattern.test(searchText))) || DEFAULT_REFERENCE;
}

function renderReferenceParagraphs(facts) {
  return facts.map((fact) => `<p>${escapeHtml(fact)}</p>`).join("");
}

function openReferenceInfo() {
  if (!state.current) {
    return;
  }

  const { template, variant } = state.current;
  const reference = referenceInfoForTask(template, variant);

  elements.referenceTitle.textContent = reference.title;
  elements.referenceDiagram.innerHTML = diagramFor(reference.diagram || variant.diagramType || "triangle");
  elements.referenceBody.innerHTML = renderReferenceParagraphs(reference.facts || DEFAULT_REFERENCE.facts);
  elements.referenceModal.hidden = false;
  elements.referenceClose.focus();
}

function closeReferenceInfo() {
  elements.referenceModal.hidden = true;
  elements.referenceInfo.focus();
}

function handleReferenceModalClick(event) {
  if (event.target === elements.referenceModal) {
    closeReferenceInfo();
  }
}

function handleReferenceEscape(event) {
  if (event.key === "Escape" && !elements.referenceModal.hidden) {
    event.preventDefault();
    closeReferenceInfo();
  }
}

function loadStats() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats));
  } catch {
    // Local persistence is a convenience fallback; the trainer can still run without it.
  }
}

async function postJson(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

function applyRemoteStats(templateId, record) {
  if (!record || typeof record !== "object") {
    return;
  }

  const correct = Number(record.correct) || 0;
  const emaSeconds = record.emaSeconds === null || record.emaSeconds === undefined ? null : Number(record.emaSeconds);
  const correctTimeSeconds =
    record.correctTimeSeconds === null || record.correctTimeSeconds === undefined
      ? correct > 0
        ? emaSeconds
        : null
      : Number(record.correctTimeSeconds);

  state.stats[templateId] = {
    attempts: Number(record.attempts) || 0,
    correct,
    views: Number(record.views) || 0,
    answered: Number(record.answered) || 0,
    emaSeconds,
    correctTimeSeconds,
  };
  saveStats();
  renderStats();
}

function applyRemoteStatsMap(records) {
  if (!records || typeof records !== "object") {
    return;
  }

  Object.entries(records).forEach(([templateId, record]) => {
    applyRemoteStats(templateId, record);
  });
}

function sendBeaconJson(path, payload) {
  if (!navigator.sendBeacon) {
    return false;
  }

  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  return navigator.sendBeacon(path, blob);
}

function resolveRemoteAttempt(attempt, endpoint, payload, preferBeacon = false) {
  if (!USE_REMOTE_STATS || !attempt.remoteStart) {
    return;
  }

  attempt.remoteStart
    .then(() => {
      if (!attempt.remoteId) {
        return null;
      }

      const path = `/api/attempts/${encodeURIComponent(attempt.remoteId)}/${endpoint}`;
      const body = { ...payload, templateId: attempt.templateId };

      if (preferBeacon && sendBeaconJson(path, body)) {
        return null;
      }

      return postJson(path, body);
    })
    .then((data) => {
      if (data?.stats) {
        applyRemoteStats(attempt.templateId, data.stats);
      }
    })
    .catch(() => {
      // The local cache already contains the optimistic update.
    });
}

function ensureStats(templateId) {
  if (!state.stats[templateId]) {
    state.stats[templateId] = {
      attempts: 0,
      correct: 0,
      views: 0,
      answered: 0,
      emaSeconds: null,
      correctTimeSeconds: null,
    };
  }

  if (!Object.prototype.hasOwnProperty.call(state.stats[templateId], "correctTimeSeconds")) {
    state.stats[templateId].correctTimeSeconds =
      state.stats[templateId].correct > 0 && state.stats[templateId].emaSeconds !== null
        ? Number(state.stats[templateId].emaSeconds)
        : null;
  }

  return state.stats[templateId];
}

function completedAttempts(templateId) {
  const record = ensureStats(templateId);
  const activeCurrentAttempt =
    state.attempt?.templateId === templateId && state.attempt.resolved === false ? 1 : 0;
  return Math.max(0, record.attempts - activeCurrentAttempt);
}

function taskDifficulty(templateId) {
  const record = ensureStats(templateId);
  const attempts = completedAttempts(templateId);
  const maxCorrectTime = maxCorrectAnswerTime();
  const correctRatio = attempts > 0 ? record.correct / attempts : 0;
  const timeRatio =
    maxCorrectTime > 0 && record.correctTimeSeconds !== null
      ? Math.min(1, Number(record.correctTimeSeconds) / maxCorrectTime)
      : 0;
  const difficulty = 1 - 0.5 * correctRatio - 0.5 * timeRatio;

  return Math.max(0, Math.min(1, difficulty));
}

function maxCorrectAnswerTime() {
  return taskTemplates.reduce((maxTime, template) => {
    const record = ensureStats(template.id);
    const value = record.correctTimeSeconds === null ? 0 : Number(record.correctTimeSeconds);
    return Number.isFinite(value) && value > maxTime ? value : maxTime;
  }, 0);
}

function compareTemplates(first, second) {
  const attemptsDiff = completedAttempts(first.id) - completedAttempts(second.id);

  if (attemptsDiff !== 0) {
    return attemptsDiff;
  }

  const difficultyDiff = taskDifficulty(first.id) - taskDifficulty(second.id);

  if (difficultyDiff !== 0) {
    return difficultyDiff;
  }

  return taskTemplates.indexOf(first) - taskTemplates.indexOf(second);
}

function sortedTemplates(excludedTemplateId = null, templates = taskTemplates) {
  return templates
    .filter((item) => item.id !== excludedTemplateId)
    .slice()
    .sort(compareTemplates);
}

function beginAttempt(templateId) {
  const record = ensureStats(templateId);
  record.attempts += 1;
  const localId =
    globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  state.attempt = {
    localId,
    templateId,
    startedAt: Date.now(),
    resolved: false,
    viewLogged: false,
    remoteId: null,
    remoteStart: null,
  };

  if (USE_REMOTE_STATS) {
    const attempt = state.attempt;
    state.attempt.remoteStart = postJson("/api/attempts", { templateId })
      .then((data) => {
        attempt.remoteId = data.attemptId;
        if (state.attempt?.localId === localId) {
          state.attempt.remoteId = data.attemptId;
        }
        applyRemoteStats(templateId, data.stats);
      })
      .catch(() => {
        if (state.attempt?.localId === localId) {
          state.attempt.remoteStart = null;
        }
      });
  }

  saveStats();
  renderStats();
}

function markAbandonedView() {
  if (!state.attempt || state.attempt.resolved || state.attempt.viewLogged) {
    return;
  }

  const attempt = state.attempt;
  const record = ensureStats(state.attempt.templateId);
  record.views += 1;
  state.attempt.viewLogged = true;
  state.attempt.resolved = true;
  saveStats();
  renderStats();
  resolveRemoteAttempt(attempt, "view", {}, true);
}

function registerAttempt({ source, isCorrect = false }) {
  if (!state.attempt || state.attempt.resolved) {
    return;
  }

  const attempt = state.attempt;
  const record = ensureStats(state.attempt.templateId);
  const elapsedSeconds = Math.max(1, Math.round((Date.now() - state.attempt.startedAt) / 1000));

  if (source === "answer") {
    record.answered += 1;
    record.emaSeconds =
      record.emaSeconds === null
        ? elapsedSeconds
        : EMA_ALPHA * elapsedSeconds + (1 - EMA_ALPHA) * record.emaSeconds;

    if (isCorrect) {
      record.correctTimeSeconds =
        record.correctTimeSeconds === null
          ? elapsedSeconds
          : (record.correctTimeSeconds * record.correct + elapsedSeconds) / (record.correct + 1);
      record.correct += 1;
    }
  }

  state.attempt.resolved = true;
  saveStats();
  renderStats();

  resolveRemoteAttempt(attempt, source === "answer" ? "answer" : "reveal", {
    correct: Boolean(isCorrect),
    elapsedSeconds,
  });
}

function renderStats() {
  if (!state.current) {
    elements.taskStats.textContent = "";
    return;
  }

  const record = ensureStats(state.current.template.id);
  const attempts = completedAttempts(state.current.template.id);
  const difficulty = taskDifficulty(state.current.template.id);
  const time = record.correctTimeSeconds === null ? "нет данных" : formatDuration(record.correctTimeSeconds);

  elements.taskStats.textContent = `сложность: ${formatNumber(difficulty)} · попыток: ${attempts} · правильных решений: ${record.correct} · среднее время правильного ответа: ${time}`;
}

function formatDuration(seconds) {
  const value = Math.round(seconds);
  if (value < 60) {
    return `${value} с`;
  }
  const minutes = Math.floor(value / 60);
  const rest = value % 60;
  return `${minutes} мин ${rest} с`;
}

function createTask(templateId, excludedTemplateId = null) {
  if (state.attempt && !state.attempt.resolved) {
    markAbandonedView();
  }

  const template = templateId
    ? taskTemplates.find((item) => item.id === templateId)
    : (sortedTemplates(excludedTemplateId)[0] || sortedTemplates()[0]);
  const variant = template.create();

  state.current = { template, variant };
  renderTask();
  beginAttempt(template.id);
}

function createSimilarTask() {
  const currentTemplate = state.current?.template;

  if (!currentTemplate) {
    createTask();
    return;
  }

  const sameFamily = taskTemplates.filter(
    (template) => template.family && template.family === currentTemplate.family && template.id !== currentTemplate.id,
  );
  const nextSimilar = sortedTemplates(null, sameFamily)[0];

  createTask(nextSimilar?.id || currentTemplate.id);
}

function multipleNumericAnswerHint(variant) {
  const answers = numericAnswers(variant);

  if (answers.length <= 1) {
    return "";
  }

  const format = answers.map(() => "число").join(" или ");
  return `В этой задаче есть несколько правильных вариантов ответа. Формат ответа: ${format}; введите только один вариант без единиц измерения.`;
}

function answerFormatHint(variant, review = false) {
  if (review) {
    return "Ответ уже введён. Новая попытка не создаётся.";
  }

  const multiAnswerHint = multipleNumericAnswerHint(variant);

  if (multiAnswerHint) {
    return multiAnswerHint;
  }

  if (variant.answerHint) {
    return variant.answerHint;
  }

  return "";
}

function updatePreviousButton() {
  elements.previousTask.disabled = !state.lastAnsweredTask;
}

function formatGrade(grade) {
  const value = String(grade || DEFAULT_GRADE).trim();
  return /класс/i.test(value) ? value : `${value} класс`;
}

function taskImageMarkup() {
  return `<img class="task-picture" src="${TASK_IMAGE_SRC}" width="1920" height="1440" alt="${TASK_IMAGE_ALT}">`;
}

function renderTask() {
  const { template, variant } = state.current;
  const review = state.current.review;

  elements.taskKind.textContent = `${template.name} · ${formatGrade(template.grade || variant.grade)}`;
  elements.taskText.textContent = variant.condition;
  elements.diagram.innerHTML = taskImageMarkup();
  elements.diagram.hidden = true;
  elements.diagramToggle.textContent = "показать чертёж";
  elements.diagramToggle.setAttribute("aria-expanded", "false");
  elements.answerHint.textContent = answerFormatHint(variant, review);
  elements.answerInput.value = review ? state.current.userAnswer : "";
  elements.answerInput.disabled = Boolean(review);
  elements.checkAnswer.disabled = Boolean(review);
  elements.showSolution.disabled = Boolean(review);
  elements.answerStatus.textContent = "";
  updatePreviousButton();

  if (review) {
    elements.solution.hidden = false;
    elements.solution.className = `solution solution--${state.current.correct ? "correct" : "wrong"}`;
    elements.solutionTitle.textContent = state.current.correct ? "Предыдущая задача: верно" : "Предыдущая задача: ответ не совпал";
    elements.solutionBody.innerHTML = variant.solution;
    elements.solutionAnswer.textContent = `Ответ: ${displayAnswer(variant)}.`;
    return;
  }

  elements.solution.hidden = true;
  elements.solution.className = "solution";
  elements.solutionTitle.textContent = "";
  elements.solutionBody.innerHTML = "";
  elements.solutionAnswer.textContent = "";
  elements.answerInput.focus();
}

function showPreviousTask() {
  if (!state.lastAnsweredTask) {
    return;
  }

  if (state.attempt && !state.attempt.resolved) {
    markAbandonedView();
  }

  state.current = {
    ...state.lastAnsweredTask,
    review: true,
  };
  state.attempt = null;
  renderTask();
  renderStats();
}

function parseAnswer(value) {
  const normalized = value.trim().replace(/\s+/g, "").replace(",", ".");
  if (!normalized) {
    return null;
  }

  const fraction = normalized.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const numerator = Number(fraction[1]);
    const denominator = Number(fraction[2]);
    return denominator === 0 ? null : numerator / denominator;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeTextAnswer(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[−–—]/g, "-")
    .replace(/：/g, ":");
}

function numericAnswers(variant) {
  if (Array.isArray(variant.answers)) {
    return variant.answers.filter((answer) => Number.isFinite(answer));
  }

  return Number.isFinite(variant.answer) ? [variant.answer] : [];
}

function hasTextAnswers(variant) {
  return Array.isArray(variant.acceptedText) && variant.acceptedText.length > 0;
}

function isCorrectAnswer(rawAnswer) {
  const { variant } = state.current;
  const tolerance = variant.tolerance ?? 0.01;
  const normalized = normalizeTextAnswer(rawAnswer);

  if (hasTextAnswers(variant)) {
    const textMatches = variant.acceptedText.some((answer) => normalizeTextAnswer(answer) === normalized);

    if (textMatches) {
      return true;
    }
  }

  const parsedAnswer = parseAnswer(rawAnswer);

  if (parsedAnswer === null) {
    return false;
  }

  return numericAnswers(variant).some((answer) => Math.abs(parsedAnswer - answer) <= tolerance);
}

function displayAnswer(variant) {
  if (variant.answerText) {
    return variant.answerText;
  }

  const answers = numericAnswers(variant);

  if (answers.length > 1) {
    return `${answers.map((answer) => withUnit(answer, variant.unit)).join(" или ")}`;
  }

  return withUnit(answers[0], variant.unit);
}

function submitAnswer(event) {
  event.preventDefault();

  if (!state.current || !state.attempt || state.attempt.resolved) {
    return;
  }

  const rawAnswer = elements.answerInput.value;
  const parsed = parseAnswer(rawAnswer);

  if (!rawAnswer.trim()) {
    elements.answerStatus.textContent = "Введите ответ.";
    elements.answerInput.focus();
    return;
  }

  if (parsed === null && !hasTextAnswers(state.current.variant)) {
    elements.answerStatus.textContent = "Введите числовой ответ.";
    elements.answerInput.focus();
    return;
  }

  const correct = isCorrectAnswer(rawAnswer);
  registerAttempt({ source: "answer", isCorrect: correct });
  state.lastAnsweredTask = {
    template: state.current.template,
    variant: state.current.variant,
    userAnswer: rawAnswer,
    correct,
  };
  updatePreviousButton();
  showSolution(correct ? "correct" : "wrong", rawAnswer);
}

function revealSolution() {
  if (!state.current || !state.attempt || state.attempt.resolved) {
    return;
  }

  const rawAnswer = elements.answerInput.value;
  registerAttempt({ source: "solution", isCorrect: false });
  showSolution("revealed", rawAnswer);
}

function showSolution(mode, rawAnswer) {
  const { variant } = state.current;
  const correct = rawAnswer.trim() !== "" && isCorrectAnswer(rawAnswer);

  elements.answerInput.disabled = true;
  elements.checkAnswer.disabled = true;
  elements.showSolution.disabled = true;
  elements.answerStatus.textContent = "";

  elements.solution.hidden = false;
  elements.solution.className = `solution solution--${mode}`;
  elements.solutionTitle.textContent = solutionTitle(mode, correct);
  elements.solutionBody.innerHTML = variant.solution;
  elements.solutionAnswer.textContent = `Ответ: ${displayAnswer(variant)}.`;
}

function solutionTitle(mode, typedCorrectly) {
  if (mode === "correct") {
    return "Верно";
  }
  if (mode === "wrong") {
    return "Ответ не совпал";
  }
  if (typedCorrectly) {
    return "Решение открыто, попытка не засчитана";
  }
  return "Решение открыто";
}

function toggleDiagram() {
  const nextHidden = !elements.diagram.hidden;
  elements.diagram.hidden = nextHidden;
  elements.diagramToggle.textContent = nextHidden ? "показать чертёж" : "скрыть чертёж";
  elements.diagramToggle.setAttribute("aria-expanded", String(!nextHidden));
}

function handleEnterForNextTask(event) {
  if (
    event.key !== "Enter" ||
    event.isComposing ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey ||
    !state.current ||
    !state.attempt?.resolved ||
    elements.solution.hidden ||
    !elements.referenceModal.hidden
  ) {
    return;
  }

  event.preventDefault();
  createTask(null, state.current.template.id);
}

function parseCssColor(value) {
  const color = value.trim();

  if (color.startsWith("#")) {
    const hex = color.slice(1);
    if (hex.length === 3) {
      return hex.split("").map((item) => parseInt(item + item, 16));
    }
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }

  const rgb = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : [244, 241, 234];
}

function syncDiagramColor() {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const pageBackground = styles.getPropertyValue("--page-bg") || getComputedStyle(document.body).backgroundColor;
  const [red, green, blue] = parseCssColor(pageBackground);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  root.style.setProperty("--diagram-color", luminance < 0.48 ? "#ffffff" : "#101413");
}

elements.answerForm.addEventListener("submit", submitAnswer);
elements.referenceInfo.addEventListener("click", openReferenceInfo);
elements.referenceClose.addEventListener("click", closeReferenceInfo);
elements.referenceModal.addEventListener("click", handleReferenceModalClick);
elements.showSolution.addEventListener("click", revealSolution);
elements.sameTask.addEventListener("click", createSimilarTask);
elements.previousTask.addEventListener("click", showPreviousTask);
elements.nextTask.addEventListener("click", () => createTask(null, state.current?.template.id));
elements.diagramToggle.addEventListener("click", toggleDiagram);
document.addEventListener("keydown", handleEnterForNextTask);
document.addEventListener("keydown", handleReferenceEscape);
window.addEventListener("pagehide", markAbandonedView);
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncDiagramColor);

async function initialize() {
  syncDiagramColor();

  if (USE_REMOTE_STATS) {
    try {
      const response = await fetch("/api/stats", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        applyRemoteStatsMap(data.stats);
      }
    } catch {
      // The page keeps working from localStorage if the shared stats endpoint is unavailable.
    }
  }

  createTask();
}

initialize();
