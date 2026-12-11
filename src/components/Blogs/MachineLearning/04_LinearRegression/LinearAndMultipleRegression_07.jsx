import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../../../UI/Footer";

/* ------------------------------------------------------------------ */
/*  DATA  (only the content from the notes)                            */
/* ------------------------------------------------------------------ */

const CONCEPTS = [
  {
    id: "simple-linear-regression",
    name: "Simple Linear Regression",
    blocks: [
      {
        type: "text",
        text: "Simple Linear Regression predicts a number (output) from ONE input column by fitting the best straight line through the data.",
      },
      {
        type: "formula",
        title: "Formula",
        lines: [{ f: "y = m·x + b" }],
        points: [
          "`m` = slope = how much y changes when x increases by 1.",
          "`b` = intercept = value of y when x = 0.",
        ],
      },
      { type: "example", text: "salary = m × (years of experience) + b" },
      {
        type: "points",
        title: "How it finds the best line",
        points: [
          "It tries many lines and picks the one with the smallest total squared error (actual - predicted)². This is called Least Squares.",
        ],
      },
      {
        type: "formula",
        lines: [
          { f: "m = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²" },
          { f: "b = ȳ − m·x̄", n: "x̄ = mean of x, ȳ = mean of y" },
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "Only ONE input column. More than one input = Multiple Linear Regression (next topic).",
          "Output must be a continuous number (price, bill, salary), not a category.",
          'Input X must be 2D (`df[["tenure"]]`), output y is 1D (`df["TotalCharges"]`).',
          "Positive slope = y increases with x, negative slope = y decreases with x.",
          "Outliers pull the line towards them, so check for outliers first.",
          "Same rule: fit only on train data, predict on test, otherwise it is DATA LEAKAGE.",
        ],
      },
      {
        type: "code",
        code: `from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit(X_train, y_train)          # learns m and b from train only

model.coef_[0]                       # slope (m)
model.intercept_                     # intercept (b)
model.predict(X_test)                # uses what train learned
model.predict([[24]])                # predict for a new value (tenure = 24)`,
      },
    ],
  },
  {
    id: "multiple-linear-regression",
    name: "Multiple Linear Regression",
    blocks: [
      {
        type: "text",
        text: "Multiple Linear Regression predicts a number (output) from TWO OR MORE input columns by fitting the best flat plane (hyperplane) through the data.",
      },
      {
        type: "formula",
        title: "Formula",
        lines: [{ f: "y = b0 + b1·x1 + b2·x2 + ... + bn·xn" }],
        points: [
          "`b0` = intercept.",
          "`b1`, `b2` ... = coefficients, one for each input column.",
          "`b1` = how much y changes when x1 increases by 1, keeping all other columns FIXED.",
        ],
      },
      { type: "example", text: "price = b0 + b1·(area) + b2·(bedrooms) + b3·(location score)" },
      {
        type: "points",
        title: "How it finds the best line",
        points: [
          "Same as Simple LR: Least Squares (smallest total squared error).",
          "With many columns it solves it using matrices (Normal Equation): `B = (XᵀX)⁻¹ Xᵀy`.",
          "sklearn does this for us, we only call `fit()`.",
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "Simple LR = 1 input, Multiple LR = 2 or more inputs, code is almost the same.",
          "Output must still be a continuous number.",
          "Text columns must be encoded first (One-Hot / Ordinal), model only takes numbers.",
          "Coefficients can be compared with each other only if columns are on the same scale, so use Standardization first.",
          "If two input columns are highly correlated (Multicollinearity), the coefficients become unstable and unreliable.",
          "Adding a useless column can still increase R², so check Adjusted R².",
          "Same rule: fit only on train data, predict on test, otherwise it is DATA LEAKAGE.",
        ],
      },
      {
        type: "code",
        code: `from sklearn.linear_model import LinearRegression

X = df[["tenure", "MonthlyCharges"]]      # 2 or more columns
y = df["TotalCharges"]

model = LinearRegression()
model.fit(X_train, y_train)               # learns b0, b1, b2 from train only

model.coef_                               # [b1, b2]
model.intercept_                          # b0
model.predict(X_test)                     # uses what train learned
model.predict([[24, 70]])                 # new value (tenure=24, MonthlyCharges=70)`,
      },
    ],
  },
  {
    id: "regression-metrics",
    name: "Regression Metrics",
    blocks: [
      {
        type: "text",
        text: "Regression metrics are numbers that tell how good the model's predictions are, by comparing actual values (y) with predicted values (ŷ).",
      },
      {
        type: "formula",
        title: "Error",
        lines: [{ f: "eᵢ = yᵢ − ŷᵢ", n: "actual − predicted, n = number of predictions" }],
      },
      {
        type: "formula",
        title: "Formulas",
        lines: [
          { f: "MAE = (1/n) · Σ |eᵢ|", n: "Mean Absolute Error" },
          { f: "MSE = (1/n) · Σ eᵢ²", n: "Mean Squared Error" },
          { f: "RMSE = √MSE", n: "Root Mean Squared Error" },
          { f: "R² = 1 − (SS_res / SS_tot)" },
          { f: "SS_res = Σ (yᵢ − ŷᵢ)²", n: "model's error", indent: true },
          { f: "SS_tot = Σ (yᵢ − ȳ)²", n: "error if we always predict the mean", indent: true },
          { f: "Adjusted R² = 1 − (1 − R²)(n − 1) / (n − k − 1)", n: "k = number of input columns" },
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "MAE, MSE, RMSE = error, LOWER is better. R², Adjusted R² = score, HIGHER is better (max 1).",
          "MAE and RMSE are in the same unit as y (₹, $). MSE is in squared unit, so it is hard to read.",
          "MAE treats all errors equally, RMSE punishes big errors much more (RMSE >= MAE always).",
          "MAE = easy to explain. RMSE = use when big mistakes are costly.",
          "R² = 1 -> perfect, R² = 0 -> no better than predicting the mean, R² < 0 -> worse than the mean.",
          "R² always goes UP when a column is added, even a useless one. Adjusted R² goes up only if the column really helps.",
          "Adjusted R² <= R² always.",
          "Calculate metrics on TEST data, not train data.",
        ],
      },
      {
        type: "code",
        code: `import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

y_pred = model.predict(X_test)

mae  = mean_absolute_error(y_test, y_pred)
mse  = mean_squared_error(y_test, y_pred)
rmse = np.sqrt(mse)
r2   = r2_score(y_test, y_pred)

n, k = X_test.shape
adj_r2 = 1 - (1 - r2) * (n - 1) / (n - k - 1)      # sklearn has no built-in for this`,
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  SMALL HELPERS                                                      */
/* ------------------------------------------------------------------ */

// Lightweight Python highlighter: comments, strings, keywords, numbers
const TOKEN =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(from|import|as|class|def|return|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm;

const TOKEN_CLASS = [
  null,
  "italic text-stone-400 dark:text-stone-500", // comment
  "text-emerald-700 dark:text-emerald-300", // string
  "font-semibold text-violet-700 dark:text-violet-300", // keyword
  "text-sky-700 dark:text-sky-300", // number
];

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);

  const parts = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) parts.push(code.slice(last, m.index));
    const group = [1, 2, 3, 4].find((i) => m[i] !== undefined);
    parts.push(
      <span key={m.index} className={TOKEN_CLASS[group]}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  parts.push(code.slice(last));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      /* clipboard not available */
    }
  };

  return (
    <div className="relative">
      <button
        onClick={copy}
        className="absolute right-2 top-2 z-10 cursor-pointer rounded-md border border-stone-200 dark:border-white/10 bg-white/90 dark:bg-stone-900/90 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/10 hover:border-stone-300 dark:hover:border-white/20 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 print:hidden"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="overflow-x-auto rounded-lg border border-stone-200 dark:border-white/10 bg-stone-100/70 dark:bg-black/40 px-4 sm:px-5 pt-12 pb-4 sm:pt-4 text-[12.5px] sm:text-sm leading-relaxed font-mono text-stone-800 dark:text-stone-200">
        <code>{parts}</code>
      </pre>
    </div>
  );
}

// Renders `inline code` inside plain strings
function Inline({ text }) {
  return text.split("`").map((chunk, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="rounded bg-stone-200/70 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.86em] text-stone-900 dark:text-stone-100 break-words"
      >
        {chunk}
      </code>
    ) : (
      <span key={i}>{chunk}</span>
    )
  );
}

function Label({ children }) {
  return <p className="mb-3 text-sm font-semibold tracking-wide text-teal-800 dark:text-teal-300">{children}</p>;
}

function Points({ points }) {
  return (
    <ul className="space-y-3">
      {points.map((p, i) => (
        <li key={i} className="flex gap-3.5 text-base sm:text-[17px] leading-7 text-stone-700 dark:text-stone-300">
          <span
            className="mt-[0.8em] h-1 w-3 flex-shrink-0 rounded-full bg-teal-700 dark:bg-teal-400"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            <Inline text={p} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// Formula panel: serif italic, like a textbook equation
function Formula({ title, lines, points }) {
  return (
    <div>
      {title && <Label>{title}</Label>}
      <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-5 py-4 space-y-2">
        {lines.map((line, i) => (
          <div key={i} className={line.indent ? "pl-6" : ""}>
            <div className="whitespace-nowrap font-serif text-lg sm:text-xl italic leading-8 text-stone-900 dark:text-stone-100">
              {line.f}
            </div>
            {line.n && <div className="text-sm leading-6 text-stone-500 dark:text-stone-400">{line.n}</div>}
          </div>
        ))}
      </div>
      {points && (
        <div className="mt-5">
          <Points points={points} />
        </div>
      )}
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    case "text":
      return (
        <p className="max-w-[62ch] text-lg sm:text-xl leading-8 text-stone-800 dark:text-stone-200">
          <Inline text={block.text} />
        </p>
      );
    case "formula":
      return <Formula title={block.title} lines={block.lines} points={block.points} />;
    case "example":
      return (
        <div className="rounded-lg border border-teal-200 dark:border-teal-300/20 bg-teal-50/70 dark:bg-teal-400/10 px-4 py-3">
          <p className="text-sm font-semibold text-stone-600 dark:text-stone-400">Example</p>
          <p className="mt-1 font-serif text-lg italic text-stone-900 dark:text-stone-100 break-words">
            {block.text}
          </p>
        </div>
      );
    case "points":
      return (
        <div>
          <Label>{block.title}</Label>
          <Points points={block.points} />
        </div>
      );
    case "code":
      return (
        <div>
          <Label>Code</Label>
          <CodeBlock code={block.code} />
        </div>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/*  QUIZ — 5 questions, localStorage-backed (30-minute attempt)        */
/* ------------------------------------------------------------------ */

const QUIZ_STORAGE_KEY = "quiz:linear-multiple-regression-07:attempt";
const ATTEMPT_MS = 30 * 60 * 1000;

const QUIZ_QUESTIONS = [
  {
    question: "What is the key difference between Simple and Multiple Linear Regression?",
    options: [
      "Simple uses one input column; Multiple uses two or more input columns.",
      "Simple predicts a category; Multiple predicts a number.",
      "Simple uses Least Squares; Multiple uses a totally different method.",
      "Simple requires encoded inputs; Multiple takes text directly.",
    ],
    correct: 0,
    explanation:
      "Simple LR fits a line (one input). Multiple LR fits a hyperplane (2+ inputs). Both use Least Squares (smallest total squared error) and both predict a continuous number.",
  },
  {
    question: "How does Linear Regression find the best line?",
    options: [
      "It picks the first line it tries.",
      "It picks the line with the largest total squared error.",
      "It picks the line with the smallest total squared error — Least Squares.",
      "It always passes through every point.",
    ],
    correct: 2,
    explanation:
      "Least Squares: try many lines, and pick the one that minimizes Σ (actual − predicted)². That is the 'best' line.",
  },
  {
    question: "In `y = b0 + b1·x1 + b2·x2`, what does b1 mean?",
    options: [
      "How much y changes when x1 increases by 1, keeping all other columns fixed.",
      "How much x1 changes when y increases by 1.",
      "The total of x1 plus x2.",
      "The value of y when x1 = 0 and x2 = 0.",
    ],
    correct: 0,
    explanation:
      "Each coefficient gives the effect of that column on y while holding the others fixed. The value of y when all x = 0 is b0 (the intercept), not b1.",
  },
  {
    question: "You add a useless column to a Linear Regression model. What typically happens to R² and Adjusted R²?",
    options: [
      "R² stays the same, Adjusted R² goes up.",
      "R² goes up (even for a useless column), Adjusted R² goes up only if the column really helps — and Adjusted R² ≤ R² always.",
      "Both R² and Adjusted R² always go down.",
      "Both always stay exactly the same.",
    ],
    correct: 1,
    explanation:
      "R² never decreases when a column is added — it can only stay the same or go up, even for a useless column. Adjusted R² penalizes unnecessary columns, so it goes up only when the new column genuinely helps, and it stays ≤ R².",
  },
  {
    question: "Which statement about MAE and RMSE is correct?",
    options: [
      "MAE and RMSE are always equal.",
      "MAE punishes big errors more than RMSE.",
      "RMSE punishes big errors much more than MAE, and RMSE ≥ MAE always.",
      "MSE and RMSE are in the same unit as y, but MAE is in squared units.",
    ],
    correct: 2,
    explanation:
      "RMSE is the square root of MSE, which squares every error — big errors dominate, so RMSE ≥ MAE always. Use MAE when errors are equal in importance; RMSE when big mistakes are costly. MAE and RMSE are in the same unit as y; MSE is squared.",
  },
];

function makeFreshState(mode = "vertical") {
  const now = Date.now();
  return {
    answers: {},
    mode,
    current: 0,
    submitted: false,
    startedAt: now,
    expiry: now + ATTEMPT_MS,
  };
}

function loadQuizState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    if (typeof data.expiry !== "number" || Date.now() >= data.expiry) {
      try { window.localStorage.removeItem(QUIZ_STORAGE_KEY); } catch {}
      return null;
    }
    return {
      answers: data.answers && typeof data.answers === "object" ? data.answers : {},
      mode: data.mode === "horizontal" ? "horizontal" : "vertical",
      current: Number.isFinite(data.current) ? Math.max(0, data.current) : 0,
      submitted: !!data.submitted,
      startedAt: Number.isFinite(data.startedAt) ? data.startedAt : Date.now(),
      expiry: data.expiry,
    };
  } catch {
    return null;
  }
}

function saveQuizState(state) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota / privacy mode — ignore */
  }
}

function clearQuizState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.removeItem(QUIZ_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function QuestionCard({ index, total, question, selected, submitted, onSelect }) {
  const answered = selected !== undefined;
  const isCorrect = answered && selected === question.correct;

  return (
    <div className="rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-6 py-5">
      <div className="mb-3 flex items-baseline gap-2.5">
        <span className="flex-shrink-0 rounded bg-stone-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:text-teal-300">
          Q{index + 1}
        </span>
        <h3 className="min-w-0 text-[16px] sm:text-[17px] font-semibold leading-snug text-stone-900 dark:text-stone-100">
          {question.question}
          <span className="sr-only"> (Question {index + 1} of {total})</span>
        </h3>
      </div>

      <div role="radiogroup" aria-label={`Question ${index + 1}`} className="space-y-2.5">
        {question.options.map((opt, oi) => {
          const isSelected = selected === oi;
          const showCorrect = answered && oi === question.correct;
          const showWrong = answered && isSelected && oi !== question.correct;

          let cls =
            "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03]";
          if (showCorrect) {
            cls = "border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-400/10";
          } else if (showWrong) {
            cls = "border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-400/10";
          } else if (answered) {
            cls = "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] opacity-70";
          } else if (!submitted) {
            cls =
              "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-teal-700 dark:hover:border-teal-400 hover:bg-teal-50/40 dark:hover:bg-teal-400/5";
          }

          return (
            <button
              key={oi}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted}
              onClick={() => onSelect(oi)}
              className={`flex w-full min-h-[44px] items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-[15px] sm:text-[16px] leading-[1.5] text-stone-800 dark:text-stone-200 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-default ${
                submitted ? "" : "cursor-pointer"
              } ${cls}`}
            >
              <span className="mt-0.5 flex-shrink-0 font-mono text-xs font-semibold text-stone-500 dark:text-stone-400" aria-hidden="true">
                {String.fromCharCode(65 + oi)}
              </span>
              <span className="min-w-0 flex-1 break-words">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-3.5 text-[14px] sm:text-[15px] leading-[1.6]">
          <span
            className={`font-semibold ${
              isCorrect
                ? "text-emerald-800 dark:text-emerald-300"
                : "text-rose-800 dark:text-rose-300"
            }`}
          >
            {isCorrect ? "Correct." : "Incorrect."}
          </span>{" "}
          <span className="text-stone-700 dark:text-stone-300">{question.explanation}</span>
        </div>
      )}
    </div>
  );
}

function Quiz() {
  const [state, setState] = useState(() => loadQuizState() || makeFreshState("vertical"));

  const total = QUIZ_QUESTIONS.length;
  const answeredCount = Object.keys(state.answers).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, i) => acc + (state.answers[i] === q.correct ? 1 : 0),
    0
  );

  /* Persist on every state change */
  useEffect(() => {
    saveQuizState(state);
  }, [state]);

  /* Auto-expire while the tab is open */
  useEffect(() => {
    const id = window.setInterval(() => {
      if (Date.now() >= state.expiry) {
        const fresh = makeFreshState(state.mode);
        setState(fresh);
        saveQuizState(fresh);
      }
    }, 30000);
    return () => window.clearInterval(id);
  }, [state.expiry, state.mode]);

  const selectAnswer = (qi, oi) => {
    if (state.submitted) return;
    setState((s) => ({
      ...s,
      answers: { ...s.answers, [qi]: oi },
    }));
  };

  const setMode = (mode) => setState((s) => ({ ...s, mode }));
  const setCurrent = (current) => setState((s) => ({ ...s, current }));
  const submit = () => setState((s) => ({ ...s, submitted: true }));

  const retest = () => {
    clearQuizState();
    const fresh = makeFreshState(state.mode);
    setState(fresh);
    saveQuizState(fresh);
  };

  const modeBtnCls = (active) =>
    `inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
      active
        ? "bg-teal-700 dark:bg-teal-400 text-white dark:text-stone-900 shadow-sm"
        : "text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
    }`;

  const submitCls =
    "inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full bg-teal-700 dark:bg-teal-400 px-6 text-[15px] sm:text-base font-semibold text-white dark:text-stone-900 transition hover:bg-teal-800 dark:hover:bg-teal-300 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50";

  const navBtnCls = (disabled) =>
    `inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
      disabled
        ? "border-stone-200 dark:border-white/10 text-stone-400 dark:text-stone-600 cursor-not-allowed opacity-60"
        : "cursor-pointer border-stone-300 dark:border-white/15 text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white active:scale-[0.98]"
    }`;

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      className="scroll-mt-6 py-12 border-t border-stone-200 dark:border-white/10"
    >
      <div className="mb-8 flex items-baseline gap-4">
        <span className="font-serif text-3xl sm:text-4xl italic leading-none text-teal-800 dark:text-teal-300" aria-hidden="true">
          ✎
        </span>
        <h2
          id="quiz-heading"
          className="min-w-0 font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-snug text-stone-900 dark:text-white"
        >
          Quiz
        </h2>
      </div>

      <p className="mb-6 max-w-[62ch] text-base sm:text-[17px] leading-7 text-stone-700 dark:text-stone-300">
        {total} questions. Answer all, then submit to see your score. Your progress is saved on this
        device for 30 minutes.
      </p>

      {/* Mode selector */}
      <div
        role="tablist"
        aria-label="Quiz display mode"
        className="mb-6 inline-flex rounded-full border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-1"
      >
        <button
          role="tab"
          aria-selected={state.mode === "vertical"}
          onClick={() => setMode("vertical")}
          className={modeBtnCls(state.mode === "vertical")}
        >
          Vertical
        </button>
        <button
          role="tab"
          aria-selected={state.mode === "horizontal"}
          onClick={() => setMode("horizontal")}
          className={modeBtnCls(state.mode === "horizontal")}
        >
          Horizontal
        </button>
      </div>

      {/* Result banner */}
      {state.submitted && (
        <div className="mb-6 rounded-lg border border-teal-700/30 dark:border-teal-400/30 bg-teal-50 dark:bg-teal-400/10 px-4 sm:px-6 py-5">
          <p className="font-serif text-2xl sm:text-3xl font-medium text-stone-900 dark:text-stone-100">
            Score: {score} / {total}
          </p>
          <p className="mt-1.5 text-[15px] sm:text-[16px] text-stone-700 dark:text-stone-300">
            Correct: {score} · Incorrect: {total - score} —{" "}
            {score === total
              ? "Perfect! You nailed every concept."
              : score >= total * 0.7
              ? "Great work — a solid grasp of the material."
              : score >= total * 0.4
              ? "Good start — revisit the sections you missed."
              : "Keep practising — review the notes and try again."}
          </p>
          <button
            onClick={retest}
            className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-teal-700 dark:bg-teal-400 px-6 text-sm font-semibold text-white dark:text-stone-900 transition hover:bg-teal-800 dark:hover:bg-teal-300 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            Retest
          </button>
        </div>
      )}

      {/* Vertical mode */}
      {state.mode === "vertical" && (
        <div className="space-y-5">
          {QUIZ_QUESTIONS.map((q, qi) => (
            <QuestionCard
              key={qi}
              index={qi}
              total={total}
              question={q}
              selected={state.answers[qi]}
              submitted={state.submitted}
              onSelect={(oi) => selectAnswer(qi, oi)}
            />
          ))}

          {!state.submitted && (
            <div className="pt-1">
              <button
                onClick={submit}
                disabled={answeredCount < total}
                className={submitCls}
              >
                Submit Quiz
              </button>
              {answeredCount < total && (
                <p className="mt-2 text-center text-[13px] text-stone-500 dark:text-stone-400">
                  Answer all questions to submit ({answeredCount}/{total})
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Horizontal mode */}
      {state.mode === "horizontal" && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-400">
              Question {Math.min(state.current + 1, total)} of {total}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-500">
              Answered {answeredCount}/{total}
            </p>
          </div>

          <QuestionCard
            index={state.current}
            total={total}
            question={QUIZ_QUESTIONS[state.current]}
            selected={state.answers[state.current]}
            submitted={state.submitted}
            onSelect={(oi) => selectAnswer(state.current, oi)}
          />

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              onClick={() => setCurrent(Math.max(0, state.current - 1))}
              disabled={state.current === 0}
              className={navBtnCls(state.current === 0)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              Previous
            </button>

            {state.current === total - 1 ? (
              !state.submitted ? (
                <button
                  onClick={submit}
                  disabled={answeredCount < total}
                  className={`${submitCls} w-auto`}
                >
                  Submit Quiz
                </button>
              ) : (
                <span className="text-xs text-stone-500 dark:text-stone-400">Submitted</span>
              )
            ) : (
              <button
                onClick={() => setCurrent(Math.min(total - 1, state.current + 1))}
                className={navBtnCls(false)}
              >
                Next
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

function LinearAndMultipleRegression_07() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrollTop = h.scrollTop || document.body.scrollTop;
      const scrollHeight = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    const h = document.documentElement;
    window.scrollTo({ top: h.scrollHeight, behavior: "smooth" });
  };

  const navItemCls =
    "flex min-h-[44px] w-full cursor-pointer items-center gap-2 px-4 text-[13px] sm:text-sm font-semibold text-stone-700 dark:text-stone-300 transition hover:bg-stone-100 dark:hover:bg-white/10 hover:text-teal-800 dark:hover:text-teal-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-inset";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-500">
      {/* scroll progress */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-teal-700 dark:bg-teal-400 z-50 print:hidden"
        style={{ width: `${progress}%` }}
      />

      {/* compact floating navigation panel */}
      <nav
        aria-label="Page navigation"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-4 z-40 print:hidden"
      >
        <div className="flex flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-white/10 bg-white/90 dark:bg-stone-900/90 backdrop-blur shadow-lg">
          <button onClick={scrollToTop} aria-label="Scroll to top" className={navItemCls}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
            <span>Top</span>
          </button>
          <div className="h-px bg-stone-200 dark:bg-white/10" aria-hidden="true" />
          <button onClick={scrollToBottom} aria-label="Scroll to end of page" className={navItemCls}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
            <span>End</span>
          </button>
        </div>
      </nav>

      {/* Page header */}
      <header className="w-full border-b border-stone-200 dark:border-white/10">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 py-10 sm:py-16">
          <div className="flex items-start justify-between gap-4 sm:gap-6">
            <div className="min-w-0">
              <Link
                to="/blogs"
                className="mb-8 inline-flex items-center gap-2 rounded-full border border-stone-300 dark:border-white/15 px-4 py-2 text-sm font-medium text-stone-700 dark:text-stone-300 transition-colors hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <span aria-hidden="true">←</span>
                <span className="hidden sm:inline">Back to Blogs</span>
                <span className="sm:hidden">Blogs</span>
              </Link>

              <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05] text-stone-900 dark:text-white">
                Linear and Multiple Regression
              </h1>
            </div>
          </div>

          {/* jump links */}
          <nav className="mt-10 flex flex-wrap gap-x-7 gap-y-3" aria-label="Jump to section">
            {CONCEPTS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="border-b border-stone-300 dark:border-white/20 pb-1 text-base font-medium text-stone-700 dark:text-stone-300 transition-colors hover:text-teal-800 hover:border-teal-700 dark:hover:text-teal-300 dark:hover:border-teal-400"
              >
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 sm:px-8 py-14 sm:py-20">
        {CONCEPTS.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            className="scroll-mt-6 py-12 first:pt-0 border-t border-stone-200 dark:border-white/10 first:border-t-0"
          >
            <div className="mb-8 flex items-baseline gap-4">
              <span className="font-serif text-3xl sm:text-4xl italic leading-none text-teal-800 dark:text-teal-300">
                {i + 1}
              </span>
              <h2 className="min-w-0 font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-snug text-stone-900 dark:text-white">
                {c.name}
              </h2>
            </div>

            <div className="space-y-8">
              {c.blocks.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </div>
          </section>
        ))}

        {/* Interactive quiz — after all content, before the footer */}
        <Quiz />
      </main>

      <Footer />
    </div>
  );
}

export default LinearAndMultipleRegression_07;