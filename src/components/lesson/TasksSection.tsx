import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  CLASSIFICATION_ITEMS,
  MATCHING_PAIRS,
  MAX_TASK1_SCORE,
  MAX_TASK2_SCORE,
  MAX_TASK3_SCORE,
  MAX_TASK4_SCORE,
  ORDER_INITIAL_INDICES,
  PANORAMA_CREATION_STEPS,
  QUIZ_QUESTIONS,
} from '../../data/educationData';

interface TasksSectionProps {
  taskScores: {
    task1: number | null;
    task2: number | null;
    task3: number | null;
    task4: number | null;
  };
  onSetTaskScore: (taskKey: 'task1' | 'task2' | 'task3' | 'task4', score: number | null) => void;
  onGoToPractice: () => void;
}

const SHUFFLED_DEF_ORDER = ['pano', 'vr', 'tour', 'ar'];

export function TasksSection({
  taskScores,
  onSetTaskScore,
  onGoToPractice,
}: TasksSectionProps) {
  // Task 1: Matching state
  const [activeTermId, setActiveTermId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [task1Checked, setTask1Checked] = useState(false);

  // Task 2: Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [task2Checked, setTask2Checked] = useState(false);

  // Task 3: Ordering state
  const [orderIndices, setOrderIndices] = useState<number[]>(ORDER_INITIAL_INDICES);
  const [task3Checked, setTask3Checked] = useState(false);

  // Task 4: VR or AR Classification state
  const [classAnswers, setClassAnswers] = useState<Record<string, 'VR' | 'AR'>>({});

  // Task 1 handlers
  const handleSelectDefinition = (defId: string) => {
    if (!activeTermId || task1Checked) return;
    setMatchedMap((prev) => {
      const next = { ...prev };
      // Clear any previous term mapped to the same definition
      for (const key of Object.keys(next)) {
        if (next[key] === defId) delete next[key];
      }
      next[activeTermId] = defId;
      return next;
    });
    setActiveTermId(null);
  };

  const checkTask1 = () => {
    let score = 0;
    for (const pair of MATCHING_PAIRS) {
      if (matchedMap[pair.id] === pair.id) score++;
    }
    setTask1Checked(true);
    onSetTaskScore('task1', score);
  };

  const resetTask1 = () => {
    setActiveTermId(null);
    setMatchedMap({});
    setTask1Checked(false);
    onSetTaskScore('task1', null);
  };

  // Task 2 handlers
  const checkTask2 = () => {
    let score = 0;
    for (const q of QUIZ_QUESTIONS) {
      if (quizAnswers[q.id] === q.correctIndex) score++;
    }
    setTask2Checked(true);
    onSetTaskScore('task2', score);
  };

  const resetTask2 = () => {
    setQuizAnswers({});
    setTask2Checked(false);
    onSetTaskScore('task2', null);
  };

  // Task 3 handlers
  const moveOrderItem = (pos: number, delta: -1 | 1) => {
    if (task3Checked) return;
    const targetPos = pos + delta;
    if (targetPos < 0 || targetPos >= orderIndices.length) return;
    setOrderIndices((prev) => {
      const next = [...prev];
      const temp = next[pos];
      next[pos] = next[targetPos];
      next[targetPos] = temp;
      return next;
    });
  };

  const checkTask3 = () => {
    let score = 0;
    orderIndices.forEach((stepIdx, pos) => {
      if (stepIdx === pos) score++;
    });
    setTask3Checked(true);
    onSetTaskScore('task3', score);
  };

  const resetTask3 = () => {
    setOrderIndices(ORDER_INITIAL_INDICES);
    setTask3Checked(false);
    onSetTaskScore('task3', null);
  };

  // Task 4 handlers (instant scoring on each click)
  const handleClassify = (itemId: string, choice: 'VR' | 'AR') => {
    const next = { ...classAnswers, [itemId]: choice };
    setClassAnswers(next);
    const score = CLASSIFICATION_ITEMS.reduce(
      (sum, item) => sum + (next[item.id] === item.answer ? 1 : 0),
      0
    );
    if (Object.keys(next).length === CLASSIFICATION_ITEMS.length) {
      onSetTaskScore('task4', score);
    }
  };

  const resetTask4 = () => {
    setClassAnswers({});
    onSetTaskScore('task4', null);
  };

  const totalEarned =
    (taskScores.task1 ?? 0) +
    (taskScores.task2 ?? 0) +
    (taskScores.task3 ?? 0) +
    (taskScores.task4 ?? 0);
  const maxTotal = MAX_TASK1_SCORE + MAX_TASK2_SCORE + MAX_TASK3_SCORE + MAX_TASK4_SCORE;
  const completedTasksCount = (['task1', 'task2', 'task3', 'task4'] as const).filter(
    (k) => taskScores[k] !== null
  ).length;

  return (
    <div className="flex flex-col gap-7">
      {/* Live Score Summary Bar */}
      <div className="glass-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-[13px] font-semibold tracking-wide text-cyan-300 uppercase">
            Тапсырмалар нәтижесі
          </p>
          <p className="mt-1 font-display text-[22px] font-bold text-white">
            <span className="font-mono-tabular">{totalEarned}</span> / {maxTotal} ұпай
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-300">
          <span>Орындалды: {completedTasksCount}/4 тапсырма</span>
          <div className="h-2 w-32 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${totalEarned / maxTotal})` }}
            />
          </div>
        </div>
      </div>

      {/* TASK 1: MATCHING */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold tracking-wide text-cyan-300 uppercase">
              Тапсырма 1 · Сәйкестендіру
            </p>
            <h2 className="mt-1 font-display text-[19px] font-semibold text-white">
              Ұғымдарды анықтамаларымен сәйкестендіріңіз
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Алдымен сол жақтан терминді, содан кейін оң жақтан сәйкес анықтаманы таңдаңыз.
            </p>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-slate-300">
            {taskScores.task1 !== null
              ? `${taskScores.task1}/${MAX_TASK1_SCORE} ұпай`
              : `${MAX_TASK1_SCORE} ұпай`}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2.5">
            {MATCHING_PAIRS.map((pair, idx) => {
              const isSelected = activeTermId === pair.id;
              const matchedDefId = matchedMap[pair.id];
              const isCorrect = task1Checked && matchedDefId === pair.id;
              const isWrong = task1Checked && matchedDefId !== pair.id;
              const matchedIndex = matchedDefId
                ? SHUFFLED_DEF_ORDER.indexOf(matchedDefId) + 1
                : null;

              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={task1Checked}
                  onClick={() => setActiveTermId(isSelected ? null : pair.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14px] font-medium transition-colors ${
                    isCorrect
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                      : isWrong
                        ? 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                        : isSelected
                          ? 'border-cyan-400/70 bg-violet-500/20 text-white ring-2 ring-cyan-400/35'
                          : matchedDefId
                            ? 'border-violet-400/35 bg-white/[0.07] text-white'
                            : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.08]'
                  }`}
                >
                  <span>
                    <span className="font-mono-tabular text-slate-400 mr-2">0{idx + 1}.</span>
                    {pair.term}
                  </span>
                  {matchedIndex !== null && (
                    <span className="font-mono-tabular text-[12px] text-cyan-300 shrink-0">
                      → {matchedIndex}-анықтама
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5">
            {SHUFFLED_DEF_ORDER.map((defId, idx) => {
              const pair = MATCHING_PAIRS.find((p) => p.id === defId)!;
              const assignedTermId = Object.keys(matchedMap).find((k) => matchedMap[k] === defId);
              const assignedTerm = MATCHING_PAIRS.find((p) => p.id === assignedTermId);
              const isCorrect = task1Checked && assignedTermId === defId;
              const isWrong = task1Checked && assignedTermId && assignedTermId !== defId;

              return (
                <button
                  key={defId}
                  type="button"
                  disabled={!activeTermId || task1Checked}
                  onClick={() => handleSelectDefinition(defId)}
                  className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors ${
                    isCorrect
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                      : isWrong
                        ? 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                        : activeTermId && !task1Checked
                          ? 'border-cyan-400/40 bg-cyan-500/10 text-slate-100 hover:bg-cyan-500/18 cursor-pointer'
                          : 'border-white/10 bg-white/[0.03] text-slate-300'
                  }`}
                >
                  <span className="text-[13.5px] leading-[1.45]">
                    <span className="font-mono-tabular text-slate-400 mr-1.5">{idx + 1}.</span>
                    {pair.definition}
                  </span>
                  {assignedTerm && (
                    <span className="mt-1.5 text-[11.5px] font-medium text-cyan-300">
                      Бекітілді: {assignedTerm.term}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!task1Checked ? (
            <button
              type="button"
              disabled={Object.keys(matchedMap).length < MATCHING_PAIRS.length}
              onClick={checkTask1}
              className="btn-spatial-primary rounded-xl px-5 py-2.5 text-[13.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Тексеру
            </button>
          ) : (
            <button
              type="button"
              onClick={resetTask1}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Қайта орындау</span>
            </button>
          )}
          {task1Checked && (
            <p className="text-[13.5px] font-medium text-slate-200">
              Нәтиже: {taskScores.task1}/{MAX_TASK1_SCORE} дұрыс сәйкестік.
            </p>
          )}
        </div>
      </div>

      {/* TASK 2: MULTIPLE CHOICE QUIZ (5 questions) */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold tracking-wide text-violet-300 uppercase">
              Тапсырма 2 · Тест
            </p>
            <h2 className="mt-1 font-display text-[19px] font-semibold text-white">
              Дұрыс жауапты таңдаңыз (5 сұрақ)
            </h2>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-slate-300">
            {taskScores.task2 !== null
              ? `${taskScores.task2}/${MAX_TASK2_SCORE} ұпай`
              : `${MAX_TASK2_SCORE} ұпай`}
          </span>
        </div>

        <div className="mt-5 space-y-5">
          {QUIZ_QUESTIONS.map((q, qIdx) => {
            const chosen = quizAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5"
              >
                <p className="font-display text-[15px] font-semibold text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.08]';
                    if (task2Checked) {
                      if (isCorrect) {
                        cls = 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100';
                      } else if (isSelected) {
                        cls = 'border-rose-400/50 bg-rose-500/15 text-rose-100';
                      } else {
                        cls = 'border-white/[0.06] bg-white/[0.02] text-slate-400';
                      }
                    } else if (isSelected) {
                      cls = 'border-cyan-400/60 bg-violet-500/20 text-white font-semibold';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={task2Checked}
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] transition-colors ${cls}`}
                      >
                        <span>{opt}</span>
                        {task2Checked && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                        {task2Checked && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {task2Checked && (
                  <p className="mt-2.5 text-[12.5px] text-slate-300">
                    Түсіндірме: {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!task2Checked ? (
            <button
              type="button"
              disabled={Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length}
              onClick={checkTask2}
              className="btn-spatial-primary rounded-xl px-5 py-2.5 text-[13.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Тестті тексеру
            </button>
          ) : (
            <button
              type="button"
              onClick={resetTask2}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Қайта орындау</span>
            </button>
          )}
        </div>
      </div>

      {/* TASK 3: ORDERING PANORAMA STEPS */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold tracking-wide text-emerald-300 uppercase">
              Тапсырма 3 · Ретін анықта
            </p>
            <h2 className="mt-1 font-display text-[19px] font-semibold text-white">
              3D панорама жасау кезеңдерін дұрыс ретке орналастырыңыз
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Жоғары / төмен батырмалары арқылы қадамдарды 1-ден 5-ке дейін дұрыс тізіңіз.
            </p>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-slate-300">
            {taskScores.task3 !== null
              ? `${taskScores.task3}/${MAX_TASK3_SCORE} ұпай`
              : `${MAX_TASK3_SCORE} ұпай`}
          </span>
        </div>

        <ol className="mt-5 space-y-2.5">
          {orderIndices.map((stepIdx, pos) => {
            const isCorrectPos = task3Checked && stepIdx === pos;
            const isWrongPos = task3Checked && stepIdx !== pos;
            return (
              <li
                key={stepIdx}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  isCorrectPos
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                    : isWrongPos
                      ? 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/20 text-[12.5px] font-semibold text-cyan-200">
                    {pos + 1}
                  </span>
                  <span className="text-[14px] leading-[1.45]">
                    {PANORAMA_CREATION_STEPS[stepIdx]}
                  </span>
                </div>

                {!task3Checked ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={pos === 0}
                      onClick={() => moveOrderItem(pos, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.06] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.12] hover:text-cyan-300 disabled:opacity-30"
                      aria-label="Жоғары жылжыту"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={pos === orderIndices.length - 1}
                      onClick={() => moveOrderItem(pos, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.06] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.12] hover:text-cyan-300 disabled:opacity-30"
                      aria-label="Төмен жылжыту"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : isCorrectPos ? (
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
                ) : (
                  <span className="font-mono-tabular text-[12px] font-medium text-rose-300 shrink-0">
                    дұрысы: {stepIdx + 1}
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!task3Checked ? (
            <button
              type="button"
              onClick={checkTask3}
              className="btn-spatial-primary rounded-xl px-5 py-2.5 text-[13.5px] font-semibold"
            >
              Ретін тексеру
            </button>
          ) : (
            <button
              type="button"
              onClick={resetTask3}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Қайта орындау</span>
            </button>
          )}
        </div>
      </div>

      {/* TASK 4: VR OR AR CLASSIFICATION */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold tracking-wide text-fuchsia-300 uppercase">
              Тапсырма 4 · Жіктеу
            </p>
            <h2 className="mt-1 font-display text-[19px] font-semibold text-white">
              VR немесе AR?
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Әр жағдай қай технологияға жататынын таңдаңыз — жауап бірден тексеріледі.
            </p>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-slate-300">
            {taskScores.task4 !== null
              ? `${taskScores.task4}/${MAX_TASK4_SCORE} ұпай`
              : `${MAX_TASK4_SCORE} ұпай`}
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {CLASSIFICATION_ITEMS.map((item) => {
            const chosen = classAnswers[item.id];
            const isCorrect = chosen === item.answer;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <p className="text-[14px] font-medium text-white">{item.scenario}</p>
                  {chosen && (
                    <p
                      className={`mt-1 text-[12.5px] font-medium ${
                        isCorrect ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {isCorrect ? 'Дұрыс! ' : `Қате — бұл ${item.answer}. `}
                      {item.explanation}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {(['VR', 'AR'] as const).map((label) => {
                    const isPicked = chosen === label;
                    const isRightBtn = chosen && label === item.answer;
                    let cls =
                      'border-white/12 bg-white/[0.06] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.1]';
                    if (isPicked && isCorrect) {
                      cls = 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 font-semibold';
                    } else if (isPicked && !isCorrect) {
                      cls = 'border-rose-400/60 bg-rose-500/20 text-rose-100 font-semibold';
                    } else if (isRightBtn) {
                      cls = 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200';
                    }
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleClassify(item.id, label)}
                        className={`min-w-[64px] rounded-xl border px-3.5 py-2 text-[13px] font-medium transition-colors ${cls}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {Object.keys(classAnswers).length > 0 ? (
            <button
              type="button"
              onClick={resetTask4}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Қайта орындау</span>
            </button>
          ) : (
            <span />
          )}

          {completedTasksCount === 4 && (
            <button
              type="button"
              onClick={onGoToPractice}
              className="btn-spatial-primary rounded-xl px-5 py-2.5 text-[13.5px] font-semibold"
            >
              Практикалық жұмысқа өту
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
