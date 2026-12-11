import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../../../UI/Footer";

/* ------------------------------------------------------------------ */
/*  FONTS                                                              */
/*  Newsreader (headings + formulas), Inter (body), JetBrains Mono     */
/*  (code). Loaded from Google Fonts with safe fallbacks.              */
/* ------------------------------------------------------------------ */

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap');

.gd-page  { font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
.gd-serif { font-family: 'Newsreader', Georgia, 'Times New Roman', serif; font-optical-sizing: auto; }
.gd-mono  { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-ligatures: none; }
.gd-noscrollbar { scrollbar-width: none; }
.gd-noscrollbar::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
`;

/* ------------------------------------------------------------------ */
/*  DATA  (only the content from the notes)                            */
/* ------------------------------------------------------------------ */

const CONCEPTS = [
  {
    id: "bagging-intro",
    name: "Bagging: Introduction",
    blocks: [
      {
        type: "text",
        text: "Bagging (Bootstrap Aggregating) trains multiple models on different bootstrap samples and combines their predictions.",
      },
      {
        type: "terms",
        title: "Two Main Steps",
        items: [
          { term: "1. Bootstrap", desc: "Creating different datasets using sampling with replacement." },
          { term: "2. Aggregating", desc: "Combining predictions from multiple models." },
        ],
      },
    ],
  },
  {
    id: "bootstrap-sampling",
    name: "Bootstrap Sampling",
    blocks: [
      {
        type: "text",
        text: "Randomly selects samples from the original dataset with replacement.",
      },
      {
        type: "points",
        title: "Important",
        points: [
          "Selected sample is put back before the next selection.",
          "Same sample can appear multiple times.",
          "Some samples may not be selected.",
          "Usually, bootstrap sample size = Original dataset size.",
        ],
      },
      {
        type: "table",
        title: "Example (Original = [A, B, C, D, E])",
        head: ["Bootstrap Sample"],
        rows: [["[A, B, B, D, E]"], ["[A, C, C, D, D]"], ["[B, B, C, E, E]"]],
      },
    ],
  },
  {
    id: "how-bagging-works",
    name: "How Bagging Works",
    blocks: [
      {
        type: "points",
        points: [
          "1. Take the original training dataset.",
          "2. Generate multiple bootstrap samples.",
          "3. Train a separate model on each sample.",
          "4. Models train independently and can run in parallel.",
          "5. Combine predictions to get the final output.",
        ],
      },
      {
        type: "image",
        src: "/ensemble-bagging.png",
        alt: "Bagging: the original data is bootstrapped into several samples, a decision tree is trained on each sample, and their predictions are combined into one prediction.",
        caption: "Each decision tree trains on its own bootstrapped sample. The predictions are then combined.",
      },
    ],
  },
  {
    id: "aggregation-and-why",
    name: "Prediction Aggregation and Why Bagging",
    blocks: [
      {
        type: "terms",
        title: "Prediction Aggregation",
        items: [
          { term: "Classification", desc: "Majority Voting. Most predicted class wins." },
          { term: "Regression", desc: "Averaging. Final prediction = Mean of model predictions." },
        ],
      },
      {
        type: "formula",
        title: "Example",
        lines: [
          { l: "Predictions = [100, 120, 110]", f: "Final = (100 + 120 + 110) / 3 = 110" },
        ],
      },
      {
        type: "points",
        title: "Why Bagging?",
        points: [
          "Primarily reduces Variance.",
          "Makes predictions more stable.",
          "Useful with unstable models like Decision Trees.",
          "Does not necessarily reduce Bias or guarantee better performance.",
        ],
      },
      {
        type: "callout",
        title: "Remember",
        text: "Bagging = Bootstrap Aggregating. Bootstrap = Sampling with replacement. Aggregating = Combining predictions. Classification = Majority Voting. Regression = Averaging. Main Goal = Reduce Variance.",
      },
    ],
  },
  {
    id: "bagging-classifier",
    name: "Bagging Classifier",
    blocks: [
      {
        type: "text",
        text: "Bagging Classifier trains multiple copies of a classification algorithm on different samples and combines predictions using Majority Voting.",
      },
      {
        type: "points",
        title: "Core Idea",
        points: [
          "Generate different training samples.",
          "Train one model on each sample.",
          "Combine predictions using Majority Voting.",
          "Final output = Most frequently predicted class.",
        ],
      },
      {
        type: "points",
        title: "Base Estimators",
        points: ["Decision Tree", "SVM", "KNN", "Other classification algorithms"],
      },
    ],
  },
  {
    id: "practical-implementation",
    name: "Practical Implementation",
    blocks: [
      {
        type: "code",
        title: "Dataset",
        code: `from sklearn.datasets import make_classification

X, y = make_classification(
    n_samples=10000,
    n_features=10,
    n_informative=3,
    random_state=42
)`,
      },
      {
        type: "code",
        title: "Single Decision Tree",
        code: `from sklearn.tree import DecisionTreeClassifier

dt = DecisionTreeClassifier(random_state=42)
dt.fit(X_train, y_train)`,
      },
      {
        type: "text",
        text: "CampusX notebook accuracy = 87.55%.",
      },
      {
        type: "code",
        title: "Bagging with Decision Trees",
        code: `from sklearn.ensemble import BaggingClassifier

bag = BaggingClassifier(
    estimator=DecisionTreeClassifier(),
    n_estimators=500,
    max_samples=0.5,
    bootstrap=True,
    random_state=42,
    n_jobs=-1
)

bag.fit(X_train, y_train)
y_pred = bag.predict(X_test)`,
      },
      {
        type: "points",
        points: [
          "CampusX notebook accuracy = 91.65%.",
          "Combining multiple trees improved performance.",
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "Bagging is not restricted to Decision Trees.",
          "SVM, KNN and other classifiers can also be used.",
          "CampusX SVM Bagging example reported 90.1% accuracy.",
        ],
      },
    ],
  },
  {
    id: "sampling-techniques",
    name: "Sampling Techniques in Bagging",
    blocks: [
      {
        type: "terms",
        items: [
          {
            term: "1. Bagging",
            desc: "Selects rows with replacement. A row can appear multiple times. Some rows may be left out.",
          },
          {
            term: "2. Pasting",
            desc: "Selects rows without replacement. A row cannot repeat within the same sample.",
          },
          {
            term: "3. Random Subspaces",
            desc: "Selects random subsets of features (columns). Uses all training rows. Different models receive different feature subsets.",
          },
          {
            term: "4. Random Patches",
            desc: "Selects random subsets of both rows and features. Combines row sampling and feature sampling.",
          },
        ],
      },
      {
        type: "points",
        points: [
          "`bootstrap=True` = Bagging.",
          "`bootstrap=False` = Pasting.",
        ],
      },
      {
        type: "table",
        title: "Comparison",
        head: ["Technique", "Rows", "Features"],
        rows: [
          ["Bagging", "With replacement", "All"],
          ["Pasting", "Without replacement", "All"],
          ["Random Subspaces", "All rows", "Subsets"],
          ["Random Patches", "Row subsets", "Subsets"],
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "`bootstrap` controls row sampling with replacement.",
          "`bootstrap_features` controls feature sampling with replacement.",
        ],
      },
    ],
  },
  {
    id: "oob-score",
    name: "Out-of-Bag (OOB) Score",
    blocks: [
      {
        type: "text",
        text: "Samples not selected in a particular bootstrap sample are called Out-of-Bag samples.",
      },
      {
        type: "table",
        title: "Example",
        head: ["Original", "Bootstrap", "In-bag", "OOB"],
        rows: [["[A, B, C, D, E]", "[A, B, B, D, E]", "A, B, D, E", "C"]],
      },
      {
        type: "points",
        title: "How OOB Score Works",
        points: [
          "Each model leaves some training samples unused.",
          "Use those models to predict the samples they did not train on.",
          "Combine their predictions.",
          "Compare predictions with actual labels.",
          "Calculate accuracy = OOB Score.",
        ],
      },
      {
        type: "points",
        title: "Why useful?",
        points: [
          "Estimates model performance using training data.",
          "Does not require a separate validation set.",
          "Helps evaluate generalization.",
        ],
      },
      {
        type: "formula",
        title: "OOB Probability (Full-size Bootstrap Sample)",
        lines: [
          { l: "P(sample not selected)", f: "(1 − 1/N)ᴺ" },
          { l: "As N becomes large", f: "P(OOB) ≈ e⁻¹ ≈ 36.8%" },
        ],
        points: [
          "Approximately 36.8% of unique rows are left out from each full-size bootstrap sample.",
          "Approximately 63.2% are included.",
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "This 36.8% applies to full-size bootstrap samples.",
          "Smaller bootstrap samples leave out a larger proportion.",
          "OOB score is an estimate, not a replacement for final test accuracy.",
        ],
      },
      {
        type: "code",
        title: "OOB Python Implementation",
        code: `bag = BaggingClassifier(
    estimator=DecisionTreeClassifier(),
    n_estimators=500,
    max_samples=0.25,
    bootstrap=True,
    oob_score=True,
    random_state=42
)

bag.fit(X_train, y_train)

print(bag.oob_score_)`,
      },
      {
        type: "points",
        title: "Important",
        points: [
          "`bootstrap=True` is required.",
          "Use enough estimators for reliable OOB predictions.",
          "`oob_score_` gives the OOB evaluation score.",
        ],
      },
    ],
  },
  {
    id: "bagging-classifier-hyperparameters",
    name: "Bagging Classifier Hyperparameters",
    blocks: [
      {
        type: "terms",
        items: [
          { term: "estimator", desc: "Base algorithm used by each model." },
          { term: "n_estimators", desc: "Number of base models." },
          { term: "max_samples", desc: "Number or proportion of training rows selected per model." },
          { term: "max_features", desc: "Number or proportion of features selected per model." },
          { term: "bootstrap", desc: "True = Row sampling with replacement. False = Row sampling without replacement." },
          { term: "bootstrap_features", desc: "Controls feature sampling with replacement." },
          { term: "oob_score", desc: "Enables Out-of-Bag evaluation." },
          { term: "n_jobs", desc: "Controls parallel execution. -1 = Uses all available CPU cores." },
          { term: "random_state", desc: "Controls randomness for reproducible results." },
        ],
      },
    ],
  },
  {
    id: "hyperparameter-tuning",
    name: "Hyperparameter Tuning",
    blocks: [
      {
        type: "points",
        title: "GridSearchCV",
        points: [
          "Tests different hyperparameter combinations.",
          "Uses cross-validation to evaluate them.",
          "Finds the best parameter combination.",
        ],
      },
      {
        type: "code",
        code: `from sklearn.model_selection import GridSearchCV

parameters = {
    'n_estimators': [50, 100, 500],
    'max_samples': [0.1, 0.4, 0.7, 1.0],
    'bootstrap': [True, False],
    'max_features': [0.1, 0.4, 0.7, 1.0]
}

search = GridSearchCV(
    BaggingClassifier(),
    parameters,
    cv=5
)

search.fit(X_train, y_train)

print(search.best_params_)
print(search.best_score_)`,
      },
      {
        type: "points",
        points: [
          "`cv=5` = 5-fold cross-validation.",
          "`best_params_` = Best hyperparameter combination.",
          "`best_score_` = Best average cross-validation score.",
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "GridSearchCV can be computationally expensive.",
          "RandomizedSearchCV is another tuning option.",
          "Choose max_samples and max_features based on validation results.",
        ],
      },
    ],
  },
  {
    id: "important-takeaways",
    name: "Important Takeaways",
    blocks: [
      {
        type: "points",
        points: [
          "Bagging Classifier = Multiple models + Majority Voting.",
          "Pasting = Row sampling without replacement.",
          "Random Subspaces = Feature sampling.",
          "Random Patches = Row + Feature sampling.",
          "OOB Score = Evaluation using unused bootstrap samples.",
          "GridSearchCV = Hyperparameter tuning.",
        ],
      },
      {
        type: "callout",
        title: "Main Goal of Bagging",
        text: "Reduce Variance and make predictions more stable.",
      },
    ],
  },
  {
    id: "bagging-regressor",
    name: "Bagging Regressor",
    blocks: [
      {
        type: "text",
        text: "Combines predictions from multiple regression models trained on different bootstrap samples.",
      },
      {
        type: "points",
        title: "Core Idea",
        points: [
          "Train multiple regressors independently.",
          "Each model predicts a numerical value.",
          "Average all predictions to get the final output.",
        ],
      },
      {
        type: "formula",
        title: "Prediction Aggregation",
        lines: [{ f: "y_pred = (Prediction₁ + Prediction₂ + ... + Predictionₙ) / n" }],
        points: [
          "Default aggregation = Arithmetic Mean.",
          "Each model contributes equally.",
        ],
      },
      {
        type: "points",
        title: "Base Estimators",
        points: [
          "Decision Tree Regressor (Default).",
          "Linear Regression.",
          "KNN Regressor.",
          "Other regression algorithms.",
        ],
      },
      {
        type: "terms",
        title: "Important Hyperparameters",
        items: [
          { term: "estimator", desc: "Base regression algorithm." },
          { term: "n_estimators", desc: "Number of models." },
          { term: "max_samples", desc: "Number or proportion of rows per model." },
          { term: "max_features", desc: "Number or proportion of features per model." },
          { term: "bootstrap", desc: "True = Sampling with replacement. False = Sampling without replacement." },
          { term: "bootstrap_features", desc: "Controls feature sampling with replacement." },
          { term: "oob_score", desc: "Enables Out-of-Bag evaluation." },
          { term: "n_jobs", desc: "-1 = Uses all available CPU cores." },
        ],
      },
    ],
  },
  {
    id: "bagging-regressor-code",
    name: "Bagging Regressor: Evaluation and Code",
    blocks: [
      {
        type: "terms",
        title: "Evaluation",
        items: [
          {
            term: "R² Score",
            desc: "Measures how well the model explains target variation. 1 = Perfect prediction. 0 = Same as predicting the target mean. Negative = Worse than predicting the target mean.",
          },
          {
            term: "OOB Score",
            desc: "Estimates performance using unused bootstrap samples. Available through `oob_score_`. For BaggingRegressor, default OOB score uses R².",
          },
        ],
      },
      {
        type: "code",
        title: "Python Implementation",
        code: `from sklearn.ensemble import BaggingRegressor
from sklearn.tree import DecisionTreeRegressor

model = BaggingRegressor(
    estimator=DecisionTreeRegressor(),
    n_estimators=100,
    max_samples=0.5,
    bootstrap=True,
    oob_score=True,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)
y_pred = model.predict(X_test)

print(model.oob_score_)`,
      },
      {
        type: "points",
        title: "Hyperparameter Tuning",
        points: [
          "`GridSearchCV` = Tests parameter combinations using cross-validation.",
          "`best_params_` = Best parameter combination.",
          "`best_score_` = Best cross-validation score.",
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "Keep test data separate during tuning.",
          "Higher training score alone does not guarantee generalization.",
        ],
      },
    ],
  },
  {
    id: "classifier-vs-regressor",
    name: "Bagging Classifier vs Regressor",
    blocks: [
      {
        type: "compare",
        items: [
          { title: "Bagging Classifier", text: "Predicts categories. Aggregation = Majority Voting." },
          { title: "Bagging Regressor", text: "Predicts numerical values. Aggregation = Averaging." },
        ],
      },
      {
        type: "callout",
        title: "Remember",
        text: "Bagging Regressor = Multiple regressors + Average. Main Goal = Reduce Variance. Default Estimator = DecisionTreeRegressor.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  SMALL HELPERS                                                      */
/* ------------------------------------------------------------------ */

// Lightweight Python highlighter: comments, strings, keywords, numbers
const TOKEN =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(from|import|as|class|def|return|for|in|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm;

const TOKEN_CLASS = [
  null,
  "italic text-stone-400 dark:text-stone-500", // comment
  "text-emerald-700 dark:text-emerald-300", // string
  "font-medium text-violet-700 dark:text-violet-300", // keyword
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
    <div className="relative -mx-4 sm:mx-0">
      <button
        onClick={copy}
        className="absolute right-3 top-2.5 z-10 min-h-[36px] cursor-pointer rounded-md border border-stone-200 dark:border-white/10 bg-white/90 dark:bg-stone-900/90 px-3.5 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 hover:text-teal-800 dark:hover:bg-white/10 dark:hover:text-teal-300 active:scale-95 active:bg-stone-200 dark:active:bg-white/15 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 print:hidden"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="gd-mono overflow-x-auto border-y sm:border sm:rounded-lg border-stone-200 dark:border-white/10 bg-stone-100/70 dark:bg-black/40 px-4 sm:px-5 pt-14 pb-4 text-[12px] sm:text-[13.5px] leading-[1.7] text-stone-800 dark:text-stone-200">
        <code>{parts}</code>
      </pre>
    </div>
  );
}

// Renders `inline code` inside plain strings
function Inline({ text }) {
  return String(text)
    .split("`")
    .map((chunk, i) =>
      i % 2 === 1 ? (
        <code
          key={i}
          className="gd-mono rounded bg-stone-200/70 dark:bg-white/10 px-1.5 py-0.5 text-[0.84em] text-stone-900 dark:text-stone-100 break-words"
        >
          {chunk}
        </code>
      ) : (
        <span key={i}>{chunk}</span>
      )
    );
}

function Label({ children }) {
  return (
    <p className="mb-3 text-[15px] sm:text-sm font-semibold tracking-wide text-teal-800 dark:text-teal-300">{children}</p>
  );
}

function Points({ points }) {
  return (
    <ul className="space-y-3.5">
      {points.map((p, i) => {
        const text = typeof p === "string" ? p : p.text;
        const sub = typeof p === "string" ? null : p.sub;
        return (
          <li key={i} className="flex gap-3 sm:gap-3.5 text-[16px] sm:text-[17px] leading-[1.7] sm:leading-[1.75] text-stone-700 dark:text-stone-300">
            <span
              className="mt-[0.85em] h-1 w-3 flex-shrink-0 rounded-full bg-teal-700 dark:bg-teal-400"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 break-words">
              <Inline text={text} />
              {sub && (
                <ul className="mt-2.5 space-y-2">
                  {sub.map((s, j) => (
                    <li key={j} className="flex gap-3 text-stone-600 dark:text-stone-400">
                      <span
                        className="mt-[0.8em] h-1 w-1 flex-shrink-0 rounded-full bg-stone-400 dark:bg-stone-500"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words">
                        <Inline text={s} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// Formula panel: serif italic, like a textbook equation. Wraps on small screens.
function Formula({ title, lines, points }) {
  return (
    <div>
      {title && <Label>{title}</Label>}
      <div className="rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-5 py-4 space-y-4">
        {lines.map((line, i) => (
          <div key={i}>
            {line.l && <div className="text-[13px] sm:text-sm font-medium text-stone-500 dark:text-stone-400">{line.l}</div>}
            <div className="gd-serif break-words text-[19px] sm:text-2xl italic leading-8 sm:leading-9 text-stone-900 dark:text-stone-100">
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

// Term + description rows: stacked on phones, side by side on larger screens
function Terms({ title, items }) {
  return (
    <div>
      {title && <Label>{title}</Label>}
      <dl className="divide-y divide-stone-200 dark:divide-white/10 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
        {items.map((it, i) => (
          <div key={i} className="px-4 sm:px-5 py-4 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="gd-serif text-[19px] sm:text-xl font-medium leading-snug text-stone-900 dark:text-stone-100">
              {it.term}
            </dt>
            <dd className="mt-1.5 sm:mt-0 min-w-0 break-words text-[16px] sm:text-[17px] leading-[1.7] text-stone-700 dark:text-stone-300">
              <Inline text={it.desc} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Side by side comparison: stacked on phones
function Compare({ title, items }) {
  return (
    <div>
      {title && <Label>{title}</Label>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((it, i) => (
          <div
            key={i}
            className="rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-5 py-4 sm:py-5"
          >
            <div className="gd-serif mb-2 text-[21px] sm:text-2xl font-medium text-teal-800 dark:text-teal-300">
              {it.title}
            </div>
            <p className="break-words text-[16px] sm:text-[17px] leading-[1.7] text-stone-700 dark:text-stone-300">
              <Inline text={it.text} />
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Table: scrolls sideways inside its own box on narrow phones
function DataTable({ title, head, rows, note }) {
  return (
    <div>
      {title && <Label>{title}</Label>}
      <div className="gd-noscrollbar overflow-x-auto rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
        <table className="w-full min-w-[420px] border-collapse text-left text-[15px] sm:text-[16px] leading-[1.6]">
          <thead>
            <tr className="bg-stone-100 dark:bg-white/[0.06]">
              {head.map((h, i) => (
                <th key={i} className="px-4 py-3 font-semibold text-stone-900 dark:text-stone-100 align-bottom">
                  <Inline text={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-stone-200 dark:border-white/10">
                {r.map((c, j) => (
                  <td
                    key={j}
                    className={
                      "px-4 py-3 align-top " +
                      (j === 0
                        ? "font-medium text-stone-900 dark:text-stone-100"
                        : "text-stone-700 dark:text-stone-300")
                    }
                  >
                    <Inline text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">{note}</p>}
    </div>
  );
}

// Image from the public folder
function Figure({ src, alt, caption }) {
  return (
    <figure className="-mx-4 sm:mx-0">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-auto w-full border-y sm:border sm:rounded-lg border-stone-200 dark:border-white/10 bg-white"
      />
      {caption && (
        <figcaption className="mt-3 px-4 sm:px-0 text-sm leading-6 text-stone-500 dark:text-stone-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// The one thing to remember
function Callout({ title, text }) {
  return (
    <div className="rounded-lg border-l-4 border-teal-700 dark:border-teal-400 bg-teal-50 dark:bg-teal-400/10 px-4 sm:px-6 py-5">
      {title && <Label>{title}</Label>}
      <p className="gd-serif break-words text-[21px] sm:text-2xl italic leading-[1.5] text-stone-900 dark:text-stone-100">
        {text}
      </p>
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    case "text":
      return (
        <div>
          {block.title && <Label>{block.title}</Label>}
          <p
            className={
              block.title
                ? "max-w-[64ch] text-[16px] sm:text-[17px] leading-[1.7] sm:leading-[1.75] text-stone-700 dark:text-stone-300"
                : "max-w-[62ch] text-[18px] sm:text-xl leading-[1.65] sm:leading-[1.7] text-stone-800 dark:text-stone-200"
            }
          >
            <Inline text={block.text} />
          </p>
        </div>
      );
    case "formula":
      return <Formula title={block.title} lines={block.lines} points={block.points} />;
    case "terms":
      return <Terms title={block.title} items={block.items} />;
    case "compare":
      return <Compare title={block.title} items={block.items} />;
    case "table":
      return <DataTable title={block.title} head={block.head} rows={block.rows} note={block.note} />;
    case "image":
      return <Figure src={block.src} alt={block.alt} caption={block.caption} />;
    case "callout":
      return <Callout title={block.title} text={block.text} />;
    case "points":
      return (
        <div>
          {block.title && <Label>{block.title}</Label>}
          {block.intro && (
            <p className="mb-3.5 text-[16px] sm:text-[17px] leading-[1.7] text-stone-800 dark:text-stone-200">
              <Inline text={block.intro} />
            </p>
          )}
          <Points points={block.points} />
        </div>
      );
    case "code":
      return (
        <div>
          <Label>{block.title || "Code"}</Label>
          <CodeBlock code={block.code} />
        </div>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/*  QUIZ DATA — exactly 8 questions                                    */
/* ------------------------------------------------------------------ */

const QUIZ_QUESTIONS = [
  {
    question: "What are the two main steps of Bagging (Bootstrap Aggregating)?",
    options: [
      "Standardize the features, then fit a linear model",
      "Bootstrap — create different datasets using sampling with replacement; Aggregating — combine predictions from multiple models",
      "Prune the tree, then retrain it on the full dataset",
      "Cluster the data, then predict the cluster center",
    ],
    answer: 1,
    explanation:
      "Bagging = Bootstrap + Aggregating. Bootstrap builds different training datasets by sampling with replacement. Aggregating combines the base models' predictions into a final output.",
  },
  {
    question: "In a bootstrap sample drawn from [A, B, C, D, E], which properties hold?",
    options: [
      "Every element appears exactly once, in order",
      "Some elements can appear multiple times, some can be missing entirely, and the sample size usually equals the original dataset size",
      "Only one element can repeat",
      "The sample must be a strict subset that excludes at least 2 elements",
    ],
    answer: 1,
    explanation:
      "Bootstrap samples are drawn with replacement. That means a value can appear multiple times (e.g. [A, B, B, D, E]) and some original values can be left out. The bootstrap sample size usually equals the original size.",
  },
  {
    question: "How are predictions combined in Bagging for classification vs regression?",
    options: [
      "Classification: average; Regression: majority voting",
      "Classification: majority voting (most predicted class wins); Regression: averaging (mean of model predictions)",
      "Both use averaging",
      "Both use majority voting",
    ],
    answer: 1,
    explanation:
      "Classification → majority voting (the most frequently predicted class). Regression → averaging (the mean of all model predictions, e.g. [100, 120, 110] → 110).",
  },
  {
    question: "What is the primary goal of Bagging?",
    options: [
      "Reduce bias by adding more data",
      "Reduce variance and make predictions more stable — it does not necessarily reduce bias or guarantee better performance",
      "Eliminate overfitting completely, regardless of the base model",
      "Automatically select the best feature subset",
    ],
    answer: 1,
    explanation:
      "Bagging primarily reduces variance and stabilizes predictions, which is especially useful with unstable models like Decision Trees. It doesn't necessarily reduce bias and does not guarantee better performance.",
  },
  {
    question: "Which sampling technique uses rows WITHOUT replacement?",
    options: ["Bagging", "Pasting", "Random Subspaces", "Random Patches"],
    answer: 1,
    explanation:
      "Pasting selects rows without replacement, so a row cannot repeat within the same sample. In sklearn, `bootstrap=False` gives Pasting; `bootstrap=True` gives classic Bagging (with replacement).",
  },
  {
    question: "Which technique uses ALL training rows but only random subsets of features?",
    options: ["Bagging", "Pasting", "Random Subspaces", "Random Patches"],
    answer: 2,
    explanation:
      "Random Subspaces = all rows + random feature subsets. Random Patches = random row subsets + random feature subsets (combines both). Bagging and Pasting sample rows only, using all features.",
  },
  {
    question: "For a full-size bootstrap sample, roughly what fraction of unique rows is Out-of-Bag, and why?",
    options: [
      "About 63.2%, because each row has a 63.2% chance of never being drawn",
      "About 36.8%, because P(not selected) = (1 − 1/N)ᴺ → e⁻¹ ≈ 0.368 as N grows",
      "Exactly 50%, because half are always missing",
      "0%, because Bagging uses every row",
    ],
    answer: 1,
    explanation:
      "The probability that a given row is never drawn is (1 − 1/N)ᴺ, which tends to e⁻¹ ≈ 36.8% for large N. So about 36.8% of unique rows are OOB (and ~63.2% are included) per full-size bootstrap sample.",
  },
  {
    question: "How do BaggingClassifier and BaggingRegressor differ in their final aggregation?",
    options: [
      "They don't differ — both average the base model outputs",
      "BaggingClassifier uses majority voting for categories; BaggingRegressor uses averaging for numerical values (default estimator = DecisionTreeRegressor)",
      "BaggingClassifier averages probabilities; BaggingRegressor uses majority voting",
      "Both use weighted voting based on training accuracy",
    ],
    answer: 1,
    explanation:
      "Bagging Classifier predicts categories and combines them with majority voting. Bagging Regressor predicts numeric values and combines them by arithmetic mean. Its default base estimator is DecisionTreeRegressor. Both aim to reduce variance.",
  },
];

/* ------------------------------------------------------------------ */
/*  QUIZ — localStorage persistence (30 minutes per attempt)           */
/* ------------------------------------------------------------------ */

const QUIZ_STORAGE_KEY = "quiz:bagging-concepts-20:v1";
const QUIZ_DURATION_MS = 30 * 60 * 1000;

function createFreshQuizState() {
  const now = Date.now();
  return {
    startedAt: now,
    expiresAt: now + QUIZ_DURATION_MS,
    answers: {},
    mode: "horizontal", // default mode from now on
    current: 0,
    submitted: false,
  };
}

function loadQuizState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return createFreshQuizState();
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return createFreshQuizState();

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.startedAt !== "number" ||
      typeof parsed.expiresAt !== "number"
    ) {
      window.localStorage.removeItem(QUIZ_STORAGE_KEY);
      return createFreshQuizState();
    }

    if (Date.now() >= parsed.expiresAt) {
      window.localStorage.removeItem(QUIZ_STORAGE_KEY);
      return createFreshQuizState();
    }

    const answers = {};
    if (parsed.answers && typeof parsed.answers === "object") {
      for (const key of Object.keys(parsed.answers)) {
        const qi = Number(key);
        const oi = parsed.answers[key];
        if (
          Number.isInteger(qi) &&
          qi >= 0 &&
          qi < QUIZ_QUESTIONS.length &&
          Number.isInteger(oi) &&
          oi >= 0 &&
          oi < 4
        ) {
          answers[qi] = oi;
        }
      }
    }

    return {
      startedAt: parsed.startedAt,
      expiresAt: parsed.expiresAt,
      answers,
      mode: parsed.mode === "vertical" ? "vertical" : "horizontal",
      current:
        Number.isInteger(parsed.current) && parsed.current >= 0 && parsed.current < QUIZ_QUESTIONS.length
          ? parsed.current
          : 0,
      submitted: !!parsed.submitted,
    };
  } catch {
    return createFreshQuizState();
  }
}

function saveQuizState(state) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — quiz still works in memory */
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

function performanceSummary(correct, total) {
  const pct = total ? correct / total : 0;
  if (pct === 1) return "Perfect score — you have mastered every idea in these notes.";
  if (pct >= 0.8) return "Excellent work — review the few missed ideas and you are done.";
  if (pct >= 0.6) return "Good effort — re-read the sections for the questions you missed.";
  if (pct >= 0.4) return "Fair — go back through the notes above and try again.";
  return "Keep going — read the notes carefully, then retake the quiz.";
}

/* ------------------------------------------------------------------ */
/*  QUIZ UI COMPONENTS                                                 */
/* ------------------------------------------------------------------ */

const LETTERS = ["A", "B", "C", "D"];

function QuizQuestionCard({ q, index, total, selected, submitted, onSelect }) {
  const answered = Number.isInteger(selected);
  const isCorrect = answered && selected === q.answer;

  return (
    <div className="rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-6 py-5 sm:py-6">
      <p className="mb-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] text-teal-800 dark:text-teal-300">
        Question {index + 1} of {total}
      </p>
      <h3 className="gd-serif mb-4 text-[19px] sm:text-[22px] font-medium leading-snug text-stone-900 dark:text-white">
        {q.question}
      </h3>

      <div className="space-y-2.5" role="group" aria-label={`Options for question ${index + 1}`}>
        {q.options.map((opt, oi) => {
          const isSelected = selected === oi;
          const isAnswer = q.answer === oi;

          let cls =
            "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-stone-800 dark:text-stone-200";

          if (answered) {
            if (isAnswer) {
              cls =
                "border-emerald-500/70 bg-emerald-50 text-emerald-900 dark:border-emerald-400/50 dark:bg-emerald-400/10 dark:text-emerald-100";
            } else if (isSelected) {
              cls =
                "border-rose-400/70 bg-rose-50 text-rose-900 dark:border-rose-400/50 dark:bg-rose-400/10 dark:text-rose-100";
            } else {
              cls =
                "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-stone-600 dark:text-stone-400";
            }
          } else {
            cls +=
              " hover:border-teal-600 hover:bg-teal-50/60 dark:hover:border-teal-400 dark:hover:bg-teal-400/10";
          }

          return (
            <button
              key={oi}
              type="button"
              disabled={submitted}
              onClick={() => onSelect(index, oi)}
              aria-pressed={isSelected}
              className={`flex w-full items-start gap-3 rounded-md border px-3.5 py-3 text-left text-[15px] sm:text-[16px] leading-[1.6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                submitted ? "cursor-default" : "cursor-pointer"
              } ${cls}`}
            >
              <span
                className="mt-[0.05em] flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-current text-[12px] font-semibold opacity-80"
                aria-hidden="true"
              >
                {LETTERS[oi]}
              </span>
              <span className="min-w-0 break-words">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          role="status"
          className={`mt-4 rounded-md border-l-4 px-3.5 py-3 text-[14.5px] sm:text-[15px] leading-relaxed ${
            isCorrect
              ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-100"
              : "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-400/10 dark:text-rose-100"
          }`}
        >
          <span className="font-semibold">{isCorrect ? "Correct. " : "Not quite. "}</span>
          {q.explanation}
        </div>
      )}
    </div>
  );
}

function Quiz() {
  const [quiz, setQuiz] = useState(loadQuizState);
  const total = QUIZ_QUESTIONS.length;

  useEffect(() => {
    saveQuizState(quiz);
  }, [quiz]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuiz((prev) => (Date.now() >= prev.expiresAt ? createFreshQuizState() : prev));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const selectAnswer = (qi, oi) => {
    setQuiz((prev) => {
      if (prev.submitted) return prev;
      if (prev.answers[qi] === oi) return prev;
      return { ...prev, answers: { ...prev.answers, [qi]: oi } };
    });
  };

  const setMode = (mode) =>
    setQuiz((prev) => (prev.mode === mode ? prev : { ...prev, mode }));

  const setCurrent = (i) =>
    setQuiz((prev) => ({
      ...prev,
      current: Math.min(Math.max(i, 0), total - 1),
    }));

  const submitQuiz = () => setQuiz((prev) => ({ ...prev, submitted: true }));

  const retest = () => {
    clearQuizState();
    setQuiz((prev) => ({ ...createFreshQuizState(), mode: prev.mode }));
  };

  const correctCount = QUIZ_QUESTIONS.reduce(
    (acc, q, i) => acc + (quiz.answers[i] === q.answer ? 1 : 0),
    0
  );
  const incorrectCount = total - correctCount;
  const scorePct = Math.round((correctCount / total) * 100);

  const modeBtn = (mode) => {
    const active = quiz.mode === mode;
    return (
      <button
        key={mode}
        type="button"
        onClick={() => setMode(mode)}
        aria-pressed={active}
        className={`min-h-[40px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
          active
            ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-stone-900"
            : "text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-white/10"
        }`}
      >
        {mode === "vertical" ? "Vertical" : "Horizontal"}
      </button>
    );
  };

  return (
    <section id="quiz" className="scroll-mt-4 border-t border-stone-200 dark:border-white/10 py-10 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-baseline gap-3 sm:gap-4">
          <span className="gd-serif text-4xl sm:text-5xl italic leading-none text-teal-800 dark:text-teal-300">
            Q
          </span>
          <div>
            <h2 className="gd-serif text-[1.65rem] sm:text-4xl font-medium tracking-[-0.015em] leading-snug text-stone-900 dark:text-white">
              Quiz
            </h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              {total} questions · progress saved for 30 minutes
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Quiz display mode"
          className="inline-flex rounded-full border border-stone-300 dark:border-white/15 bg-white dark:bg-white/[0.03] p-1"
        >
          {modeBtn("vertical")}
          {modeBtn("horizontal")}
        </div>
      </div>

      {quiz.submitted && (
        <div className="mb-6 rounded-lg border border-teal-200 dark:border-teal-400/30 bg-teal-50 dark:bg-teal-400/10 px-4 sm:px-6 py-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="gd-serif text-2xl sm:text-3xl text-stone-900 dark:text-white">
              Score: {correctCount} / {total}
            </span>
            <span className="text-sm font-semibold text-teal-800 dark:text-teal-300">{scorePct}%</span>
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-700 dark:text-stone-300">
            {correctCount} correct · {incorrectCount} incorrect
          </p>
          <p className="mt-1 text-[15px] leading-relaxed text-stone-700 dark:text-stone-300">
            {performanceSummary(correctCount, total)}
          </p>
          <button
            type="button"
            onClick={retest}
            className="mt-4 inline-flex min-h-[44px] w-full sm:w-auto cursor-pointer items-center justify-center rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-400 dark:text-stone-900 dark:hover:bg-teal-300"
          >
            Retest
          </button>
        </div>
      )}

      {quiz.mode === "vertical" && (
        <div className="space-y-5">
          {QUIZ_QUESTIONS.map((q, i) => (
            <QuizQuestionCard
              key={i}
              q={q}
              index={i}
              total={total}
              selected={quiz.answers[i]}
              submitted={quiz.submitted}
              onSelect={selectAnswer}
            />
          ))}
        </div>
      )}

      {quiz.mode === "horizontal" && (
        <div className="space-y-4">
          <QuizQuestionCard
            q={QUIZ_QUESTIONS[quiz.current]}
            index={quiz.current}
            total={total}
            selected={quiz.answers[quiz.current]}
            submitted={quiz.submitted}
            onSelect={selectAnswer}
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrent(quiz.current - 1)}
              disabled={quiz.current === 0}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-stone-300 dark:border-white/15 px-4 text-sm font-semibold text-stone-700 transition-colors hover:border-teal-700 hover:text-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-stone-300 disabled:hover:text-stone-700 dark:text-stone-300 dark:hover:border-teal-400 dark:hover:text-teal-300 dark:disabled:hover:border-white/15 dark:disabled:hover:text-stone-300"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Previous
            </button>

            <span className="text-sm font-medium text-stone-500 dark:text-stone-400">
              Question {quiz.current + 1} of {total}
            </span>

            <button
              type="button"
              onClick={() => setCurrent(quiz.current + 1)}
              disabled={quiz.current === total - 1}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-stone-300 dark:border-white/15 px-4 text-sm font-semibold text-stone-700 transition-colors hover:border-teal-700 hover:text-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-stone-300 disabled:hover:text-stone-700 dark:text-stone-300 dark:hover:border-teal-400 dark:hover:text-teal-300 dark:disabled:hover:border-white/15 dark:disabled:hover:text-stone-300"
            >
              Next
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-white/10" aria-hidden="true">
            <div
              className="h-full rounded-full bg-teal-700 transition-all duration-300 dark:bg-teal-400"
              style={{ width: `${((quiz.current + 1) / total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {!quiz.submitted && (quiz.mode === "vertical" || quiz.current === total - 1) && (
        <button
          type="button"
          onClick={submitQuiz}
          className="mt-6 w-full cursor-pointer rounded-lg bg-teal-700 px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-400 dark:text-stone-900 dark:hover:bg-teal-300"
        >
          Submit Quiz
        </button>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

function BaggingConcepts_20() {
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

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navBtn =
    "flex w-full cursor-pointer items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-100 hover:text-teal-800 active:bg-stone-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-teal-300 dark:active:bg-white/15";

  return (
    <div className="gd-page min-h-screen w-full overflow-x-hidden bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-500">
      <style>{FONT_CSS}</style>

      <div
        className="fixed top-0 left-0 h-[3px] bg-teal-700 dark:bg-teal-400 z-50 print:hidden"
        style={{ width: `${progress}%` }}
      />

      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-4 z-40 print:hidden">
        <div className="flex flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-white/10 bg-white/95 dark:bg-stone-900/95 shadow-lg backdrop-blur">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to the top of the page"
            title="Scroll to top"
            className={navBtn}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
            Top
          </button>
          <div className="h-px bg-stone-200 dark:bg-white/10" aria-hidden="true" />
          <button
            type="button"
            onClick={scrollToBottom}
            aria-label="Scroll to the end of the page"
            title="Scroll to end"
            className={navBtn}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
            End
          </button>
        </div>
      </div>

      <header className="w-full border-b border-stone-200 dark:border-white/10">
        <div className="mx-auto max-w-3xl px-4 sm:px-8 py-8 sm:py-16">
          <div className="flex items-start justify-between gap-3 sm:gap-6">
            <div className="min-w-0">
              <Link
                to="/blogs"
                className="mb-6 sm:mb-8 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-stone-300 dark:border-white/15 px-4 text-sm font-medium text-stone-700 dark:text-stone-300 transition-colors hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <span aria-hidden="true">←</span>
                <span className="hidden sm:inline">Back to Blogs</span>
                <span className="sm:hidden">Blogs</span>
              </Link>

              <h1 className="gd-serif text-[2rem] sm:text-6xl font-medium tracking-[-0.02em] leading-[1.1] sm:leading-[1.05] text-stone-900 dark:text-white">
                Ensemble Learning: Bagging, Bootstrap and OOB Score
              </h1>
            </div>
          </div>

          <nav
            className="gd-noscrollbar -mx-4 mt-8 sm:mt-10 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            aria-label="Jump to section"
          >
            {CONCEPTS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="inline-flex min-h-[44px] flex-shrink-0 items-center whitespace-nowrap rounded-full border border-stone-300 dark:border-white/15 px-4 text-[15px] font-medium text-stone-700 dark:text-stone-300 transition-colors hover:border-teal-700 hover:text-teal-800 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-8 py-10 sm:py-20 pb-24 sm:pb-28">
        {CONCEPTS.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            className="scroll-mt-4 py-10 sm:py-12 first:pt-0 border-t border-stone-200 dark:border-white/10 first:border-t-0"
          >
            <div className="mb-7 sm:mb-8 flex items-baseline gap-3 sm:gap-4">
              <span className="gd-serif text-4xl sm:text-5xl italic leading-none text-teal-800 dark:text-teal-300">
                {i + 1}
              </span>
              <h2 className="gd-serif min-w-0 text-[1.65rem] sm:text-4xl font-medium tracking-[-0.015em] leading-snug text-stone-900 dark:text-white">
                {c.name}
              </h2>
            </div>

            <div className="space-y-8 sm:space-y-9">
              {c.blocks.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </div>
          </section>
        ))}

        <Quiz />
      </main>

      <Footer />
    </div>
  );
}

export default BaggingConcepts_20;