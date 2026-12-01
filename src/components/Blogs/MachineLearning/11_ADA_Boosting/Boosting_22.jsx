import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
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
  /* ---------------------------------------------------------------- */
  {
    id: "boosting-intro",
    name: "Introduction to Boosting",
    blocks: [
      {
        type: "text",
        text: "Boosting is an ensemble technique that trains many weak learners one after another and combines them into one strong learner.",
      },
      {
        type: "terms",
        title: "Weak vs Strong Learner",
        items: [
          { term: "Weak Learner", desc: "A model only slightly better than random guessing." },
          { term: "Strong Learner", desc: "A model with much better predictive performance." },
        ],
      },
      {
        type: "callout",
        title: "Core Idea",
        text: "Each new model tries to fix the mistakes of the previous models.",
      },
      {
        type: "points",
        title: "General Steps",
        points: [
          "1. Train the first weak learner.",
          "2. Find the samples it got wrong.",
          "3. Give those difficult samples more importance (or fit the remaining errors, depending on the algorithm).",
          "4. Train the next learner.",
          "5. Repeat, then combine all learners' predictions.",
        ],
      },
      {
        type: "table",
        title: "Main Types of Boosting",
        head: ["Type", "Idea"],
        rows: [
          ["AdaBoost", "Changes sample weights to focus on misclassified samples."],
          ["Gradient Boosting", "Each new model fits the errors (negative gradients / residuals) of the ensemble."],
          ["XGBoost", "Optimized, regularized version of Gradient Boosting."],
        ],
        note: "Not every boosting algorithm re-weights samples. Only AdaBoost does it directly.",
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "bagging-vs-boosting",
    name: "Bagging vs Boosting",
    blocks: [
      {
        type: "table",
        title: "Key Differences",
        head: ["Point", "Bagging", "Boosting"],
        rows: [
          ["Training", "Parallel, independent models", "Sequential, each depends on the previous one"],
          ["Sampling", "Bootstrap samples (with replacement)", "Usually all samples, with changing weights or residuals"],
          ["Combining", "Majority vote or average", "Weighted combination"],
          ["Main goal", "Reduces variance", "Mainly reduces bias, can reduce variance too"],
          ["Overfitting", "More resistant", "Can overfit with too many learners or noisy data"],
          ["Speed", "Can train in parallel", "Slower (sequential)"],
          ["Examples", "Random Forest", "AdaBoost, Gradient Boosting, XGBoost"],
        ],
      },
      {
        type: "compare",
        title: "Pros and Cons",
        items: [
          {
            title: "Bagging",
            text: "Reduces variance, supports parallel training, gives stable predictions. But it does not target previous errors and is less effective at reducing bias.",
          },
          {
            title: "Boosting",
            text: "Builds strong models from weak ones, focuses on hard samples, often more accurate. But it is sensitive to noise and outliers (especially AdaBoost), harder to parallelize, and can overfit if poorly tuned.",
          },
        ],
      },
      {
        type: "callout",
        title: "Remember",
        text: "Bagging = Bootstrap sampling + Independent models + Aggregation. Boosting = Sequential models + Error correction.",
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-intuition",
    name: "AdaBoost: Intuition",
    blocks: [
      {
        type: "text",
        text: "AdaBoost (Adaptive Boosting) combines weak learners sequentially into a strong classifier. It is adaptive because sample weights change after every round.",
      },
      {
        type: "text",
        title: "Decision Stump",
        text: "The usual weak learner. A decision tree with just one split (one feature, one threshold). Example: Age <= 30 gives No, Age > 30 gives Yes.",
      },
      {
        type: "points",
        title: "Geometric Intuition",
        points: [
          "One stump makes a simple, axis-aligned boundary and misclassifies some samples.",
          "Each new stump pays more attention to high-weight samples, so its boundary differs.",
          "Combining many stumps gives a more complex boundary.",
        ],
      },
      {
        type: "points",
        title: "Key Facts",
        points: [
          "Every stump trains on all samples, not only the misclassified ones. Only the weights differ.",
          "A new stump can fix old mistakes but may also create new ones.",
          "Previous stumps are never removed.",
          "Training runs for a fixed number of estimators, so there is no infinite loop.",
          "AdaBoost does not guarantee perfect classification after each round.",
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-algorithm",
    name: "AdaBoost: Algorithm",
    blocks: [
      {
        type: "terms",
        title: "Two Kinds of Weights",
        items: [
          {
            term: "Sample weight",
            desc: "Importance of a training sample. Misclassified samples get higher weight.",
          },
          {
            term: "Alpha",
            desc: "Importance (voting power) of a weak learner. Fixed for that learner across all samples.",
          },
        ],
      },
      {
        type: "points",
        title: "Steps",
        points: [
          "1. Initialize sample weights equally (all weights add up to 1).",
          "2. Train a stump using the weighted data.",
          "3. Calculate the weighted error.",
          "4. Calculate the learner importance (alpha).",
          "5. Update the sample weights.",
          "6. Normalize the weights so they total 1.",
          "7. Repeat steps 2 to 6 for the chosen number of learners.",
        ],
      },
      {
        type: "formula",
        title: "Formulas",
        lines: [
          { l: "Initial weight", f: "w(i) = 1 / N" },
          {
            l: "Weighted error (sum of weights of wrong samples)",
            f: "Error = Σ w(i) · I( y(i) ≠ h(x(i)) )",
            n: "This is not just the count of mistakes.",
          },
          { l: "Learner importance", f: "α = ½ · ln( (1 − Error) / Error )" },
          { l: "Weight update", f: "w_new(i) = w_old(i) · exp( −α · y(i) · h(x(i)) )" },
        ],
        points: [
          "y(i) and h(x(i)) are +1 or −1.",
          "Correct prediction (y·h = +1): w_new = w_old · exp(−α), weight goes down.",
          "Wrong prediction (y·h = −1): w_new = w_old · exp(+α), weight goes up.",
        ],
      },
      {
        type: "table",
        title: "Meaning of Alpha",
        head: ["Error", "Alpha", "Meaning"],
        rows: [
          ["Below 0.5", "Positive", "Useful learner. Lower error gives more voting power."],
          ["Exactly 0.5", "0", "No contribution (random guess)."],
          ["Above 0.5", "Negative", "Worse than random."],
          ["0", "Infinite (in theory)", "Perfect learner."],
        ],
        note: "A useful binary weak learner should have weighted error below 0.5.",
      },
      {
        type: "formula",
        title: "Why This Alpha Formula?",
        lines: [
          {
            l: "AdaBoost minimizes the total unnormalized weight",
            f: "Z(α) = (1 − Error) · exp(−α) + Error · exp(α)",
          },
          { l: "Set the derivative to zero", f: "exp(2α) = (1 − Error) / Error" },
          { l: "Solve for alpha", f: "α = ½ · ln( (1 − Error) / Error )" },
        ],
        points: [
          "With this alpha, correct samples hold 50% of the normalized weight and wrong samples hold the other 50%.",
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-example",
    name: "AdaBoost: Worked Example",
    blocks: [
      {
        type: "text",
        text: "Five samples: A = +1, B = +1, C = −1, D = −1, E = +1. Every sample starts with weight 0.2.",
      },
      {
        type: "formula",
        title: "Iteration 1: Stump 1 is wrong on C and E",
        lines: [
          { l: "Weighted error", f: "Error = 0.2 + 0.2 = 0.4" },
          { l: "Alpha", f: "α = ½ · ln(0.6 / 0.4) = 0.2027" },
          { l: "Correct samples", f: "0.2 · exp(−0.2027) = 0.1633" },
          { l: "Wrong samples", f: "0.2 · exp(+0.2027) = 0.2449" },
        ],
      },
      {
        type: "table",
        title: "Weights After Normalizing (Iteration 1)",
        head: ["Sample", "A", "B", "C", "D", "E"],
        rows: [["Weight", "0.1667", "0.1667", "0.2500", "0.1667", "0.2500"]],
        note: "Misclassified samples (C and E) now matter more.",
      },
      {
        type: "formula",
        title: "Iteration 2: Stump 2 is wrong on A and D",
        lines: [
          { l: "Weighted error", f: "Error = 0.1667 + 0.1667 = 0.3333" },
          {
            l: "Alpha",
            f: "α = ½ · ln(0.6667 / 0.3333) = 0.3466",
            n: "Higher than Stump 1, so Stump 2 gets more voting power.",
          },
        ],
      },
      {
        type: "table",
        title: "Weights After Normalizing (Iteration 2)",
        head: ["Sample", "A", "B", "C", "D", "E"],
        rows: [["Weight", "0.2500", "0.1250", "0.1875", "0.2500", "0.1875"]],
        note: "A and D now get more importance.",
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-final-prediction",
    name: "AdaBoost: Final Prediction",
    blocks: [
      {
        type: "formula",
        title: "Weighted Voting",
        lines: [{ l: "Final prediction", f: "H(x) = sign( Σ α(t) · h(t)(x) )" }],
        points: [
          "H(x) = Final prediction.",
          "α(t) = Importance of learner t.",
          "h(t)(x) = Prediction of learner t.",
          "The prediction uses weighted voting of all learners, not just the latest stump.",
        ],
      },
      {
        type: "formula",
        title: "Example: Stump 1 (α = 0.8) predicts +1, Stump 2 (α = 0.4) predicts −1",
        lines: [
          { l: "Weighted sum", f: "(0.8 × 1) + (0.4 × −1) = 0.4" },
          { l: "Final prediction", f: "sign(0.4) = +1" },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-scratch",
    name: "AdaBoost: Code from Scratch",
    blocks: [
      {
        type: "text",
        text: "This version supports binary classification with labels −1 and +1. It is educational; scikit-learn is the optimized choice for real use.",
      },
      {
        type: "code",
        title: "Decision Stump",
        code: `import numpy as np

class DecisionStump:

    def fit(self, X, y, weights):
        self.error = float('inf')

        for j in range(X.shape[1]):
            for threshold in np.unique(X[:, j]):
                for polarity in [1, -1]:

                    pred = np.where(X[:, j] <= threshold, -1, 1)
                    pred *= polarity

                    error = np.sum(weights[pred != y])

                    if error < self.error:
                        self.error = error
                        self.feature = j
                        self.threshold = threshold
                        self.polarity = polarity
        return self

    def predict(self, X):
        pred = np.where(X[:, self.feature] <= self.threshold, -1, 1)
        return self.polarity * pred`,
      },
      {
        type: "code",
        title: "AdaBoost Classifier",
        code: `class AdaBoostScratch:

    def __init__(self, n_estimators=10):
        self.n_estimators = n_estimators

    def fit(self, X, y):
        n = len(y)
        weights = np.ones(n) / n          # equal sample weights

        self.models = []
        self.alphas = []

        for _ in range(self.n_estimators):

            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            error = np.sum(weights[pred != y])      # weighted error

            if error >= 0.5:                        # not better than random
                break

            alpha = 0.5 * np.log((1 - error) / max(error, 1e-10))

            self.models.append(stump)
            self.alphas.append(alpha)

            if error <= 1e-10:                      # perfect classification
                break

            weights *= np.exp(-alpha * y * pred)    # update weights
            weights /= np.sum(weights)              # normalize

        if not self.models:
            raise ValueError("No useful weak learner found.")
        return self

    def predict(self, X):
        scores = np.zeros(X.shape[0])
        for alpha, model in zip(self.alphas, self.models):
            scores += alpha * model.predict(X)    # weighted voting
        return np.where(scores >= 0, 1, -1)`,
      },
      {
        type: "code",
        title: "Running the Model",
        code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X, y = make_classification(
    n_samples=500, n_features=5,
    n_informative=3, n_redundant=1,
    random_state=42
)

y = np.where(y == 1, 1, -1)   # labels must be -1 and +1

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = AdaBoostScratch(n_estimators=20)
model.fit(X_train, y_train)

print(accuracy_score(y_test, model.predict(X_test)))`,
      },
      {
        type: "points",
        title: "Mapping Code to Theory",
        points: [
          "`DecisionStump` = Finds the best weighted split.",
          "`error` = Weighted error using sample weights.",
          "`alpha` = Learner importance.",
          "`weights *= ...` = Weight update. `weights /= ...` = Normalization.",
          "`predict` = Weighted voting of all learners.",
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-hyperparameters",
    name: "AdaBoost Hyperparameters",
    blocks: [
      {
        type: "terms",
        items: [
          {
            term: "n_estimators",
            desc: "Default = 50. Number of weak learners. More means a more complex model and slower training; too many can overfit.",
          },
          {
            term: "learning_rate",
            desc: "Default = 1.0. How much each learner contributes. Lower means a smaller contribution.",
          },
          {
            term: "estimator",
            desc: "Default = DecisionTreeClassifier(max_depth=1). The weak learner. max_depth=1 gives a stump; deeper means more complex.",
          },
          { term: "random_state", desc: "Gives reproducible results." },
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "Older code (for example CampusX) uses `base_estimator`. Current scikit-learn uses `estimator` (renamed in version 1.2).",
          "`learning_rate` and `n_estimators` trade off: a lower learning rate generally needs more estimators, so tune them together.",
          "Decision trees do not need feature scaling.",
        ],
      },
      {
        type: "callout",
        title: "Remember",
        text: "n_estimators = Number of weak learners. learning_rate = Contribution of each learner. estimator = Base learner. max_depth = Complexity of the base tree.",
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-gridsearch",
    name: "AdaBoost: GridSearchCV",
    blocks: [
      {
        type: "text",
        text: "GridSearchCV tests every combination of the hyperparameters you list, using cross-validation, and picks the best one.",
      },
      {
        type: "points",
        title: "Steps",
        points: [
          "1. Define the estimator.",
          "2. Define the parameter grid.",
          "3. Create GridSearchCV.",
          "4. Fit on training data.",
          "5. Read the best parameters and score.",
          "6. Evaluate the best model on the test set.",
        ],
      },
      {
        type: "code",
        title: "GridSearchCV in Python",
        code: `from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.datasets import load_breast_cancer

X, y = load_breast_cancer(return_X_y=True)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

tree = DecisionTreeClassifier(random_state=42)
ada = AdaBoostClassifier(estimator=tree, random_state=42)

param_grid = {
    'n_estimators': [50, 100, 200],
    'learning_rate': [0.01, 0.1, 1.0],
    'estimator__max_depth': [1, 2, 3]
}

grid = GridSearchCV(
    estimator=ada, param_grid=param_grid,
    cv=5, scoring='accuracy', n_jobs=-1
)

grid.fit(X_train, y_train)

print("Best Parameters:", grid.best_params_)
print("Best CV Score:", grid.best_score_)

best_model = grid.best_estimator_
print("Test Accuracy:", best_model.score(X_test, y_test))`,
      },
      {
        type: "formula",
        title: "Counting the Fits",
        lines: [
          { l: "Combinations", f: "3 × 3 × 3 = 27" },
          { l: "With cv=5, total model fits", f: "27 × 5 = 135" },
        ],
      },
      {
        type: "terms",
        title: "Important Attributes",
        items: [
          { term: "best_params_", desc: "Best hyperparameter combination." },
          { term: "best_score_", desc: "Best average cross-validation score." },
          { term: "best_estimator_", desc: "Best fitted model." },
        ],
      },
      {
        type: "points",
        title: "Important",
        points: [
          "`estimator__max_depth`: the double underscore reaches a parameter inside the base estimator.",
          "Choose hyperparameters with cross-validation, then check the final model on unseen test data.",
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "adaboost-limits",
    name: "Limitations & Quick Revision",
    blocks: [
      {
        type: "compare",
        title: "Advantages vs Limitations of AdaBoost",
        items: [
          {
            title: "Advantages",
            text: "Turns weak learners into a strong classifier. Focuses on hard samples. Simple and effective for many classification problems.",
          },
          {
            title: "Limitations",
            text: "Sensitive to noisy data and outliers: a noisy sample that keeps getting misclassified keeps gaining weight. Sequential training cannot be fully parallelized. Can overfit with too many estimators or poor tuning.",
          },
        ],
      },
      {
        type: "points",
        title: "Quick Revision",
        points: [
          "Bagging = Independent models + Aggregation, reduces variance.",
          "Boosting = Sequential models + Error correction, mainly reduces bias.",
          "AdaBoost = Sequential learning + Adaptive sample weights.",
          "Sample weight = Importance of a sample. Wrong prediction raises it, correct prediction lowers it.",
          "Alpha = Importance of a stump, based on its weighted error.",
          "Normalization = Keeps sample weights summing to 1.",
          "Final prediction = Weighted majority vote of all stumps.",
          "Tuning = `n_estimators`, `learning_rate` (together), `estimator` / `max_depth`, with GridSearchCV.",
        ],
      },
      {
        type: "callout",
        title: "Remember",
        text: "AdaBoost focuses on weighted error, not just mistake count. Each stump gets its own alpha, and the final answer is a weighted vote of all stumps.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  SMALL HELPERS                                                      */
/* ------------------------------------------------------------------ */

// Lightweight Python highlighter: comments, strings, keywords, numbers
const TOKEN =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(from|import|as|class|def|return|for|in|if|break|raise|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm;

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
        className="absolute right-3 top-2.5 z-10 min-h-[36px] rounded-md border border-stone-200 dark:border-white/10 bg-white/90 dark:bg-stone-900/90 px-3.5 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/10 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 print:hidden"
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
            <dt className="gd-serif break-words text-[19px] sm:text-xl font-medium leading-snug text-stone-900 dark:text-stone-100">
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
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

function Boosting_22() {
  const [progress, setProgress] = useState(0);
  const [showTopArrow, setShowTopArrow] = useState(false);
  const [showBottomArrow, setShowBottomArrow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrollTop = h.scrollTop || document.body.scrollTop;
      const scrollHeight = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);

      setShowTopArrow(scrollTop > 200);
      setShowBottomArrow(scrollTop > 200 && scrollTop < scrollHeight - 200);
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

  const arrowBtn =
    "flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-lg hover:bg-stone-700 dark:hover:bg-white active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600";

  return (
    <div className="gd-page min-h-screen w-full overflow-x-hidden bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-500">
      <style>{FONT_CSS}</style>

      {/* scroll progress */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-teal-700 dark:bg-teal-400 z-50 print:hidden"
        style={{ width: `${progress}%` }}
      />

      {/* floating scroll arrows (kept clear of the phone's home bar) */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-4 z-40 flex flex-col gap-2 print:hidden">
        {showBottomArrow && (
          <button onClick={scrollToTop} className={arrowBtn} title="Go to top" aria-label="Go to top">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </button>
        )}
        {showTopArrow && (
          <button onClick={scrollToBottom} className={arrowBtn} title="Go to bottom" aria-label="Go to bottom">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* Page header */}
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
                Ensemble Learning Part 4: Boosting &amp; AdaBoost
              </h1>
            </div>

            <a
              href="#"
              aria-label="Download"
              className="flex-shrink-0 inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full bg-stone-900 dark:bg-stone-100 px-3 sm:px-5 text-sm sm:text-base font-semibold text-white dark:text-stone-900 transition-colors hover:bg-stone-700 dark:hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 print:hidden"
            >
              <Download size={18} strokeWidth={2.25} />
              <span className="hidden sm:inline">Download</span>
            </a>
          </div>

          {/* jump links: one swipeable row on phones, wrapping on larger screens */}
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

      <main className="mx-auto max-w-3xl px-4 sm:px-8 py-10 sm:py-20">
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
      </main>

      <Footer />
    </div>
  );
}

export default Boosting_22;