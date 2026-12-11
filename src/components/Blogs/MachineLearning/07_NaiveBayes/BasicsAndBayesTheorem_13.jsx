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
    id: "probability-basics",
    name: "Probability Basics",
    blocks: [
      {
        type: "text",
        title: "Probability",
        text: "The chance that something happens. A number from 0 to 1.",
      },
      {
        type: "formula",
        lines: [{ f: "P(A) = ways A can happen / all possible ways" }],
      },
      { type: "code", title: "Code: Probability", code: `df["Churn"].mean()` },

      {
        type: "text",
        title: "Conditional Probability",
        text: "The chance of A, when we already know B happened. Read \"|\" as \"given that\".",
      },
      {
        type: "formula",
        lines: [{ f: "P(A | B) = P(A and B) / P(B)" }],
        points: [
          "Example: P(spam) = 0.10, but P(spam | word \"free\") = 0.75.",
          "P(A | B) is NOT the same as P(B | A).",
        ],
      },
      {
        type: "code",
        title: "Code: Conditional Probability",
        code: `df[df["Contract"] == "Month-to-month"]["Churn"].mean()`,
      },

      {
        type: "text",
        title: "Independent Events",
        text: "One event does not change the chance of the other.",
      },
      {
        type: "formula",
        lines: [{ f: "P(A and B) = P(A) × P(B), or P(A | B) = P(A)" }],
        points: [
          "Example: two coin tosses. Naive Bayes assumes the columns are independent (this is the \"naive\" part).",
        ],
      },
      {
        type: "code",
        title: "Code: Independent Events",
        code: `chi2_contingency(pd.crosstab(df["gender"], df["Churn"]))[1]     # big p-value = independent`,
      },

      {
        type: "text",
        title: "Mutually Exclusive Events",
        text: "Two events that cannot happen together.",
      },
      {
        type: "formula",
        lines: [
          { f: "P(A and B) = 0, so P(A or B) = P(A) + P(B)" },
          { l: "If they can overlap", f: "P(A or B) = P(A) + P(B) − P(A and B)" },
        ],
        points: [
          "Example: one die roll cannot show 2 and 5 together. A customer has only one contract type.",
        ],
      },
      {
        type: "code",
        title: "Code: Mutually Exclusive Events",
        code: `((df["Contract"] == "Month-to-month") & (df["Contract"] == "Two year")).mean()     # 0`,
      },

      {
        type: "points",
        title: "Mix-up to avoid",
        points: [
          "Mutually exclusive = cannot happen together. Independent = do not affect each other. They are almost opposite.",
          "If A happens and B becomes impossible, then A affects B. So they are not independent.",
        ],
      },
    ],
  },
  {
    id: "bayes-theorem",
    name: "Bayes Theorem",
    blocks: [
      {
        type: "text",
        text: "Bayes Theorem flips a probability. We often know P(B | A), but we want P(A | B). Bayes gives us the second one from the first one.",
      },
      {
        type: "text",
        title: "Why",
        text: "Easy to know: \"Of all spam mails, how many have the word free?\" (look in the spam folder). What we want: \"This new mail has the word free. How likely is it spam?\"",
      },
      {
        type: "formula",
        title: "Formula",
        lines: [{ f: "P(A | B) = P(B | A) × P(A) / P(B)" }],
        points: ["In one line: new belief = old belief × how strongly the clue points to it."],
      },
      {
        type: "terms",
        items: [
          { term: "Prior  P(A)", desc: "chance BEFORE we see the clue (how common is spam?)." },
          { term: "Likelihood  P(B | A)", desc: "how often the clue shows up if A is true (how often does spam have \"free\"?)." },
          { term: "Evidence  P(B)", desc: "how often the clue shows up in ALL mails." },
          { term: "Posterior  P(A | B)", desc: "chance AFTER we see the clue. This is the answer." },
        ],
      },
      {
        type: "formula",
        title: "How to get P(B) when we don't have it",
        lines: [{ f: "P(B) = P(B | A) × P(A) + P(B | not A) × P(not A)" }],
      },
      {
        type: "points",
        title: "Example 1 (spam)",
        points: [
          "1000 mails, 100 spam. 30 spam mails have \"free\". 10 real mails have \"free\" (out of 900).",
          "Prior = 0.10, Likelihood = 0.30, Evidence = 0.30×0.10 + 0.011×0.90 = 0.04",
          "Posterior = 0.30 × 0.10 / 0.04 = 0.75",
          "One word moved the chance of spam from 10% to 75%.",
        ],
      },
      {
        type: "points",
        title: "Example 2 (medical test, needed to understand the base rate)",
        points: [
          "1% of people are sick. Test finds 99% of sick people. Test gives a false alarm for 5% of healthy people.",
          "Imagine 10,000 people: 100 sick, 9,900 healthy.",
          "Positive among sick = 99. Positive among healthy = 495. Total positive = 594.",
          "Really sick among positives = 99 / 594 = 17%, NOT 99%.",
          "Why: the disease is rare, so there are many healthy people, and even a small false alarm rate gives more false positives than real ones.",
          "This mistake is called the base rate fallacy.",
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "P(A | B) is NOT the same as P(B | A). Never mix them.",
          "Always use the prior (base rate). Rare events give many false alarms.",
          "Explain with counts (\"out of 10,000 people...\") not formulas. Managers and doctors understand counts.",
          "The prior is just the share of each class in the training data.",
          "Today's posterior becomes tomorrow's prior when new clues come (Bayesian updating).",
          "In Naive Bayes, P(B) is the same for all classes, so we skip it and compare only the top part.",
        ],
      },
      {
        type: "code",
        title: "Code (own small dataset, 10 mails: 4 spam, 6 real)",
        code: `import pandas as pd

mails = pd.DataFrame({
    "has_free": [1, 1, 1, 0, 1, 0, 0, 0, 0, 0],
    "spam":     [1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
})

prior      = mails["spam"].mean()                                # P(spam) = 0.4
likelihood = mails[mails["spam"] == 1]["has_free"].mean()        # P(free | spam) = 0.75
evidence   = mails["has_free"].mean()                            # P(free) = 0.4
posterior  = likelihood * prior / evidence                       # P(spam | free) = 0.75

mails[mails["has_free"] == 1]["spam"].mean()                     # count directly = 0.75 (same)

def bayes(prior, hit, false_alarm):
    return hit * prior / (hit * prior + false_alarm * (1 - prior))

bayes(0.01, 0.99, 0.05)                                          # 0.167, the medical test`,
      },
    ],
  },
  {
    id: "naive-bayes-intuition",
    name: "Naive Bayes Intuition and Maths",
    blocks: [
      {
        type: "text",
        text: "Naive Bayes is a classifier that uses Bayes Theorem with many clues (columns). It \"naively\" assumes every clue is independent of the others. It scores each class and picks the class with the biggest score.",
      },
      {
        type: "text",
        title: "Why",
        text: "A real mail has many clues (free, offer, win, money). Bayes needs P(free, offer, win, money | spam), meaning how many spam mails have ALL the words together. We almost never have enough data to count that. The naive trick fixes this: count each clue alone, then multiply.",
      },
      {
        type: "formula",
        title: "Formula",
        lines: [
          { l: "Bayes", f: "P(spam | clues) = P(clues | spam) × P(spam) / P(clues)" },
          { l: "Naive trick", f: "P(free, offer | spam) = P(free | spam) × P(offer | spam)" },
          { l: "Score of a class", f: "P(class) × P(x1 | class) × P(x2 | class) × ..." },
        ],
        points: [
          "We skip P(clues), because it is the same for every class. Pick the class with the biggest score.",
          "To get chances, divide each score by the total of all scores.",
        ],
      },
      {
        type: "points",
        title: "Why \"naive\"",
        points: [
          "We pretend the clues are independent. In real life they are not (\"free\" and \"offer\" come together).",
          "The chance numbers are a bit off, but the winning class is usually still right. That is all we need.",
        ],
      },
      {
        type: "points",
        title: "Example (10 mails, 4 spam and 6 real, new mail has \"free\" and \"offer\")",
        points: [
          "Prior: P(spam) = 0.4, P(real) = 0.6",
          "Spam: P(free | spam) = 0.75, P(offer | spam) = 0.75",
          "Real: P(free | real) = 0.167, P(offer | real) = 0.167",
          "Spam score = 0.4 × 0.75 × 0.75 = 0.225",
          "Real score = 0.6 × 0.167 × 0.167 = 0.0167",
          "Spam wins. P(spam) = 0.225 / (0.225 + 0.0167) = 0.93",
        ],
      },
      {
        type: "points",
        title: "Two problems and their fixes",
        points: [
          {
            text: "Zero problem: a word never seen in spam gives P = 0. One zero kills the whole multiplication.",
            sub: [
              "Fix: Laplace smoothing. Add 1 to every count, so nothing is exactly zero.",
              "In sklearn it is `alpha`. alpha = 1 is the default.",
            ],
          },
          {
            text: "Tiny numbers problem: multiplying 1000 small numbers gives a number so tiny the computer rounds it to 0.",
            sub: ["Fix: use logs. Log turns multiply into add. sklearn does this inside."],
          },
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "Very fast. Training is just counting.",
          "Needs very little data. Handles thousands of columns (like words).",
          "Types: `BernoulliNB` (0/1 columns), `MultinomialNB` (word counts), `GaussianNB` (numbers, Topic 5), `CategoricalNB` (category columns).",
          "Keep smoothing on. Choose alpha by cross-validation (0.01, 0.1, 1).",
          "Chances are often too close to 0 or 1. Use it to rank and classify. Calibrate if you need reliable chances.",
          "If the same information is added twice (two similar columns), it is counted twice and the model gets over-confident. Remove duplicates.",
          "Good fast baseline for text. If a stronger model does not beat it by much, keep the simple one.",
          "`partial_fit` lets it learn from new data without starting again.",
        ],
      },
      {
        type: "code",
        title: "Code (own small data, sklearn)",
        code: `import pandas as pd
from sklearn.naive_bayes import BernoulliNB

mails = pd.DataFrame({
    "free":  [1, 1, 1, 0, 1, 0, 0, 0, 0, 0],
    "offer": [1, 0, 1, 1, 0, 0, 0, 1, 0, 0],
    "spam":  [1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
})
X = mails[["free", "offer"]]
y = mails["spam"]
new = pd.DataFrame({"free": [1], "offer": [1]})

model = BernoulliNB(alpha=1)                    # alpha = smoothing
model.fit(X, y)                                 # learns by counting

model.predict(new)                              # [1] = spam
model.predict_proba(new)                        # [chance of real, chance of spam]
np.exp(model.class_log_prior_)                  # priors: [0.6, 0.4]
np.exp(model.feature_log_prob_)                 # P(word = 1 | class), one row per class

BernoulliNB(alpha=1e-10).fit(X, y).predict_proba(new)    # almost no smoothing: about [0.07, 0.93], same as by hand`,
      },
    ],
  },
  {
    id: "naive-bayes-in-code",
    name: "Naive Bayes in Code",
    blocks: [
      {
        type: "text",
        text: "Using Naive Bayes in sklearn. Training is just counting. The 4 steps are: 1) make the data, 2) turn everything into numbers, 3) fit (count), 4) predict.",
      },
      {
        type: "text",
        title: "Why",
        text: "sklearn only takes numbers. Categories need an encoder and text needs a vectorizer. Then Naive Bayes counts each column alone.",
      },
      {
        type: "table",
        title: "Which Naive Bayes to use",
        head: ["Data", "Use"],
        rows: [
          ["Categories (Sunny, Rainy)", "`CategoricalNB`"],
          ["Word COUNTS in text", "`MultinomialNB`"],
          ["0/1 columns (word is there or not)", "`BernoulliNB`"],
          ["Numbers (25.5, 80)", "`GaussianNB` (next topic)"],
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "`alpha` = smoothing. Default 1. Tune with cross-validation (0.01, 0.1, 1).",
          "Ordinal numbers (0, 1, 2) are fine for CategoricalNB. They are only labels. Naive Bayes never treats 2 as bigger than 1.",
          "Use the SAME encoder for training and new data (`enc.transform`, not `fit_transform`).",
          "`predict_proba` columns follow `model.classes_` (alphabetical). Check it before reading.",
          "Mixed clues give unsure answers (close to 50-50).",
          "A word never seen in training is ignored, so it does not break the model.",
          "A new category never seen in training can break CategoricalNB. Clean the data or set `min_categories`.",
          "Put the vectorizer and the model in a Pipeline, so training and new data use the same steps.",
          "Small data (14 rows) is used only to learn the idea. In real work, use `train_test_split` or `cross_val_score`, and check precision, recall and F1.",
          "For real text use `TfidfVectorizer` (gives less weight to very common words). MultinomialNB works with it.",
          "Chances are often too sure. Use them to rank, not as exact numbers.",
        ],
      },
      {
        type: "code",
        title: "Code 1 (categories, play cricket or not)",
        code: `days = pd.DataFrame({
    "Weather": ["Sunny","Sunny","Overcast","Rainy","Rainy","Rainy","Overcast","Sunny","Sunny","Rainy","Sunny","Overcast","Overcast","Rainy"],
    "Temp":    ["Hot","Hot","Hot","Mild","Cool","Cool","Cool","Mild","Cool","Mild","Mild","Mild","Hot","Mild"],
    "Wind":    ["Weak","Strong","Weak","Weak","Weak","Strong","Strong","Weak","Weak","Weak","Strong","Strong","Weak","Strong"],
    "Play":    ["No","No","Yes","Yes","Yes","No","Yes","No","Yes","Yes","Yes","Yes","Yes","No"],
})
X = days[["Weather", "Temp", "Wind"]]
y = days["Play"]

enc = OrdinalEncoder()                      # words to numbers
Xn = enc.fit_transform(X)
model = CategoricalNB(alpha=1).fit(Xn, y)   # just counting

new = pd.DataFrame({"Weather": ["Sunny"], "Temp": ["Cool"], "Wind": ["Strong"]})
model.predict(enc.transform(new))           # ['No']
model.predict_proba(enc.transform(new))     # [[0.567 0.433]] = [No, Yes], a close call
np.exp(model.class_log_prior_)              # priors [0.357 0.643] = [No, Yes]`,
      },
      {
        type: "code",
        title: "Code 2 (text, spam or not)",
        code: `texts = ["win free money now", "free offer win prize", "limited offer free gift", "claim your free prize now",
         "meeting at 10 tomorrow", "lunch with the team", "project report attached", "see you at the meeting"]
labels = [1, 1, 1, 1, 0, 0, 0, 0]           # 1 = spam

model = make_pipeline(CountVectorizer(), MultinomialNB(alpha=1))
model.fit(texts, labels)                    # words to counts, then counting

model.predict(["free money offer", "team meeting tomorrow", "free lunch meeting"])    # [1 0 0]
model.predict_proba(["free lunch meeting"])                                           # [[0.564 0.436]] unsure, mixed clues`,
      },
    ],
  },
  {
    id: "gaussian-naive-bayes",
    name: "Gaussian Naive Bayes (Numerical Data)",
    blocks: [
      {
        type: "text",
        text: "Gaussian Naive Bayes is Naive Bayes for number columns. For each class and each column, it learns two things: the usual value (mean) and the spread (variance). The closer a new number is to a class's usual value, the more points that class gets.",
      },
      {
        type: "text",
        title: "Why",
        text: "Counting works for words and categories (\"3 of 4 spam mails have the word free\"). It does not work for numbers. How many apples weigh exactly 158 g? Maybe none.",
      },
      {
        type: "points",
        title: "Simple story",
        points: [
          "Closed eyes. A friend says the fruit weighs 158 g.",
          "Apples are usually about 162 g. Oranges are usually about 143 g.",
          "158 is close to 162 and far from 143. So guess apple.",
          "The model does the same thing for every column, then multiplies the points.",
        ],
      },
      {
        type: "terms",
        title: "What the model learns (only 2 numbers)",
        items: [
          { term: "Mean (μ)", desc: "the usual value of a class." },
          {
            term: "Variance (σ²)",
            desc: "how much the fruits differ from each other. Small = all almost the same. Big = some light, some heavy.",
          },
        ],
      },
      {
        type: "points",
        title: "The bell",
        points: [
          "Most apples are near the usual weight. Few are far. Drawn as a picture, it looks like a bell.",
          "The bell is just a closeness score. Near the usual value = high score. Far = low score.",
        ],
      },
      {
        type: "formula",
        title: "Formula",
        lines: [
          { l: "Height of the bell at x", f: "P(x | class) = 1 / (σ·√(2π)) × e^( −(x − μ)² / (2σ²) )" },
          { l: "Score of a class", f: "P(class) × height(column 1) × height(column 2) × ..." },
        ],
        points: [
          "Pick the class with the biggest score.",
          "Do not memorize the formula. Remember: closer to the usual value = higher score.",
        ],
      },
      {
        type: "points",
        title: "Example (weight 158 g, diameter 7.1 cm)",
        points: [
          "Apple is closer on weight (about 3 times better) and on diameter (about 2 times better).",
          "Multiply: 3 × 2 = about 6 times more likely to be an apple.",
          "Priors are 50-50, so nothing changes. Final: about 87% Apple.",
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "The \"height\" is a density, not a real probability. It can be more than 1 for a very narrow bell. This is fine, because we only compare the scores.",
          "Scaling is not needed. Each column and class has its own mean and variance.",
          "Check that each column looks like a bell (histogram per class). If skewed (income, price), use log or `PowerTransformer` first.",
          "Related columns (weight and diameter) break the independence idea. Remove one if the score is weak.",
          "`var_smoothing` (default 1e-9) adds a tiny number to every variance, so it never divides by zero. Bigger value = wider bell, calmer model. Try 1e-9 up to 1e-1 with cross-validation.",
          "Chances are often too sure. A fruit of 200 g and 9 cm gets 100% Apple, even though no apple was ever that big. Use chances to rank, or calibrate them.",
          "Mixed data (numbers and categories): bin the numbers (`KBinsDiscretizer`) and use CategoricalNB, or use a tree model.",
          "Fast first model. Small data (12 rows) is only for learning the idea. In real work, split the data and check F1.",
        ],
      },
      {
        type: "code",
        code: `fruits = pd.DataFrame({
    "weight":   [150, 160, 170, 155, 165, 175, 130, 140, 150, 135, 145, 160],
    "diameter": [7.0, 7.5, 7.8, 7.2, 7.6, 7.9, 6.0, 6.5, 6.8, 6.2, 6.6, 7.0],
    "fruit":    ["Apple"] * 6 + ["Orange"] * 6,
})
X = fruits[["weight", "diameter"]]
y = fruits["fruit"]

model = GaussianNB()
model.fit(X, y)                                 # finds mean and variance for each class and column

model.theta_                                    # means:     [[162.5  7.5 ], [143.33  6.52]]
model.var_                                      # variances: [[ 72.92  0.1 ], [ 97.22  0.11]]
model.class_prior_                              # priors: [0.5 0.5]

new = pd.DataFrame({"weight": [158], "diameter": [7.1]})
model.predict(new)                              # ['Apple']
model.predict_proba(new)                        # [[0.866 0.134]] = [Apple, Orange]`,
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
/*  QUIZ DATA — exactly 14 questions                                   */
/* ------------------------------------------------------------------ */

const QUIZ_QUESTIONS = [
  {
    question: "What is probability?",
    options: [
      "The chance that something happens — a number between 0 and 1",
      "A number between −1 and 1",
      "A percentage that must always be bigger than 50%",
      "The same as accuracy",
    ],
    answer: 0,
    explanation:
      "Probability is the chance that something happens, expressed as a number from 0 to 1. P(A) = ways A can happen / all possible ways.",
  },
  {
    question: "Which formula gives the conditional probability P(A | B)?",
    options: [
      "P(A | B) = P(A) + P(B)",
      "P(A | B) = P(A and B) / P(B)",
      "P(A | B) = P(B) × P(A)",
      "P(A | B) = P(A and B) / P(A)",
    ],
    answer: 1,
    explanation:
      "Conditional probability is P(A | B) = P(A and B) / P(B). It answers: what is the chance of A, given that we already know B happened?",
  },
  {
    question: "Is P(A | B) always equal to P(B | A)?",
    options: [
      "Yes, they are always the same",
      "No — P(A | B) and P(B | A) are NOT the same; mixing them is a common mistake",
      "Only when A and B are mutually exclusive",
      "Only when A and B are independent",
    ],
    answer: 1,
    explanation:
      "P(spam) = 0.10 but P(spam | word \"free\") = 0.75 — the reverse is not equal. Bayes Theorem exists exactly because the two are different.",
  },
  {
    question: "For two independent events A and B, which statement is true?",
    options: [
      "P(A and B) = P(A) × P(B)  (equivalently, P(A | B) = P(A))",
      "P(A and B) = P(A) + P(B)",
      "P(A and B) = 0",
      "P(A | B) = P(B)",
    ],
    answer: 0,
    explanation:
      "Independent events don't affect each other, so their joint probability is the product: P(A and B) = P(A) × P(B). Example: two coin tosses.",
  },
  {
    question: "Two events that cannot happen together are called…",
    options: ["Independent", "Conditional", "Mutually exclusive", "Bayesian"],
    answer: 2,
    explanation:
      "Mutually exclusive events cannot happen together: P(A and B) = 0, so P(A or B) = P(A) + P(B). Example: one die roll cannot show 2 and 5 together.",
  },
  {
    question: "How are 'mutually exclusive' and 'independent' related?",
    options: [
      "They mean exactly the same thing",
      "They are almost opposite: mutually exclusive means cannot happen together, independent means they don't affect each other",
      "Mutually exclusive means one causes the other; independent means they're unrelated",
      "Both mean the events always happen together",
    ],
    answer: 1,
    explanation:
      "They are almost opposites. If A happening makes B impossible, then A affects B — so A and B cannot be independent. That is exactly why 'mutually exclusive' is not 'independent'.",
  },
  {
    question: "What is the formula of Bayes Theorem?",
    options: [
      "P(A | B) = P(B | A) × P(A) / P(B)",
      "P(A | B) = P(A) × P(B)",
      "P(A | B) = P(A) / P(B)",
      "P(A | B) = P(A and B) + P(B)",
    ],
    answer: 0,
    explanation:
      "Bayes Theorem flips a probability: P(A | B) = P(B | A) × P(A) / P(B). It builds the new belief from the old belief plus how strongly the clue points to it.",
  },
  {
    question: "In Bayes Theorem, what does the 'prior' P(A) represent?",
    options: [
      "The chance AFTER we see the clue",
      "The chance BEFORE we see the clue — how common the event is to begin with",
      "How often the clue shows up in ALL data",
      "How often the clue shows up when A is true",
    ],
    answer: 1,
    explanation:
      "Prior P(A) = chance BEFORE seeing the clue. Likelihood = how often the clue shows up when A is true. Evidence = how often the clue shows up in all data. Posterior = chance AFTER the clue.",
  },
  {
    question: "In the medical test example (1% sick, test catches 99% of sick, 5% false alarm), what fraction of positive tests are actually sick?",
    options: [
      "About 99%, because the test is 99% accurate",
      "About 50%, because there are two possible outcomes",
      "About 17%, because the disease is rare and false alarms from the many healthy people outnumber true positives",
      "About 5%, because that is the false-alarm rate",
    ],
    answer: 2,
    explanation:
      "Out of 10,000 people: 99 true positives and 495 false positives → 99 / 594 ≈ 17%. This is the base rate fallacy: the disease is rare, so most positives are false alarms.",
  },
];

/* ------------------------------------------------------------------ */
/*  QUIZ — localStorage persistence (30 minutes per attempt)           */
/* ------------------------------------------------------------------ */

const QUIZ_STORAGE_KEY = "quiz:basics-bayes-theorem-13:v1";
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
    /* storage unavailable — the quiz still works in memory */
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

  /* Persist on every change (does NOT extend the 30-minute window) */
  useEffect(() => {
    saveQuizState(quiz);
  }, [quiz]);

  /* Auto-expire while the page stays open */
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
      {/* Header + mode selector */}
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

      {/* Results */}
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

      {/* Vertical mode */}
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

      {/* Horizontal mode */}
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

      {/* Submit */}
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

function BasicsAndBayesTheorem_13() {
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

      {/* scroll progress */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-teal-700 dark:bg-teal-400 z-50 print:hidden"
        style={{ width: `${progress}%` }}
      />

      {/* compact floating navigation panel (kept clear of the phone's home bar) */}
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
                Naive Bayes: Probability, Bayes Theorem and Classification
              </h1>
            </div>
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

export default BasicsAndBayesTheorem_13;