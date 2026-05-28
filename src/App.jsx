import { useEffect, useMemo, useState } from "react";

const PROGRESS_KEY = "minha-rotina-semanal";
const ROUTINE_KEY = "minha-rotina-config";
const THEME_KEY = "minha-rotina-tema";
const NOTES_KEY = "minha-rotina-lembretes-hoje";

const defaultRoutine = {
  title: "Minha Rotina Semanal",
  subtitle: "Um dia de cada vez.",
  days: [
    {
      id: "segunda",
      name: "Segunda",
      tasks: [
        "08:00 - Acordar, escovar os dentes e beber água",
        "08:15 - Café da manhã",
        "08:40 - Creatina / multivitamínico",
        "09:00 - Trabalho Ambush",
        "12:00 - Almoço caseiro",
        "13:00 - Voltar ao trabalho",
        "17:30 - Pausa / descanso",
        "18:00 - Treino leve ou caminhada",
        "19:00 - Banho e jantar",
        "20:00 - Estudo de programação por 1h",
        "21:00 - Revisão ou exercício prático por 30min",
        "21:30 - Lazer sem culpa",
        "23:30 - Preparar para dormir"
      ]
    },
    {
      id: "terca",
      name: "Terça",
      tasks: [
        "08:00 - Acordar, escovar os dentes e beber água",
        "08:15 - Café da manhã",
        "08:40 - Creatina / multivitamínico",
        "09:00 - Trabalho Ambush",
        "12:00 - Almoço caseiro",
        "13:00 - Voltar ao trabalho",
        "17:30 - Pausa / descanso",
        "18:00 - Treino leve ou caminhada",
        "19:00 - Banho e jantar",
        "20:00 - Estudo de programação por 1h",
        "21:00 - Revisão ou exercício prático por 30min",
        "21:30 - Lazer sem culpa",
        "23:30 - Preparar para dormir"
      ]
    },
    {
      id: "quarta",
      name: "Quarta",
      tasks: [
        "08:00 - Acordar, escovar os dentes e beber água",
        "08:15 - Café da manhã",
        "08:40 - Creatina / multivitamínico",
        "09:00 - Trabalho Ambush",
        "12:00 - Almoço caseiro",
        "13:00 - Voltar ao trabalho",
        "17:30 - Pausa / descanso",
        "18:00 - Treino leve ou caminhada",
        "19:00 - Banho e jantar",
        "20:00 - Estudo de programação por 1h",
        "21:00 - Revisão ou exercício prático por 30min",
        "21:30 - Lazer sem culpa",
        "23:30 - Preparar para dormir"
      ]
    },
    {
      id: "quinta",
      name: "Quinta",
      tasks: [
        "08:00 - Acordar, escovar os dentes e beber água",
        "08:15 - Café da manhã",
        "08:40 - Creatina / multivitamínico",
        "09:00 - Trabalho Ambush",
        "12:00 - Almoço caseiro",
        "13:00 - Voltar ao trabalho",
        "17:30 - Pausa / descanso",
        "18:00 - Treino leve ou caminhada",
        "19:00 - Banho e jantar",
        "20:00 - Estudo de programação por 1h",
        "21:00 - Revisão ou exercício prático por 30min",
        "21:30 - Lazer sem culpa",
        "23:30 - Preparar para dormir"
      ]
    },
    {
      id: "sexta",
      name: "Sexta",
      tasks: [
        "08:00 - Acordar, escovar os dentes e beber água",
        "08:15 - Café da manhã",
        "08:40 - Creatina / multivitamínico",
        "09:00 - Trabalho Ambush",
        "12:00 - Almoço caseiro",
        "13:00 - Voltar ao trabalho",
        "17:30 - Pausa / descanso",
        "18:00 - Treino leve ou caminhada",
        "19:00 - Banho e jantar",
        "20:00 - Estudo de programação por 1h",
        "21:00 - Revisão ou exercício prático por 30min",
        "21:30 - Lazer sem culpa",
        "23:30 - Preparar para dormir"
      ]
    },
    {
      id: "sabado",
      name: "Sábado",
      tasks: [
        "Acordar sem pressa",
        "Café da manhã",
        "Organizar quarto / ambiente",
        "Treino leve ou caminhada",
        "Estudar programação por 1h",
        "Revisar algo da semana",
        "Tempo livre / sair / lazer",
        "Dormir sem virar a madrugada"
      ]
    },
    {
      id: "domingo",
      name: "Domingo",
      tasks: [
        "Acordar sem pressa",
        "Café da manhã",
        "Caminhada leve ou alongamento",
        "Revisar progresso da semana",
        "Planejar próxima semana",
        "Estudo leve de 30min a 1h",
        "Lazer / família / descanso",
        "Dormir mais cedo"
      ]
    }
  ]
};

const todayByDate = [
  "domingo",
  "segunda",
  "terca",
  "quarta",
  "quinta",
  "sexta",
  "sabado"
];

function loadFromStorage(key, fallbackValue) {
  const savedValue = localStorage.getItem(key);

  if (!savedValue) {
    return fallbackValue;
  }

  try {
    return JSON.parse(savedValue);
  } catch {
    return fallbackValue;
  }
}

function createEmptyProgress(days) {
  return days.reduce((progress, day) => {
    progress[day.id] = day.tasks.map(() => false);
    return progress;
  }, {});
}

function normalizeProgress(days, progress) {
  const emptyProgress = createEmptyProgress(days);

  days.forEach((day) => {
    emptyProgress[day.id] = day.tasks.map((_, index) => Boolean(progress?.[day.id]?.[index]));
  });

  return emptyProgress;
}

function calculatePercent(done, total) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

function App() {
  const [routine, setRoutine] = useState(() => loadFromStorage(ROUTINE_KEY, defaultRoutine));
  const [progress, setProgress] = useState(() =>
    normalizeProgress(defaultRoutine.days, loadFromStorage(PROGRESS_KEY, {}))
  );
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "light");
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState("focus");
  const [todayNote, setTodayNote] = useState(() => localStorage.getItem(NOTES_KEY) || "");
  const [isWindowPinned, setIsWindowPinned] = useState(false);

  const todayId = todayByDate[new Date().getDay()];

  useEffect(() => {
    setProgress((currentProgress) => normalizeProgress(routine.days, currentProgress));
  }, [routine.days]);

  useEffect(() => {
    localStorage.setItem(ROUTINE_KEY, JSON.stringify(routine));
  }, [routine]);

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, todayNote);
  }, [todayNote]);

  useEffect(() => {
    window.routineWindow?.onStateChange((state) => {
      setIsWindowPinned(Boolean(state.isPinned));
    });
  }, []);

  useEffect(() => {
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    if (!isPomodoroRunning) {
      return undefined;
    }

    const pomodoroInterval = setInterval(() => {
      setPomodoroSeconds((seconds) => {
        if (seconds > 1) {
          return seconds - 1;
        }

        const nextMode = pomodoroMode === "focus" ? "break" : "focus";
        setPomodoroMode(nextMode);
        return nextMode === "focus" ? 25 * 60 : 5 * 60;
      });
    }, 1000);

    return () => clearInterval(pomodoroInterval);
  }, [isPomodoroRunning, pomodoroMode]);

  const weeklyStats = useMemo(() => {
    const totals = routine.days.reduce(
      (stats, day) => {
        const completed = progress[day.id]?.filter(Boolean).length || 0;
        return {
          done: stats.done + completed,
          total: stats.total + day.tasks.length
        };
      },
      { done: 0, total: 0 }
    );

    return {
      ...totals,
      percent: calculatePercent(totals.done, totals.total)
    };
  }, [progress, routine.days]);

  function toggleTask(dayId, taskIndex) {
    setProgress((currentProgress) => ({
      ...currentProgress,
      [dayId]: currentProgress[dayId].map((isDone, index) =>
        index === taskIndex ? !isDone : isDone
      )
    }));
  }

  function resetDay(dayId) {
    const day = routine.days.find((item) => item.id === dayId);

    setProgress((currentProgress) => ({
      ...currentProgress,
      [dayId]: day.tasks.map(() => false)
    }));
  }

  function resetWeek() {
    setProgress(createEmptyProgress(routine.days));
  }

  function resetPomodoro() {
    setIsPomodoroRunning(false);
    setPomodoroMode("focus");
    setPomodoroSeconds(25 * 60);
  }

  function formatPomodoroTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");

    return `${minutes}:${seconds}`;
  }

  function updateTask(dayId, taskIndex, value) {
    setRoutine((currentRoutine) => ({
      ...currentRoutine,
      days: currentRoutine.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              tasks: day.tasks.map((task, index) => (index === taskIndex ? value : task))
            }
          : day
      )
    }));
  }

  function addTask(dayId) {
    setRoutine((currentRoutine) => ({
      ...currentRoutine,
      days: currentRoutine.days.map((day) =>
        day.id === dayId ? { ...day, tasks: [...day.tasks, "Nova tarefa"] } : day
      )
    }));
  }

  function removeTask(dayId, taskIndex) {
    setRoutine((currentRoutine) => ({
      ...currentRoutine,
      days: currentRoutine.days.map((day) =>
        day.id === dayId
          ? { ...day, tasks: day.tasks.filter((_, index) => index !== taskIndex) }
          : day
      )
    }));

    setProgress((currentProgress) => ({
      ...currentProgress,
      [dayId]: currentProgress[dayId].filter((_, index) => index !== taskIndex)
    }));
  }

  return (
    <main className={`app ${theme === "dark" ? "app--dark" : ""}`}>
      <section className="window-strip">
        <div className="drag-handle" title="Arrastar janela">
          <span>✋</span>
          <strong>Arrastar painel</strong>
        </div>

        <div className="window-controls" aria-label="Controles da janela">
          <button type="button" title="Centralizar" onClick={() => window.routineWindow?.center()}>
            ⊙
          </button>
          <button
            type="button"
            title={isWindowPinned ? "Desfixar" : "Fixar acima"}
            onClick={async () => {
              const state = await window.routineWindow?.togglePin();
              setIsWindowPinned(Boolean(state?.isPinned));
            }}
          >
            {isWindowPinned ? "◆" : "◇"}
          </button>
          <button type="button" title="Minimizar" onClick={() => window.routineWindow?.minimize()}>
            −
          </button>
          <button type="button" title="Fechar" onClick={() => window.routineWindow?.close()}>
            ×
          </button>
        </div>
      </section>

      <section className="top-bar">
        <div>
          <span className="eyebrow">Rotina semanal</span>
          <h1>{routine.title}</h1>
          <p>{routine.subtitle}</p>
        </div>

        <div className="toolbar" aria-label="Menu">
          <button
            type="button"
            className="icon-button"
            aria-label="Alternar tema escuro"
            title="Tema escuro"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Abrir configurações"
            title="Configurações"
            onClick={() => setIsConfigOpen(true)}
          >
            ⚙
          </button>

          <section className="pomodoro" aria-label="Relógio e pomodoro">
            <div className="pomodoro__clock">
              {currentTime.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
              })}
            </div>
            <div className="pomodoro__timer">
              <span>{pomodoroMode === "focus" ? "Foco" : "Pausa"}</span>
              <strong>{formatPomodoroTime(pomodoroSeconds)}</strong>
            </div>
            <div className="pomodoro__actions">
              <button type="button" onClick={() => setIsPomodoroRunning(!isPomodoroRunning)}>
                {isPomodoroRunning ? "Pausar" : "Iniciar"}
              </button>
              <button type="button" onClick={resetPomodoro}>
                Reset
              </button>
            </div>
          </section>
        </div>

        <section className="sticky-note" aria-label="Lembretes de hoje">
          <div className="sticky-note__top">
            <span>Hoje</span>
            <strong>Notas</strong>
          </div>
          <textarea
            value={todayNote}
            placeholder="Anote aqui lembretes rápidos..."
            onChange={(event) => setTodayNote(event.target.value)}
          />
        </section>

        <div className="weekly-progress" aria-label="Progresso geral da semana">
          <div className="weekly-progress__top">
            <span>Semana</span>
            <strong>{weeklyStats.percent}%</strong>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${weeklyStats.percent}%` }} />
          </div>
          <small>
            {weeklyStats.done} de {weeklyStats.total} tarefas
          </small>
        </div>

        <div className="actions" aria-label="Ações de reset">
          <button type="button" className="button button--soft" onClick={() => resetDay(todayId)}>
            Resetar hoje
          </button>
          <button type="button" className="button button--danger" onClick={resetWeek}>
            Resetar semana
          </button>
        </div>
      </section>

      <section className="days-grid" aria-label="Dias da semana">
        {routine.days.map((day) => {
          const completedTasks = progress[day.id]?.filter(Boolean).length || 0;
          const dayPercent = calculatePercent(completedTasks, day.tasks.length);
          const isToday = day.id === todayId;

          return (
            <article className={`day-card ${isToday ? "day-card--today" : ""}`} key={day.id}>
              <div className="day-card__header">
                <div>
                  <h2>{day.name}</h2>
                  {isToday && <span className="today-badge">Hoje</span>}
                </div>
                <strong>{dayPercent}%</strong>
              </div>

              <div className="progress-bar progress-bar--small">
                <span style={{ width: `${dayPercent}%` }} />
              </div>

              <ul className="task-list">
                {day.tasks.map((task, taskIndex) => {
                  const inputId = `${day.id}-${taskIndex}`;
                  const checked = Boolean(progress[day.id]?.[taskIndex]);

                  return (
                    <li className={checked ? "task task--done" : "task"} key={inputId}>
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTask(day.id, taskIndex)}
                      />
                      <label htmlFor={inputId}>{task}</label>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </section>

      {isConfigOpen && (
        <aside className="config-panel" aria-label="Configurações">
          <div className="config-panel__header">
            <div>
              <span className="eyebrow">Editar rotina</span>
              <h2>Configurações</h2>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Fechar configurações"
              onClick={() => setIsConfigOpen(false)}
            >
              ×
            </button>
          </div>

          <label className="field">
            Título
            <input
              value={routine.title}
              onChange={(event) =>
                setRoutine((currentRoutine) => ({
                  ...currentRoutine,
                  title: event.target.value
                }))
              }
            />
          </label>

          <label className="field">
            Subtítulo
            <input
              value={routine.subtitle}
              onChange={(event) =>
                setRoutine((currentRoutine) => ({
                  ...currentRoutine,
                  subtitle: event.target.value
                }))
              }
            />
          </label>

          <div className="config-days">
            {routine.days.map((day) => (
              <section className="config-day" key={day.id}>
                <div className="config-day__top">
                  <h3>{day.name}</h3>
                  <button type="button" className="mini-button" onClick={() => addTask(day.id)}>
                    Adicionar
                  </button>
                </div>

                {day.tasks.map((task, taskIndex) => (
                  <div className="task-editor" key={`${day.id}-editor-${taskIndex}`}>
                    <input
                      value={task}
                      onChange={(event) => updateTask(day.id, taskIndex, event.target.value)}
                    />
                    <button
                      type="button"
                      aria-label="Remover tarefa"
                      onClick={() => removeTask(day.id, taskIndex)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </aside>
      )}
    </main>
  );
}

export default App;
