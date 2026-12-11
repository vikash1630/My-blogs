import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../../../UI/Footer";

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const GROUPS = [
  {
    id: "shape",
    title: "Changing the Shape",
    intro: "Transformers that fix skewed columns so the distribution looks closer to a bell curve.",
    accent: "indigo",
    concepts: [
      {
        id: 1,
        name: "Function Transformer",
        problem:
          "Some columns are highly skewed, but ML models perform well on bell shaped (normal) distributions.",
        definition:
          "FunctionTransformer is a Feature Transformation technique used to apply a mathematical function to existing features.",
        why: "Transformers like this make a column's distribution bell shaped. Standardization is different: it only brings columns to a common scale, so no single column dominates.",
        table: {
          head: ["Function", "Transformation"],
          rows: [
            ["`np.log1p(x)`", "Log transformation"],
            ["`np.sqrt(x)`", "Square root"],
            ["`np.square(x)`", "Squaring"],
            ["`1 / x`", "Reciprocal (x must not be zero)"],
          ],
        },
        formula: "x' = log(1 + x)",
        points: [
          "Log transformation reduces right skewness.",
          "It compresses large values more than small values.",
          "It does not guarantee better model accuracy. Compare results on validation data.",
          "StandardScaler changes the scale but does not remove skewness.",
          "FunctionTransformer changes the shape, when the chosen function does so.",
        ],
        code: `from sklearn.preprocessing import FunctionTransformer
import numpy as np

transformer = FunctionTransformer(np.log1p)
X_transformed = transformer.fit_transform(X)`,
        keypoint: "Skewed column? Try a function transformer. Then compare on validation data.",
      },
      {
        id: 2,
        name: "StandardScaler vs FunctionTransformer",
        definition: "They fix two different problems, so they can be used together.",
        table: {
          head: ["", "FunctionTransformer", "StandardScaler"],
          rows: [
            ["Fixes", "Distribution (shape)", "Scale"],
            ["Used when", "A feature needs its distribution changed", "Features need to be on a comparable scale"],
            ["Example", "Salary has extremely large values, so apply log to reduce right skewness", "Age is 18-60 but Salary is 20,000-10,00,000"],
            ["Helps", "Models that like bell shaped data", "Algorithms like KNN and SVM"],
          ],
        },
        points: [
          "FunctionTransformer can be applied to one or multiple columns.",
          "Both together: apply log to Salary first, then StandardScaler to Age and the transformed Salary.",
        ],
        keypoint: "Skewness problem: consider a transformation. Scale problem: consider a scaler. Both: use both.",
      },
      {
        id: 3,
        name: "Power Transformer",
        problem: "In Function Transformer we guess the function by trial and error.",
        definition:
          "Power Transformer (Box-Cox and Yeo-Johnson) automatically finds the best power (Œª) to make a skewed column look more like a normal distribution.",
        why: "It learns the best Œª from the data for us. The best Œª is the one that makes the data most bell shaped.",
        formula: "y = (x^Œª - 1) / Œª      (when Œª = 0, y = log(x))",
        table: {
          head: ["Œª", "Same as"],
          rows: [
            ["1", "No change"],
            ["0.5", "Square root"],
            ["0", "Log"],
            ["-1", "Reciprocal"],
            ["2", "Square"],
          ],
        },
        points: [
          "The earlier functions are special cases of this formula.",
          "It learns Œª from data, so fit only on train data. Fitting on test data is data leakage.",
          "By default sklearn also standardizes the output (mean 0, std 1).",
          "Check before and after with a histogram or QQ plot.",
          "Not needed for tree models.",
        ],
        code: `from sklearn.preprocessing import PowerTransformer

pt = PowerTransformer(method="yeo-johnson")   # or "box-cox"
X_train_t = pt.fit_transform(X_train)         # learns Œª from train only
X_test_t = pt.transform(X_test)               # reuses train's Œª

pt.lambdas_                                   # Œª of each column

# QQ plot check
import scipy.stats as stats
import matplotlib.pyplot as plt
stats.probplot(X_train["Fare"], dist="norm", plot=plt)`,
        keypoint: "Function Transformer: you pick the function. Power Transformer: the data picks Œª.",
      },
      {
        id: 4,
        name: "Box-Cox vs Yeo-Johnson",
        definition: "The two methods inside PowerTransformer. They differ in which values they accept.",
        table: {
          head: ["", "Box-Cox", "Yeo-Johnson"],
          rows: [
            ["Accepts", "Only x > 0", "Any x (positive, zero, negative)"],
            ["Choice", "Use when all values are positive", "Safer choice"],
          ],
        },
        extra: {
          title: "Yeo-Johnson formula (4 cases)",
          items: [
            ["`x >= 0`, `Œª != 0`", "`((x + 1)^Œª - 1) / Œª`"],
            ["`x >= 0`, `Œª = 0`", "`log(x + 1)`"],
            ["`x < 0`, `Œª != 2`", "`-((-x + 1)^(2 - Œª) - 1) / (2 - Œª)`"],
            ["`x < 0`, `Œª = 2`", "`-log(-x + 1)`"],
          ],
          head: ["Case", "Formula"],
        },
        points: ["The positive side is Box-Cox on (x + 1). The negative side is the mirrored version."],
        keypoint: "Not sure? Use Yeo-Johnson.",
      },
    ],
  },
  {
    id: "binning",
    title: "Binning & Binarization",
    intro: "When the range or a yes/no matters more than the exact value.",
    accent: "emerald",
    concepts: [
      {
        id: 5,
        name: "Binning (Discretization)",
        problem:
          "Numerical columns have many values, outliers and uneven spread. Often we only care about the range, not the exact value.",
        definition: "Converts a continuous column into groups (bins). Example: Age to Child, Teenager, Adult, Senior.",
        why: "It simplifies data, captures range patterns, and handles outliers because they fall in the first or last bin.",
        table: {
          head: ["Strategy", "How the bins are made"],
          rows: [
            ["`uniform`", "Equal width: same width for every bin"],
            ["`quantile`", "Equal frequency: same number of values in every bin"],
            ["`kmeans`", "Bins from clusters of similar values"],
          ],
        },
        points: [
          "Fit only on train data, transform on both train and test. Anything else is data leakage.",
          "Input must be 2D, so use `X_train[[\"Age\"]]` with double brackets.",
          "`encode` can be `\"ordinal\"`, `\"onehot\"` or `\"onehot-dense\"`.",
        ],
        code: `from sklearn.preprocessing import KBinsDiscretizer

kbin = KBinsDiscretizer(n_bins=5, encode="ordinal", strategy="quantile")
X_train_t = kbin.fit_transform(X_train[["Age"]])
X_test_t = kbin.transform(X_test[["Age"]])
kbin.bin_edges_`,
        keypoint: "Binning: values to groups.",
      },
      {
        id: 6,
        name: "Binarization",
        problem: "Sometimes we only need a yes/no answer from a numerical column.",
        definition:
          "Converts values into 0 or 1 using a threshold. Above the threshold becomes 1, the rest become 0. Example: Age > 18 gives 1.",
        why: "It creates a yes/no indicator.",
        code: `from sklearn.preprocessing import Binarizer

bz = Binarizer(threshold=10)
X_train_b = bz.fit_transform(X_train[["Fare"]])`,
        keypoint: "Binning: values to groups. Binarization: values to 0 or 1.",
      },
    ],
  },
  {
    id: "mixed",
    title: "Mixed, Date & Time Columns",
    intro: "Columns the model cannot use as they are, until we pull out the useful parts.",
    accent: "amber",
    concepts: [
      {
        id: 7,
        name: "Handling Mixed Variables",
        problem:
          "Some columns hold both numbers and text, so the model cannot use them as they are. Example: Titanic Cabin values like A15, B22, C85.",
        definition: "A mixed variable is a column that contains both numerical and categorical values.",
        table: {
          head: ["Type", "Meaning", "Example"],
          rows: [
            ["Type 1", "Numbers and text in separate rows (a value is either a number or text)", "`1, 2, A, B, 3`"],
            ["Type 2", "Text and number in the same value", "Cabin `A15` (letter A + number 15)"],
          ],
        },
        why: "Solution: split the column into two new columns, one numerical and one categorical. Each part then gets the right treatment (scaling for numerical, encoding for categorical), and each part may carry useful information. For Cabin, the letter is the deck and the number is the position.",
        points: [
          "Split first, then apply normal feature engineering on the new columns.",
          "NaN in the original stays NaN in the new columns.",
          "Some cabins have many values (\"C23 C25 C27\"). We take only the first.",
        ],
        code: `df["cabin_letter"] = df["Cabin"].str[0]                             # first letter
df["cabin_num"] = df["Cabin"].str.extract(r"(\\d+)").astype(float)   # the digits`,
        keypoint: "Mixed variable: split into a number part and a text part.",
      },
      {
        id: 8,
        name: "Handling Date and Time Variables",
        problem:
          "Date and time columns (2023-05-14, 10:30 AM) are stored as text, so the model cannot use them. A full date is also too specific, and the useful information is hidden inside it.",
        definition:
          "Convert the column to datetime type and extract useful parts (year, month, day, hour...) as new columns.",
        why: "The parts carry patterns, like December sales being higher or weekends differing from weekdays. Models cannot learn from a raw date string.",
        cards: [
          { title: "Date parts", text: "year, month, day, day of week, quarter" },
          { title: "Names", text: "month name, day name" },
          { title: "Flag", text: "is weekend (1 or 0)" },
          { title: "Time parts", text: "hour, minute, second" },
          { title: "Time elapsed", text: "Gap between a date and today. Useful for age, tenure, days since last purchase." },
        ],
        points: ["Always convert to datetime first. Extraction works only after that."],
        code: `import pandas as pd
import numpy as np
import datetime

df["date"] = pd.to_datetime(df["date"])

df["year"] = df["date"].dt.year                      # same way: month, day, quarter, hour, minute
df["day_name"] = df["date"].dt.day_name()            # same way: month_name()
df["is_weekend"] = np.where(df["day_name"].isin(["Saturday", "Sunday"]), 1, 0)

df["days_passed"] = (datetime.datetime.today() - df["date"]).dt.days`,
        keypoint: "Convert to datetime first, then use .dt for everything.",
      },
    ],
  },
];

/* Static class strings so Tailwind can see every one of them */
const ACCENTS = {
  indigo: {
    bar: "bg-indigo-500",
    badge: "bg-indigo-600 dark:bg-indigo-500 text-white",
    text: "text-indigo-700 dark:text-indigo-300",
    key: "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10",
    dot: "bg-indigo-500",
    soft: "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-400/20",
    chip: "hover:border-indigo-400 hover:text-indigo-700 dark:hover:border-indigo-400/60 dark:hover:text-indigo-300",
  },
  emerald: {
    bar: "bg-emerald-500",
    badge: "bg-emerald-700 dark:bg-emerald-500 text-white dark:text-gray-950",
    text: "text-emerald-700 dark:text-emerald-300",
    key: "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10",
    dot: "bg-emerald-500",
    soft: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/20",
    chip: "hover:border-emerald-400 hover:text-emerald-700 dark:hover:border-emerald-400/60 dark:hover:text-emerald-300",
  },
  amber: {
    bar: "bg-amber-500",
    badge: "bg-amber-700 dark:bg-amber-500 text-white dark:text-gray-950",
    text: "text-amber-700 dark:text-amber-300",
    key: "border-amber-500 bg-amber-50 dark:bg-amber-500/10",
    dot: "bg-amber-500",
    soft: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-400/20",
    chip: "hover:border-amber-400 hover:text-amber-700 dark:hover:border-amber-400/60 dark:hover:text-amber-300",
  },
  rose: {
    bar: "bg-rose-500",
    badge: "bg-rose-600 dark:bg-rose-500 text-white dark:text-gray-950",
    text: "text-rose-700 dark:text-rose-300",
    key: "border-rose-500 bg-rose-50 dark:bg-rose-500/10",
    dot: "bg-rose-500",
    soft: "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-400/20",
    chip: "hover:border-rose-400 hover:text-rose-700 dark:hover:border-rose-400/60 dark:hover:text-rose-300",
  },
};

/* ------------------------------------------------------------------ */
/*  SMALL HELPERS                                                      */
/* ------------------------------------------------------------------ */

// Lightweight Python highlighter: comments, strings, keywords, numbers
const TOKEN =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(from|import|as|class|def|return|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm;

const TOKEN_CLASS = [
  null,
  "italic text-gray-400 dark:text-gray-500", // comment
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
        className="absolute right-2 top-2 z-10 cursor-pointer rounded-lg border border-gray-200 dark:border-white/10 bg-white/90 dark:bg-gray-900/90 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 hover:border-gray-300 dark:hover:border-white/20 active:scale-95 transition-all print:hidden"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="overflow-x-auto rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/40 px-4 sm:px-5 pt-12 pb-4 sm:pt-4 sm:pb-4 text-[12.5px] sm:text-sm leading-relaxed font-mono text-gray-800 dark:text-gray-200">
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
        className="rounded-md bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.88em] text-gray-900 dark:text-gray-100 break-words"
      >
        {chunk}
      </code>
    ) : (
      <span key={i}>{chunk}</span>
    )
  );
}

function Label({ children, accent }) {
  return <p className={`mb-2 text-sm font-bold ${ACCENTS[accent].text}`}>{children}</p>;
}

function DataTable({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-white/10">
      <table className="w-full min-w-[420px] text-left text-sm sm:text-base">
        <thead className="bg-gray-50 dark:bg-white/5">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-white/10">
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`px-4 py-3 align-top ${
                    c === 0
                      ? "font-semibold text-gray-900 dark:text-white"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <Inline text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cards({ cards, accent }) {
  const a = ACCENTS[accent];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cards.map((c) => (
        <div key={c.title} className={`rounded-xl border px-4 py-4 ${a.soft}`}>
          <p className="font-bold text-gray-900 dark:text-white">{c.title}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">{c.text}</p>
        </div>
      ))}
    </div>
  );
}

function Points({ points, accent }) {
  const a = ACCENTS[accent];
  return (
    <ul className="space-y-3">
      {points.map((p, i) => (
        <li key={i} className="flex gap-3 text-base sm:text-lg leading-relaxed text-gray-800 dark:text-gray-200">
          <span className={`mt-[0.7em] h-1.5 w-1.5 flex-shrink-0 rounded-full ${a.dot}`} aria-hidden="true" />
          <span className="min-w-0 break-words">
            <Inline text={p} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Concept({ concept, accent }) {
  const a = ACCENTS[accent];
  const { extra } = concept;
  return (
    <article className="py-10 first:pt-2 border-t border-gray-100 dark:border-white/10 first:border-t-0">
      <div className="flex items-center gap-3 sm:gap-4 mb-4">
        <span
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-base font-bold ${a.badge}`}
        >
          {concept.id}
        </span>
        <h3 className="min-w-0 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white leading-snug">
          {concept.name}
        </h3>
      </div>

      {concept.problem && (
        <div className="mb-6">
          <Label accent={accent}>The problem</Label>
          <p className="text-base sm:text-lg leading-relaxed text-gray-700 dark:text-gray-300">
            <Inline text={concept.problem} />
          </p>
        </div>
      )}

      <div className="mb-6">
        {concept.problem && <Label accent={accent}>Definition</Label>}
        <p className="text-lg sm:text-xl leading-relaxed text-gray-800 dark:text-gray-200">
          <Inline text={concept.definition} />
        </p>
      </div>

      {concept.why && (
        <div className="mb-6">
          <Label accent={accent}>Why we need it</Label>
          <p className="text-base sm:text-lg leading-relaxed text-gray-700 dark:text-gray-300">
            <Inline text={concept.why} />
          </p>
        </div>
      )}

      {concept.formula && (
        <div className="mb-6">
          <Label accent={accent}>Formula</Label>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/40 px-4 sm:px-5 py-4 font-mono text-sm sm:text-lg text-gray-900 dark:text-gray-100 whitespace-nowrap">
            {concept.formula}
          </div>
        </div>
      )}

      {concept.cards && (
        <div className="mb-6">
          <Label accent={accent}>What we extract</Label>
          <Cards cards={concept.cards} accent={accent} />
        </div>
      )}

      {concept.table && (
        <div className="mb-6">
          <DataTable head={concept.table.head} rows={concept.table.rows} />
        </div>
      )}

      {extra && extra.items && (
        <div className="mb-6">
          <Label accent={accent}>{extra.title}</Label>
          <DataTable head={extra.head} rows={extra.items} />
        </div>
      )}

      {concept.points && (
        <div className="mb-6">
          <Label accent={accent}>Important points</Label>
          <Points points={concept.points} accent={accent} />
        </div>
      )}

      {concept.code && (
        <div className="mb-6">
          <Label accent={accent}>Code</Label>
          <CodeBlock code={concept.code} />
        </div>
      )}

      <div className={`rounded-r-xl border-l-4 px-5 py-4 ${a.key}`}>
        <p className="text-base sm:text-lg font-semibold leading-relaxed text-gray-900 dark:text-gray-100">
          {concept.keypoint}
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  QUIZ — 9 questions, localStorage-backed (30-minute attempt)        */
/* ------------------------------------------------------------------ */

const QUIZ_STORAGE_KEY = "quiz:feature-transformations-03:attempt";
const ATTEMPT_MS = 30 * 60 * 1000;

const QUIZ_QUESTIONS = [
  {
    question: "What problem does FunctionTransformer solve?",
    options: [
      "It brings columns to a common scale.",
      "It fixes skewed distributions by applying a mathematical function (shape).",
      "It encodes categorical columns into numbers.",
      "It fills missing values in a column.",
    ],
    correct: 1,
    explanation:
      "FunctionTransformer applies a function such as np.log1p to change a column's distribution (shape). StandardScaler handles scale, not shape.",
  },
  {
    question: "What is the effect of applying np.log1p to a right-skewed column?",
    options: [
      "It increases right skewness.",
      "It reduces right skewness by compressing large values more than small ones.",
      "It converts the column into a categorical column.",
      "It has no effect on the distribution.",
    ],
    correct: 1,
    explanation:
      "Log transformation reduces right skewness. It compresses large values more than small values, pushing the long tail back toward a bell shape.",
  },
  {
    question: "Which statement correctly compares StandardScaler and FunctionTransformer?",
    options: [
      "StandardScaler changes the distribution shape; FunctionTransformer changes the scale.",
      "FunctionTransformer changes the distribution shape; StandardScaler changes the scale.",
      "Both only change the scale, never the shape.",
      "Both are identical and can be used interchangeably.",
    ],
    correct: 1,
    explanation:
      "FunctionTransformer changes the distribution (shape). StandardScaler changes only the scale. They fix different problems and can be used together.",
  },
  {
    question: "What does PowerTransformer learn from the data?",
    options: [
      "The best threshold for binarization.",
      "The best power (Œª) to make each column more normal.",
      "The categorical encodings for each column.",
      "The bin edges for discretization.",
    ],
    correct: 1,
    explanation:
      "PowerTransformer (Box-Cox or Yeo-Johnson) finds the best Œª from the data so the column looks more like a normal (bell-shaped) distribution.",
  },
  {
    question: "Which PowerTransformer method accepts zero and negative values?",
    options: [
      "Box-Cox only",
      "Yeo-Johnson",
      "Both accept negative values",
      "Neither accepts negative values",
    ],
    correct: 1,
    explanation:
      "Box-Cox only accepts strictly positive values (x > 0). Yeo-Johnson accepts any value (positive, zero, negative), which is why it is the safer choice.",
  },
  {
    question: "In KBinsDiscretizer, which strategy creates bins with an equal number of values in each bin?",
    options: ["uniform", "quantile", "kmeans", "binary"],
    correct: 1,
    explanation:
      "The 'quantile' strategy gives each bin the same number of values (equal frequency). 'uniform' gives every bin the same width.",
  },
  {
    question: "What does Binarizer do to a numerical column?",
    options: [
      "Groups values into multiple bins.",
      "Converts values above a threshold to 1 and the rest to 0.",
      "Removes outliers from the column.",
      "Rescales values to the range 0 to 1 based on min and max.",
    ],
    correct: 1,
    explanation:
      "Binarizer applies a threshold: values above it become 1, values at or below it become 0. It creates a yes/no indicator, not a range-based scale.",
  },
  {
    question: "A Cabin column contains values like A15, B22, C85 (letter + number). How should it be handled?",
    options: [
      "Drop the column entirely, since it mixes types.",
      "Treat the whole column as text and OneHotEncode it directly.",
      "Split it into two columns: a categorical part (letter) and a numerical part (digits).",
      "Convert the whole column to numbers by casting to int.",
    ],
    correct: 2,
    explanation:
      "A mixed variable holds both text and numbers. Splitting into a categorical part and a numerical part lets each side get the correct treatment (encoding vs scaling) and preserves the information.",
  },
  {
    question: "After converting a date column with pd.to_datetime, which pandas accessor extracts year, month, and day?",
    options: [".str", ".dt", ".cat", ".num"],
    correct: 1,
    explanation:
      "The .dt accessor exposes datetime properties like .dt.year, .dt.month, and .dt.day. You must convert to datetime first; extraction only works after that.",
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
    <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-6 py-5">
      <div className="mb-3 flex items-baseline gap-2.5">
        <span className="flex-shrink-0 rounded-md bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
          Q{index + 1}
        </span>
        <h3 className="min-w-0 text-[16px] sm:text-[17px] font-semibold leading-snug text-gray-900 dark:text-gray-100">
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
            "border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]";
          if (showCorrect) {
            cls = "border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-400/10";
          } else if (showWrong) {
            cls = "border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-400/10";
          } else if (answered) {
            cls = "border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] opacity-70";
          } else if (!submitted) {
            cls =
              "border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-indigo-400 dark:hover:border-indigo-400/60 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5";
          }

          return (
            <button
              key={oi}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted}
              onClick={() => onSelect(oi)}
              className={`flex w-full min-h-[44px] items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[15px] sm:text-[16px] leading-[1.5] text-gray-800 dark:text-gray-200 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-default ${
                submitted ? "" : "cursor-pointer"
              } ${cls}`}
            >
              <span className="mt-0.5 flex-shrink-0 font-mono text-xs font-bold text-gray-500 dark:text-gray-400" aria-hidden="true">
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
            className={`font-bold ${
              isCorrect
                ? "text-emerald-800 dark:text-emerald-300"
                : "text-rose-800 dark:text-rose-300"
            }`}
          >
            {isCorrect ? "Correct." : "Incorrect."}
          </span>{" "}
          <span className="text-gray-700 dark:text-gray-300">{question.explanation}</span>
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
    `inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
      active
        ? "bg-indigo-600 dark:bg-indigo-500 text-white shadow-sm"
        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
    }`;

  const submitCls =
    "inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full bg-indigo-600 dark:bg-indigo-500 px-6 text-[15px] sm:text-base font-bold text-white transition hover:bg-indigo-500 dark:hover:bg-indigo-400 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50";

  const navBtnCls = (disabled) =>
    `inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
      disabled
        ? "border-gray-200 dark:border-white/10 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60"
        : "cursor-pointer border-gray-200 dark:border-white/15 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-700 dark:hover:border-indigo-400/60 dark:hover:text-indigo-300 active:scale-[0.98]"
    }`;

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      className="scroll-mt-6 mb-10 sm:mb-4"
    >
      <div className="mb-8 flex items-stretch gap-4">
        <span className="w-1.5 flex-shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
        <div className="min-w-0">
          <h2
            id="quiz-heading"
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white"
          >
            Quiz
          </h2>
          <p className="mt-1 text-base sm:text-lg text-gray-500 dark:text-gray-400">
            {total} questions covering the key concepts above. Progress is saved for 30 minutes.
          </p>
        </div>
      </div>

      {/* Mode selector */}
      <div
        role="tablist"
        aria-label="Quiz display mode"
        className="mb-6 inline-flex rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-1"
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
        <div className="mb-6 rounded-xl border border-indigo-300/50 dark:border-indigo-400/30 bg-indigo-50 dark:bg-indigo-500/10 px-4 sm:px-6 py-5">
          <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
            Score: {score} / {total}
          </p>
          <p className="mt-1.5 text-[15px] sm:text-[16px] text-gray-700 dark:text-gray-300">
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
            className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-indigo-600 dark:bg-indigo-500 px-6 text-sm font-bold text-white transition hover:bg-indigo-500 dark:hover:bg-indigo-400 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
                <p className="mt-2 text-center text-[13px] text-gray-500 dark:text-gray-400">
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
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
              Question {Math.min(state.current + 1, total)} of {total}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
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
                <span className="text-xs text-gray-500 dark:text-gray-400">Submitted</span>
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

function FeatureTransformations_03() {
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
    "flex min-h-[44px] w-full cursor-pointer items-center gap-2 px-4 text-[13px] sm:text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-100 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-inset";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white dark:bg-gray-950 transition-colors duration-500">
      {/* scroll progress */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-indigo-500 z-50 print:hidden"
        style={{ width: `${progress}%` }}
      />

      {/* compact floating navigation panel */}
      <nav
        aria-label="Page navigation"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-4 z-40 print:hidden"
      >
        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-white/10 bg-white/90 dark:bg-gray-900/90 backdrop-blur shadow-lg">
          <button onClick={scrollToTop} aria-label="Scroll to top" className={navItemCls}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
            <span>Top</span>
          </button>
          <div className="h-px bg-gray-200 dark:bg-white/10" aria-hidden="true" />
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
      <div className="w-full border-b border-gray-100 dark:border-white/10">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 py-10 sm:py-14">
          <div className="flex items-start justify-between gap-4 sm:gap-6">
            <div className="min-w-0">
              <Link
                to="/blogs"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-mono text-sm font-bold px-5 py-2.5 shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all mb-6"
              >
                <span className="text-base">←</span>
                <span className="hidden sm:inline">Back to Blogs</span>
                <span className="sm:hidden">Blogs</span>
              </Link>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
                Feature Transformers
              </h1>
              <p className="mt-3 text-lg sm:text-xl text-gray-500 dark:text-gray-400">
                Function and Power transformers, binning, mixed columns, and date and time features.
              </p>
            </div>
          </div>

          {/* jump links */}
          <nav className="mt-8 flex flex-wrap gap-2" aria-label="Jump to section">
            {GROUPS.map((g) => (
              <a
                key={g.id}
                href={`#${g.id}`}
                className={`rounded-full border border-gray-200 dark:border-white/15 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 transition-colors ${ACCENTS[g.accent].chip}`}
              >
                {g.title}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-5 sm:px-8 py-14 sm:py-16">
        {GROUPS.map((g) => {
          const a = ACCENTS[g.accent];
          return (
            <section key={g.id} id={g.id} className="scroll-mt-6 mb-20">
              <div className="mb-8 flex items-stretch gap-4">
                <span className={`w-1.5 flex-shrink-0 rounded-full ${a.bar}`} aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                    {g.title}
                  </h2>
                  <p className="mt-1 text-base sm:text-lg text-gray-500 dark:text-gray-400">{g.intro}</p>
                </div>
              </div>

              {g.concepts.map((c) => (
                <Concept key={c.id} concept={c} accent={g.accent} />
              ))}
            </section>
          );
        })}

        {/* Interactive quiz — after all content, before the footer */}
        <Quiz />
      </main>

      <Footer />
    </div>
  );
}

export default FeatureTransformations_03;