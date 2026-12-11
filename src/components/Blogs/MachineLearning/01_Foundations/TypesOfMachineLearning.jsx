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
    id: "types-of-ml",
    name: "Types of Machine Learning",
    blocks: [
      {
        type: "text",
        text: "Machine Learning types are decided by one question: does the data have the answer column?",
      },
      {
        type: "terms",
        items: [
          { term: "Answers are there", desc: "Supervised learning" },
          { term: "No answers", desc: "Unsupervised learning" },
        ],
      },
      {
        type: "text",
        title: "Why",
        text: "Every ML project starts with this choice. It decides which algorithms we can use and how we check the result.",
      },
    ],
  },
  {
    id: "supervised",
    name: "Supervised Learning",
    blocks: [
      {
        type: "text",
        text: "The data has inputs (X) AND correct answers (y). The model learns from examples that already have answers, then predicts the answer for new data.",
      },
      {
        type: "text",
        title: "Think of it like this",
        text: "A student with a teacher. The teacher gives questions with the answer key. The student practices, then takes the real exam.",
      },
      {
        type: "terms",
        title: "Two kinds",
        items: [
          { term: "Regression", desc: "predicts a NUMBER (house price, salary, total bill)." },
          { term: "Classification", desc: "predicts a CLASS (spam or not, leave or stay, contract type)." },
        ],
      },
      {
        type: "points",
        title: "Examples",
        points: ["Linear Regression, Logistic Regression, Naive Bayes, KNN, SVM, Trees."],
      },
    ],
  },
  {
    id: "unsupervised",
    name: "Unsupervised Learning",
    blocks: [
      {
        type: "text",
        text: "The data has ONLY inputs. There is no answer column. The model finds patterns by itself.",
      },
      {
        type: "text",
        title: "Think of it like this",
        text: "A pile of mixed toys. Nobody tells you the groups. You sort them yourself: cars, dolls, blocks.",
      },
      {
        type: "terms",
        title: "Main kinds",
        items: [
          { term: "Clustering", desc: "puts similar rows into groups (customer groups, K-Means)." },
          { term: "Dimensionality reduction", desc: "keeps fewer columns, loses little information (PCA)." },
          { term: "Association rules", desc: 'finds things that go together ("bread and butter").' },
          { term: "Anomaly detection", desc: "finds rows that look strange (fraud, machine faults)." },
        ],
      },
    ],
  },
  {
    id: "semi-and-reinforcement",
    name: "Two More Types",
    blocks: [
      {
        type: "terms",
        items: [
          {
            term: "Semi-supervised",
            desc: "a few rows have answers, most do not. Labeling is costly, so the few answers help with the many. Example: 100 labeled photos and 100,000 unlabeled photos.",
          },
          {
            term: "Reinforcement",
            desc: "the model tries things and gets rewards or penalties, like training a dog with treats. Examples: game programs, robots learning to walk.",
          },
        ],
      },
    ],
  },
  {
    id: "real-life",
    name: "Real Life Example",
    blocks: [
      {
        type: "text",
        text: "A phone company has customers with monthly calls and data used.",
      },
      {
        type: "compare",
        items: [
          {
            title: "Supervised",
            text: "We also know who bought the premium plan. Train a model to predict who will buy premium next.",
          },
          {
            title: "Unsupervised",
            text: "No answer column. Ask the model for natural groups. It may find heavy users and light users. The business decides what to do with each group.",
          },
        ],
      },
      {
        type: "points",
        title: "Important points",
        points: [
          "Only difference when training: supervised uses `fit(X, y)`. Unsupervised uses `fit(X)`.",
          "Unsupervised groups have no names. WE give them meaning. The group numbers (0, 1) are only names and can swap between runs.",
          "Gradient Descent is NOT a type of learning. It is a method to find the best weights.",
          "Where we saw them: Groups 1 to 13 are supervised. Group 14 (Clustering) is unsupervised. PCA is also unsupervised.",
        ],
      },
      {
        type: "code",
        code: `from sklearn.linear_model import LinearRegression
from sklearn.cluster import KMeans

# Supervised: we give X AND y (the answers)
model = LinearRegression()
model.fit(X, y)

# Unsupervised: we give only X (no answers)
km = KMeans(n_clusters=2)
km.fit(X)
print(km.labels_)    # group numbers 0, 1 (only names, can swap between runs)`,
      },
    ],
  },
  {
    id: "industry-standard",
    name: "Industry Standard",
    blocks: [
      {
        type: "points",
        points: [
          "Most business ML is supervised (clear predictions: will leave, will pay, price). The costly part is getting good labels.",
          "Unsupervised is used to explore data, make customer segments, find odd rows (fraud), and cut columns with PCA before a supervised model.",
          "They are often combined: cluster first, then use the cluster number as a new column in a supervised model.",
          {
            text: "Checking quality is different.",
            sub: [
              "Supervised has clear scores on test data (accuracy, F1, RMSE).",
              'Unsupervised has no single right answer, so teams use silhouette score and the question "do these groups make business sense?"',
            ],
          },
          "Big language models first learn from huge unlabeled data (self-supervised learning), then are fine-tuned with labeled data.",
          "If labels are wrong or biased, a supervised model learns the same mistakes. Always check labels.",
          "Start simple. Build a supervised baseline when you have labels. Use unsupervised when you have no labels, or when you want to understand the data.",
        ],
      },
    ],
  },
  {
    id: "remember-and-practice",
    name: "Remember and Practice",
    blocks: [
      {
        type: "callout",
        title: "One line to remember",
        text: "Supervised = learn from examples with answers. Unsupervised = find patterns with no answers.",
      },
      {
        type: "points",
        title: "Practice",
        intro: "Take any small table you know. Decide: does it have an answer column?",
        points: [
          "If yes, say if the answer is a number or a class (regression or classification).",
          "If no, say what groups you would look for (clustering).",
        ],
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
        className="absolute right-3 top-2.5 z-10 min-h-[36px] cursor-pointer rounded-md border border-stone-200 dark:border-white/10 bg-white/90 dark:bg-stone-900/90 px-3.5 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/10 hover:border-stone-300 dark:hover:border-white/20 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 print:hidden"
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
  return text.split("`").map((chunk, i) =>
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
function Compare({ items }) {
  return (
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
    case "terms":
      return <Terms title={block.title} items={block.items} />;
    case "compare":
      return <Compare items={block.items} />;
    case "callout":
      return <Callout title={block.title} text={block.text} />;
    case "points":
      return (
        <div>
          {block.title && <Label>{block.title}</Label>}
          {block.intro && (
            <p className="mb-3.5 text-[16px] sm:text-[17px] leading-[1.7] text-stone-800 dark:text-stone-200">
              {block.intro}
            </p>
          )}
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
/*  QUIZ — 7 questions, localStorage-backed (30-minute attempt)        */
/* ------------------------------------------------------------------ */

const QUIZ_STORAGE_KEY = "quiz:types-of-machine-learning:attempt";
const ATTEMPT_MS = 30 * 60 * 1000;

const QUIZ_QUESTIONS = [
  {
    question: "What single question decides whether a machine learning problem is supervised or unsupervised?",
    options: [
      "Does the data have an answer column?",
      "How many rows does the dataset have?",
      "Which Python library is used?",
      "How fast does the model train?",
    ],
    correct: 0,
    explanation:
      "The notes state: 'Machine Learning types are decided by one question: does the data have the answer column?' If answers are present, it is supervised; if not, it is unsupervised.",
  },
  {
    question: "Which call correctly trains a supervised model in scikit-learn?",
    options: ["model.fit(X)", "model.fit(y)", "model.fit(X, y)", "model.fit(X, y, z)"],
    correct: 2,
    explanation:
      "Supervised learning uses both inputs (X) and answers (y), so we call fit(X, y). Unsupervised learning uses only fit(X).",
  },
  {
    question: "Predicting whether an email is spam or not is an example of which task?",
    options: ["Classification", "Regression", "Clustering", "Dimensionality reduction"],
    correct: 0,
    explanation:
      "Classification predicts a class (spam or not). Regression predicts a number, such as a house price or salary.",
  },
  {
    question: "Which of the following is an unsupervised learning technique?",
    options: ["Linear Regression", "Logistic Regression", "Naive Bayes", "K-Means clustering"],
    correct: 3,
    explanation:
      "Clustering (like K-Means) is unsupervised — it groups similar rows without an answer column. Linear Regression, Logistic Regression, and Naive Bayes are supervised algorithms.",
  },
  {
    question: "What is Gradient Descent in the context of machine learning?",
    options: [
      "A type of supervised learning",
      "A type of unsupervised learning",
      "A method to find the best weights, not a type of learning",
      "A reinforcement learning algorithm",
    ],
    correct: 2,
    explanation:
      "The notes clearly state: 'Gradient Descent is NOT a type of learning. It is a method to find the best weights.'",
  },
  {
    question: "What does semi-supervised learning mean?",
    options: [
      "All rows have answers.",
      "No rows have answers.",
      "A few rows have answers, most do not.",
      "The model learns from rewards and penalties.",
    ],
    correct: 2,
    explanation:
      "Semi-supervised learning uses a small set of labeled rows plus a large set of unlabeled rows. Labeling is costly, so a few answers help with the many.",
  },
  {
    question: "The cluster numbers (0, 1) produced by K-Means…",
    options: [
      "Are the true labels of each row.",
      "Are only names that can swap between runs — we give them meaning.",
      "Are always sorted by importance.",
      "Are guaranteed to stay the same across runs.",
    ],
    correct: 1,
    explanation:
      "Unsupervised groups have no names. The group numbers (0, 1) are only names and can swap between runs. WE give them meaning based on business sense.",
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
        <span className="gd-mono flex-shrink-0 rounded-md bg-stone-100 dark:bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-teal-800 dark:text-teal-300">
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
              "border-stone-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-teal-700 dark:hover:border-teal-400 hover:bg-teal-50/50 dark:hover:bg-teal-400/5";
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
              <span className="gd-mono mt-0.5 flex-shrink-0 text-xs font-semibold text-stone-500 dark:text-stone-400" aria-hidden="true">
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
    `inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
      active
        ? "bg-teal-700 dark:bg-teal-400 text-white dark:text-stone-900 shadow-sm"
        : "text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
    }`;

  const submitCls =
    "inline-flex min-h-[48px] w-full items-center justify-center cursor-pointer rounded-full bg-teal-700 dark:bg-teal-400 px-6 text-[15px] sm:text-base font-semibold text-white dark:text-stone-900 transition hover:bg-teal-800 dark:hover:bg-teal-300 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50";

  const navBtnCls = (disabled) =>
    `inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
      disabled
        ? "border-stone-200 dark:border-white/10 text-stone-400 dark:text-stone-600 cursor-not-allowed opacity-60"
        : "cursor-pointer border-stone-300 dark:border-white/15 text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white active:scale-[0.98]"
    }`;

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      className="scroll-mt-4 py-10 sm:py-12 border-t border-stone-200 dark:border-white/10"
    >
      <div className="mb-7 sm:mb-8 flex items-baseline gap-3 sm:gap-4">
        <span className="gd-serif text-4xl sm:text-5xl italic leading-none text-teal-800 dark:text-teal-300" aria-hidden="true">
          ✎
        </span>
        <h2
          id="quiz-heading"
          className="gd-serif min-w-0 text-[1.65rem] sm:text-4xl font-medium tracking-[-0.015em] leading-snug text-stone-900 dark:text-white"
        >
          Quiz
        </h2>
      </div>

      <p className="mb-6 max-w-[62ch] text-[16px] sm:text-[17px] leading-[1.7] text-stone-700 dark:text-stone-300">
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
          <p className="gd-serif text-2xl sm:text-3xl font-medium text-stone-900 dark:text-stone-100">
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
            <p className="text-sm font-medium text-stone-600 dark:text-stone-400">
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

function TypesOfMachineLearning() {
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
    "flex min-h-[44px] w-full cursor-pointer items-center gap-2 px-4 text-[13px] sm:text-sm font-medium text-stone-700 dark:text-stone-300 transition hover:bg-stone-100 dark:hover:bg-white/10 hover:text-teal-800 dark:hover:text-teal-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-inset";

  return (
    <div className="gd-page min-h-screen w-full overflow-x-hidden bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-500">
      <style>{FONT_CSS}</style>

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
                Types of Machine Learning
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

        {/* Interactive quiz — placed after all content, before the footer */}
        <Quiz />
      </main>

      <Footer />
    </div>
  );
}

export default TypesOfMachineLearning;