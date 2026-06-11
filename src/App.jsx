import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  Flex,
  Grid,
  HStack,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  NumberInput,
  NumberInputField,
  Progress,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
  useDisclosure
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";

const APP_DATA_KEY = "rou-tine-focus-data-v2-spec";
const PROGRESS_KEY = "rou-tine-focus-progress-v2-spec";
const MODE_KEY = "rou-tine-active-mode-v2";

const weekdays = [
  { id: "segunda", name: "Segunda" },
  { id: "terca", name: "Terça" },
  { id: "quarta", name: "Quarta" },
  { id: "quinta", name: "Quinta" },
  { id: "sexta", name: "Sexta" }
];

const modes = {
  rotina: {
    label: "Rotina",
    icon: "✓",
    color: "#3B82F6",
    glow: "rgba(59, 130, 246, 0.32)",
    title: "Modo Rotina",
    subtitle: "Agenda, hábitos e tarefas do dia em uma visão limpa."
  },
  estudo: {
    label: "Estudo",
    icon: "◷",
    color: "#22C55E",
    glow: "rgba(34, 197, 94, 0.30)",
    title: "Modo Estudo",
    subtitle: "Matérias, horas estudadas e Pomodoro customizável."
  },
  treino: {
    label: "Treino",
    icon: "▲",
    color: "#EF4444",
    glow: "rgba(239, 68, 68, 0.32)",
    title: "Modo Treino",
    subtitle: "Exercícios, carga, séries e descanso entre séries."
  }
};

const routineTasks = [
  ["07:00", "LEVANTAR"],
  ["07:05", "ARRUMAR A CAMA"],
  ["07:10", "ESCOVAR OS DENTES"],
  ["07:15", "TOMAR ÁGUA"],
  ["07:20", "CREATINA"],
  ["07:25", "CAFÉ DA MANHÃ"],
  ["07:45", "ORGANIZAR O DIA"],
  ["08:00", "ESTUDO / AMBUSH / PROGRAMAÇÃO"],
  ["10:00", "DESCANSO - 15 MINUTOS"],
  ["10:15", "ESTUDO / PROJETOS / EXERCÍCIOS"],
  ["12:00", "ALMOÇO"],
  ["13:00", "DESCANSO / TEMPO LIVRE"],
  ["14:00", "BLOCO DE ESTUDO PRÁTICO"],
  ["16:00", "PAUSA"],
  ["16:15", "ATIVIDADES PESSOAIS"],
  ["17:30", "TREINO"],
  ["18:30", "BANHO"],
  ["19:00", "JANTAR"],
  ["19:30", "TEMPO LIVRE"],
  ["21:00", "ESTUDO LEVE / REVISÃO"],
  ["22:00", "DESACELERAR"],
  ["23:00", "HIGIENE NOTURNA"],
  ["23:30", "DEITAR"],
  ["00:00", "DORMIR"]
];

const studyCategories = [
  {
    id: "programacao",
    name: "PROGRAMAÇÃO",
    title: "Meta semanal: 12h",
    items: [
      "LÓGICA DE PROGRAMAÇÃO",
      "ALGORITMOS",
      "JAVASCRIPT",
      "HTML",
      "CSS",
      "REACT",
      "GIT E GITHUB",
      "EXERCÍCIOS",
      "PROJETOS",
      "AMBUSH JOURNEY",
      "REVISÃO"
    ]
  },
  {
    id: "ingles",
    name: "INGLÊS",
    title: "Meta semanal: 5h",
    items: ["DUOLINGO", "SHADOWING", "LISTENING", "READING", "VOCABULÁRIO"]
  },
  {
    id: "youtube",
    name: "YOUTUBE",
    title: "Meta semanal: 3h",
    items: ["GRAVAR ROTINA", "EDITAR VÍDEO", "PLANEJAMENTO DE CONTEÚDO", "PUBLICAÇÃO SEMANAL"]
  }
];

const workoutPlan = {
  segunda: ["Peito + Tríceps + Abdômen", ["2 min corda", "Flexão militar", "Flexão joelho", "Tríceps acima da cabeça"]],
  terca: ["Costas + Bíceps", ["2 min corda", "Remada unilateral", "Rosca bíceps", "Rosca martelo"]],
  quarta: ["Pernas + Ombros", ["2 min corda", "Agachamento com halteres", "Afundo", "Desenvolvimento ombro", "Elevação lateral"]],
  quinta: ["Cardio + Core", ["Pular corda ou caminhada"]],
  sexta: ["Corpo inteiro", ["Agachamento", "Flexão militar", "Remada", "Desenvolvimento", "Rosca", "Tríceps"]]
};

function toUpperTitle(value) {
  return String(value ?? "").toLocaleUpperCase("pt-BR");
}

function createDefaultData() {
  return {
    rotina: {
      weeklyGoal: 65,
      days: weekdays.map((day) => ({
        ...day,
        title: "Rotina produtiva",
        items: routineTasks.map(([start, title]) => ({ title, start, end: "" }))
      }))
    },
    estudo: {
      weeklyGoal: 20,
      days: studyCategories.map((category) => ({
        id: category.id,
        name: category.name,
        title: category.title,
        items: category.items.map((title) => ({ title, hours: category.id === "programacao" ? 1.25 : category.id === "ingles" ? 1 : 0.75 }))
      }))
    },
    treino: {
      weeklyGoal: 5,
      days: weekdays.map((day) => {
        const [title, exercises] = workoutPlan[day.id];

        return {
          ...day,
          title,
          items: [
            ...exercises.map((exercise) => ({
              title: exercise,
              sets: exercise.includes("Agachamento com halteres") ||
                exercise.includes("Extensão") ||
                exercise.includes("Panturrilha")
                ? 4
                : 3,
              reps: "8-12",
              weight: ""
            })),
            { title: "Abdominal remador", sets: 3, reps: "12-15", weight: "" },
            { title: "Prancha", sets: 3, reps: "30-40s", weight: "" },
            { title: "Canivete isométrico", sets: 3, reps: "20-30s", weight: "" }
          ]
        };
      })
    }
  };
}

function loadJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function createProgress(data) {
  return Object.fromEntries(
    Object.entries(data).map(([mode, modeData]) => [
      mode,
      Object.fromEntries(modeData.days.map((day) => [day.id, day.items.map(() => false)]))
    ])
  );
}

function normalizeProgress(data, progress) {
  const next = createProgress(data);

  Object.entries(next).forEach(([mode, days]) => {
    Object.keys(days).forEach((dayId) => {
      next[mode][dayId] = days[dayId].map((_, index) => Boolean(progress?.[mode]?.[dayId]?.[index]));
    });
  });

  return next;
}

function calculatePercent(done, total) {
  return total ? Math.round((done / total) * 100) : 0;
}

function formatClock(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function playTimerAlarm() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    return;
  }

  const audioContext = new AudioContext();
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.85, audioContext.currentTime + 0.03);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 4.2);
  masterGain.connect(audioContext.destination);

  [0, 0.38, 0.76, 1.18, 1.62, 2.06, 2.5, 2.94, 3.38].forEach((offset) => {
    const oscillator = audioContext.createOscillator();
    const secondOscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + offset;
    const end = start + 0.28;

    oscillator.type = "sine";
    secondOscillator.type = "square";
    oscillator.frequency.setValueAtTime(offset < 1.2 ? 988 : 1175, start);
    secondOscillator.frequency.setValueAtTime(offset < 1.2 ? 494 : 587, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(1, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain);
    secondOscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(start);
    secondOscillator.start(start);
    oscillator.stop(end);
    secondOscillator.stop(end);
  });

  window.setTimeout(() => {
    audioContext.close();
  }, 4600);
}

function getTodayId() {
  return weekdays[new Date().getDay() - 1]?.id || "segunda";
}

function formatTimeInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length === 4) {
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
  }

  if (digits.length === 3) {
    return `0${digits.slice(0, 1)}:${digits.slice(1)}`;
  }

  return value;
}

function normalizeTimeTyping(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length === 4) {
    return formatTimeInput(digits);
  }

  if (value.includes(":")) {
    return value.slice(0, 5);
  }

  return digits;
}

function GlassCard({ children, accent, ...props }) {
  const bg = useColorModeValue("rgba(255, 255, 255, 0.72)", "rgba(14, 20, 36, 0.68)");
  const borderColor = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const shadow = useColorModeValue(
    `0 18px 48px rgba(31, 41, 55, 0.12), 0 0 34px ${accent}`,
    `0 24px 70px rgba(0, 0, 0, 0.34), 0 0 42px ${accent}`
  );

  return (
    <Box
      border="1px solid"
      borderColor={borderColor}
      bg={bg}
      boxShadow={shadow}
      backdropFilter="blur(22px)"
      rounded="2xl"
      {...props}
    >
      {children}
    </Box>
  );
}

function App() {
  const defaults = useMemo(createDefaultData, []);
  const [data, setData] = useState(() => loadJson(APP_DATA_KEY, defaults));
  const [progress, setProgress] = useState(() => normalizeProgress(defaults, loadJson(PROGRESS_KEY, {})));
  const [activeMode, setActiveMode] = useState(() => localStorage.getItem(MODE_KEY) || "rotina");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [studySettings, setStudySettings] = useState({ focus: 25, break: 5 });
  const [pomodoroMode, setPomodoroMode] = useState("focus");
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [restPreset, setRestPreset] = useState(60);
  const [restSeconds, setRestSeconds] = useState(60);
  const [restRunning, setRestRunning] = useState(false);
  const [isWindowFullscreen, setIsWindowFullscreen] = useState(false);
  const config = useDisclosure();
  const { colorMode, toggleColorMode } = useColorMode();
  const mode = modes[activeMode];
  const modeData = data[activeMode];
  const todayId = getTodayId();
  const pageBg = useColorModeValue("#EEF4FF", "#070A13");
  const pageText = useColorModeValue("#111827", "white");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const subtle = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const subtleHover = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const tabIdleText = useColorModeValue("blackAlpha.800", "whiteAlpha.800");
  const pageGradient = useColorModeValue(
    `radial-gradient(circle at 18% 8%, ${mode.glow}, transparent 28%), radial-gradient(circle at 82% 16%, rgba(59,130,246,.16), transparent 24%), linear-gradient(135deg, #EEF4FF 0%, #F8FAFC 48%, #EAF2FF 100%)`,
    `radial-gradient(circle at 18% 8%, ${mode.glow}, transparent 28%), radial-gradient(circle at 82% 16%, rgba(99,102,241,.22), transparent 24%), linear-gradient(135deg, #070A13 0%, #0E1424 52%, #101827 100%)`
  );
  const dataShape = useMemo(
    () =>
      Object.entries(data)
        .map(([modeId, modeValue]) =>
          `${modeId}:${modeValue.days.map((day) => `${day.id}-${day.items.length}`).join(",")}`
        )
        .join("|"),
    [data]
  );

  useEffect(() => setProgress((current) => normalizeProgress(data, current)), [dataShape]);
  useEffect(() => {
    const saveTimer = setTimeout(() => {
      localStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
    }, 250);

    return () => clearTimeout(saveTimer);
  }, [data]);

  useEffect(() => {
    const saveTimer = setTimeout(() => {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    }, 250);

    return () => clearTimeout(saveTimer);
  }, [progress]);
  useEffect(() => localStorage.setItem(MODE_KEY, activeMode), [activeMode]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    window.routineWindow?.onStateChange((state) => {
      setIsWindowFullscreen(Boolean(state.isFullscreen));
    });
  }, []);

  useEffect(() => {
    if (!pomodoroRunning) return undefined;
    const timer = setInterval(() => {
      setPomodoroSeconds((seconds) => {
        if (seconds > 1) return seconds - 1;
        playTimerAlarm();
        const nextMode = pomodoroMode === "focus" ? "break" : "focus";
        setPomodoroMode(nextMode);
        return (nextMode === "focus" ? studySettings.focus : studySettings.break) * 60;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoroRunning, pomodoroMode, studySettings]);

  useEffect(() => {
    if (!restRunning) return undefined;
    const timer = setInterval(() => {
      setRestSeconds((seconds) => {
        if (seconds > 1) return seconds - 1;
        playTimerAlarm();
        setRestRunning(false);
        return restPreset;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [restRunning, restPreset]);

  const modeStats = useMemo(() => {
    const totals = modeData.days.reduce(
      (acc, day) => {
        const done = progress[activeMode]?.[day.id]?.filter(Boolean).length || 0;
        return { done: acc.done + done, total: acc.total + day.items.length };
      },
      { done: 0, total: 0 }
    );
    const completedDays = modeData.days.filter((day) => {
      const done = progress[activeMode]?.[day.id]?.filter(Boolean).length || 0;
      return done > 0 && done === day.items.length;
    }).length;
    const hours = activeMode === "estudo"
      ? modeData.days.reduce((sum, day) => sum + day.items.reduce((daySum, item, index) => (
          daySum + (progress.estudo?.[day.id]?.[index] ? Number(item.hours || 0) : 0)
        ), 0), 0)
      : 0;

    return { ...totals, completedDays, hours, percent: calculatePercent(totals.done, totals.total) };
  }, [activeMode, modeData, progress]);

  const dashboard = useMemo(() => {
    const studyHours = data.estudo.days.reduce((sum, day) => sum + day.items.reduce((itemSum, item, index) => (
      itemSum + (progress.estudo?.[day.id]?.[index] ? Number(item.hours || 0) : 0)
    ), 0), 0);
    const workouts = data.treino.days.filter((day) => {
      const done = progress.treino?.[day.id]?.filter(Boolean).length || 0;
      return done > 0 && done === day.items.length;
    }).length;
    const tasks = data.rotina.days.reduce((sum, day) => sum + (progress.rotina?.[day.id]?.filter(Boolean).length || 0), 0);
    const sequence = weekdays.filter((day) => ["rotina", "estudo", "treino"].some((modeId) => progress[modeId]?.[day.id]?.some(Boolean))).length;
    const done = ["rotina", "estudo", "treino"].reduce((sum, modeId) => (
      sum + data[modeId].days.reduce((daySum, day) => daySum + (progress[modeId]?.[day.id]?.filter(Boolean).length || 0), 0)
    ), 0);
    const total = ["rotina", "estudo", "treino"].reduce((sum, modeId) => (
      sum + data[modeId].days.reduce((daySum, day) => daySum + day.items.length, 0)
    ), 0);

    return { studyHours, workouts, tasks, sequence, percent: calculatePercent(done, total) };
  }, [data, progress]);

  function setModeData(updater) {
    setData((current) => ({ ...current, [activeMode]: updater(current[activeMode]) }));
  }

  function updateDay(dayId, patch) {
    setModeData((current) => ({
      ...current,
      days: current.days.map((day) => (day.id === dayId ? { ...day, ...patch, title: patch.title ? toUpperTitle(patch.title) : day.title } : day))
    }));
  }

  function updateItem(dayId, itemIndex, key, value) {
    setModeData((current) => ({
      ...current,
      days: current.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              items: day.items.map((item, index) => (index === itemIndex ? { ...item, [key]: key === "title" ? toUpperTitle(value) : value } : item))
            }
          : day
      )
    }));
  }

  function addItem(dayId) {
    const item = {
      rotina: { title: "NOVA TAREFA", start: "", end: "" },
      estudo: { title: "NOVO CONTEÚDO", hours: 1 },
      treino: { title: "NOVO EXERCÍCIO", sets: 3, reps: "8-12", weight: "" }
    }[activeMode];

    setModeData((current) => ({
      ...current,
      days: current.days.map((day) => (day.id === dayId ? { ...day, items: [...day.items, item] } : day))
    }));
  }

  function removeItem(dayId, itemIndex) {
    setModeData((current) => ({
      ...current,
      days: current.days.map((day) => (
        day.id === dayId ? { ...day, items: day.items.filter((_, index) => index !== itemIndex) } : day
      ))
    }));
    setProgress((current) => ({
      ...current,
      [activeMode]: {
        ...current[activeMode],
        [dayId]: current[activeMode][dayId].filter((_, index) => index !== itemIndex)
      }
    }));
  }

  function toggleItem(dayId, itemIndex) {
    setProgress((current) => ({
      ...current,
      [activeMode]: {
        ...current[activeMode],
        [dayId]: current[activeMode][dayId].map((done, index) => (index === itemIndex ? !done : done))
      }
    }));

    if (activeMode === "treino") {
      setRestSeconds(restPreset);
      setRestRunning(true);
    }
  }

  function startRest(seconds) {
    setRestPreset(seconds);
    setRestSeconds(seconds);
    setRestRunning(true);
  }

  function resetPomodoro() {
    setPomodoroRunning(false);
    setPomodoroMode("focus");
    setPomodoroSeconds(studySettings.focus * 60);
  }

  function resetMode() {
    setProgress((current) => ({ ...current, [activeMode]: createProgress(data)[activeMode] }));
  }

  return (
    <Box
      minH="100vh"
      h={{ base: "auto", xl: "100vh" }}
      overflow={{ base: "auto", xl: "hidden" }}
      bg={pageBg}
      color={pageText}
      px={{ base: 3, xl: 5 }}
      py={{ base: 3, xl: 4 }}
      position="relative"
      _before={{
        content: '""',
        position: "fixed",
        inset: 0,
        bg: pageGradient,
        pointerEvents: "none"
      }}
    >
      <Grid
        maxW="1880px"
        mx="auto"
        h={{ base: "auto", xl: "calc(100vh - 32px)" }}
        templateRows={{ base: "auto", xl: "30px 54px 190px minmax(0, 1fr)" }}
        gap={3}
        position="relative"
      >
        <Flex align="center" justify="space-between" sx={{ WebkitAppRegion: "drag" }}>
          <HStack color={muted} fontSize="sm" fontWeight="800">
            <Text color={mode.color}>ROU-TINE</Text>
          </HStack>
          <ButtonGroup size="xs" variant="ghost" sx={{ WebkitAppRegion: "no-drag" }}>
            <IconButton aria-label="Minimizar" icon={<span>−</span>} onClick={() => window.routineWindow?.minimize()} />
            <IconButton
              aria-label="Maximizar"
              icon={<span>{isWindowFullscreen ? "⛶" : "□"}</span>}
              onClick={async () => {
                const state = await window.routineWindow?.toggleFullscreen();
                setIsWindowFullscreen(Boolean(state?.isFullscreen));
              }}
            />
            <IconButton aria-label="Fechar" icon={<span>×</span>} onClick={() => window.routineWindow?.close()} />
          </ButtonGroup>
        </Flex>

        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={3}>
          {Object.entries(modes).map(([modeId, item]) => (
            <Button
              key={modeId}
              h="54px"
              rounded="2xl"
              justifyContent="center"
              bg={activeMode === modeId ? item.color : subtle}
              color={activeMode === modeId ? "white" : tabIdleText}
              border="1px solid"
              borderColor={activeMode === modeId ? "whiteAlpha.500" : subtleHover}
              boxShadow={activeMode === modeId ? `0 16px 45px ${item.glow}` : "none"}
              _hover={{ bg: activeMode === modeId ? item.color : subtleHover }}
              onClick={() => setActiveMode(modeId)}
            >
              <HStack>
                <Text>{item.icon}</Text>
                <Text>{item.label}</Text>
              </HStack>
            </Button>
          ))}
        </SimpleGrid>

        <Grid templateColumns={{ base: "1fr", xl: "1.25fr 1.2fr .8fr 1fr .72fr" }} gap={3}>
          <GlassCard accent={mode.glow} p={4}>
            <Text color={mode.color} fontSize="xs" fontWeight="900" letterSpacing=".12em">SISTEMA DE FOCO</Text>
            <Text as="h1" mt={1} fontSize={{ base: "2xl", xl: "4xl" }} lineHeight="1" fontWeight="950">
              {mode.title}
            </Text>
            <Text mt={2} color={muted} fontSize="sm">{mode.subtitle}</Text>
          </GlassCard>

          <GlassCard accent="rgba(255,255,255,.08)" p={4}>
            <Text color={muted} fontSize="xs" fontWeight="900" letterSpacing=".12em">DASHBOARD GERAL</Text>
            <SimpleGrid columns={4} spacing={2} mt={3}>
              <MiniStat value={`${dashboard.studyHours.toFixed(1)}h`} label="estudo" color={mode.color} />
              <MiniStat value={dashboard.workouts} label="treinos" color={mode.color} />
              <MiniStat value={dashboard.tasks} label="tarefas" color={mode.color} />
              <MiniStat value={dashboard.sequence} label="seq." color={mode.color} />
            </SimpleGrid>
            <Progress mt={3} value={dashboard.percent} size="sm" rounded="full" bg={subtleHover} sx={{ "& > div": { bg: mode.color } }} />
          </GlassCard>

          <GlassCard accent="rgba(255,255,255,.08)" p={4}>
            <Text color={muted} fontSize="xs" fontWeight="900">SEMANA</Text>
            <Stat mt={1}>
              <StatNumber color={mode.color} fontSize="4xl" lineHeight="1">{modeStats.percent}%</StatNumber>
              <StatLabel color={muted}>
                {activeMode === "estudo" ? `${modeStats.hours.toFixed(1)}h de ${modeData.weeklyGoal}h` : `${modeStats.done} de ${modeStats.total} itens`}
              </StatLabel>
            </Stat>
            <Progress mt={2} value={modeStats.percent} size="sm" rounded="full" bg={subtleHover} sx={{ "& > div": { bg: mode.color } }} />
          </GlassCard>

          <TimerPanel
            activeMode={activeMode}
            color={mode.color}
            currentTime={currentTime}
            pomodoroMode={pomodoroMode}
            pomodoroSeconds={pomodoroSeconds}
            pomodoroRunning={pomodoroRunning}
            setPomodoroRunning={setPomodoroRunning}
            setPomodoroMode={setPomodoroMode}
            setPomodoroSeconds={setPomodoroSeconds}
            resetPomodoro={resetPomodoro}
            studySettings={studySettings}
            setStudySettings={setStudySettings}
            restSeconds={restSeconds}
            restRunning={restRunning}
            setRestRunning={setRestRunning}
            restPreset={restPreset}
            startRest={startRest}
            completedDays={modeStats.completedDays}
          />

          <GlassCard accent="rgba(255,255,255,.08)" p={3}>
            <SimpleGrid columns={1} spacing={2}>
              <Button h="38px" rounded="xl" bg={subtle} _hover={{ bg: subtleHover }} onClick={toggleColorMode}>
                {colorMode === "dark" ? "Tema claro" : "Tema escuro"}
              </Button>
              <Button h="38px" rounded="xl" bg={subtle} _hover={{ bg: subtleHover }} onClick={config.onOpen}>
                Configurar
              </Button>
              <Button h="38px" rounded="xl" bg={mode.color} _hover={{ filter: "brightness(1.08)" }} onClick={resetMode}>
                Resetar modo
              </Button>
            </SimpleGrid>
          </GlassCard>
        </Grid>

        <SimpleGrid columns={{ base: 1, md: activeMode === "estudo" ? 3 : 2, xl: activeMode === "estudo" ? 3 : 5 }} spacing={3} minH={0}>
          {modeData.days.map((day) => {
            const done = progress[activeMode]?.[day.id]?.filter(Boolean).length || 0;
            const dayPercent = calculatePercent(done, day.items.length);

            return (
              <DayCard
                key={day.id}
                day={day}
                mode={activeMode}
                color={mode.color}
                isToday={day.id === todayId}
                percent={dayPercent}
                progress={progress[activeMode]?.[day.id] || []}
                updateItem={updateItem}
                toggleItem={toggleItem}
                removeItem={removeItem}
                addItem={addItem}
              />
            );
          })}
        </SimpleGrid>
      </Grid>

      <ConfigModal
        isOpen={config.isOpen}
        onClose={config.onClose}
        mode={mode}
        activeMode={activeMode}
        modeData={modeData}
        setModeData={setModeData}
        updateDay={updateDay}
        addItem={addItem}
      />
    </Box>
  );
}

function MiniStat({ value, label, color }) {
  const bg = useColorModeValue("blackAlpha.50", "whiteAlpha.100");
  const borderColor = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const muted = useColorModeValue("blackAlpha.600", "whiteAlpha.600");

  return (
    <Box bg={bg} border="1px solid" borderColor={borderColor} rounded="xl" px={2} py={2} minW={0}>
      <Text color={color} fontSize="lg" fontWeight="950" lineHeight="1">{value}</Text>
      <Text color={muted} fontSize="10px" fontWeight="900" textTransform="uppercase">{label}</Text>
    </Box>
  );
}

function TimerPanel(props) {
  const {
    activeMode,
    color,
    currentTime,
    pomodoroMode,
    pomodoroSeconds,
    pomodoroRunning,
    setPomodoroRunning,
    setPomodoroMode,
    setPomodoroSeconds,
    resetPomodoro,
    studySettings,
    setStudySettings,
    restSeconds,
    restRunning,
    setRestRunning,
    restPreset,
    startRest,
    completedDays
  } = props;
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const subtle = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const fieldBg = useColorModeValue("whiteAlpha.900", "whiteAlpha.100");
  const fieldBorder = useColorModeValue("blackAlpha.200", "whiteAlpha.200");

  function startStudyPreset(type, minutes) {
    setStudySettings((current) => ({ ...current, [type]: minutes }));
    setPomodoroMode(type);
    setPomodoroSeconds(minutes * 60);
    setPomodoroRunning(false);
  }

  return (
    <GlassCard accent="rgba(255,255,255,.08)" p={4} minH={0} overflow="hidden">
      <Text fontSize="2xl" fontWeight="950" lineHeight="1">
        {currentTime.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
      </Text>

      {activeMode === "estudo" && (
        <VStack align="stretch" spacing={2} mt={2}>
          <HStack justify="space-between">
            <Badge bg={color} color="white" rounded="full">{pomodoroMode === "focus" ? "Foco" : "Pausa"}</Badge>
            <Text color={color} fontSize="2xl" fontWeight="950">{formatClock(pomodoroSeconds)}</Text>
          </HStack>
          <SimpleGrid columns={4} spacing={1} alignItems="stretch">
            <Button h="28px" size="xs" rounded="lg" bg={pomodoroMode === "focus" && studySettings.focus === 25 ? color : subtle} onClick={() => startStudyPreset("focus", 25)}>
              25m
            </Button>
            <Button h="28px" size="xs" rounded="lg" bg={pomodoroMode === "focus" && studySettings.focus === 50 ? color : subtle} onClick={() => startStudyPreset("focus", 50)}>
              50m
            </Button>
            <Button h="28px" size="xs" rounded="lg" bg={pomodoroMode === "break" && studySettings.break === 5 ? color : subtle} onClick={() => startStudyPreset("break", 5)}>
              5m
            </Button>
            <Button h="28px" size="xs" rounded="lg" bg={pomodoroMode === "break" && studySettings.break === 10 ? color : subtle} onClick={() => startStudyPreset("break", 10)}>
              10m
            </Button>
          </SimpleGrid>
          <SimpleGrid columns={2} spacing={2}>
            <Button h="38px" size="sm" rounded="lg" onClick={() => setPomodoroRunning(!pomodoroRunning)}>
              {pomodoroRunning ? "Pausar" : "Iniciar"}
            </Button>
            <Button h="38px" size="sm" rounded="lg" onClick={resetPomodoro}>
              Reset
            </Button>
          </SimpleGrid>
        </VStack>
      )}

      {activeMode === "treino" && (
        <VStack align="stretch" spacing={2} mt={2}>
          <HStack justify="space-between">
            <Badge bg={color} color="white" rounded="full">Descanso</Badge>
            <Text color={color} fontSize="2xl" fontWeight="950">{formatClock(restSeconds)}</Text>
          </HStack>
          <SimpleGrid columns={4} spacing={1} alignItems="stretch">
            {[30, 60, 90, 120].map((seconds) => (
              <Button key={seconds} h="28px" size="xs" rounded="lg" bg={restPreset === seconds ? color : subtle} onClick={() => startRest(seconds)}>
                {seconds}s
              </Button>
            ))}
          </SimpleGrid>
          <SimpleGrid columns={2} spacing={2}>
            <Button h="38px" size="sm" rounded="lg" onClick={() => setRestRunning(!restRunning)}>
              {restRunning ? "Pausar" : "Iniciar"}
            </Button>
            <NumberInput size="sm" min={10} value={restPreset} onChange={(_, number) => startRest(Number.isNaN(number) ? 60 : number)}>
              <NumberInputField h="38px" bg={fieldBg} borderColor={fieldBorder} rounded="lg" />
            </NumberInput>
          </SimpleGrid>
        </VStack>
      )}

      {activeMode === "rotina" && (
        <Box mt={3}>
          <Text color={color} fontSize="3xl" fontWeight="950" lineHeight="1">{completedDays}</Text>
          <Text color={muted} fontSize="sm" fontWeight="800">dias completos</Text>
        </Box>
      )}
    </GlassCard>
  );
}

function DayCard({ day, mode, color, isToday, percent, progress, updateItem, toggleItem, removeItem, addItem }) {
  const muted = useColorModeValue("blackAlpha.600", "whiteAlpha.600");
  const progressBg = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const footerBg = useColorModeValue("whiteAlpha.800", "whiteAlpha.100");
  const footerHover = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const footerColor = useColorModeValue("#111827", "white");
  const studyHours = day.items.reduce((sum, item, index) => sum + (progress[index] ? Number(item.hours || 0) : 0), 0);
  const plannedHours = day.items.reduce((sum, item) => sum + Number(item.hours || 0), 0);

  return (
    <GlassCard
      accent="rgba(255,255,255,.06)"
      p={3}
      minH={0}
      display="grid"
      gridTemplateRows={mode === "estudo" ? "auto auto auto minmax(0, 1fr) 42px" : "auto auto minmax(0, 1fr) 42px"}
    >
      <Flex align="flex-start" justify="space-between" gap={3}>
        <Box minW={0}>
          <Text color={muted} fontSize="xs" fontWeight="900" noOfLines={1}>{day.title}</Text>
          <HStack mt={1} spacing={2}>
            <Text as="h2" fontSize="2xl" lineHeight="1" fontWeight="950">{day.name}</Text>
            {isToday && <Badge bg={color} color="white" rounded="full">Hoje</Badge>}
          </HStack>
        </Box>
        <Text color={color} fontSize="xl" fontWeight="950">{percent}%</Text>
      </Flex>

      <Progress value={percent} size="xs" rounded="full" bg={progressBg} mt={3} mb={3} sx={{ "& > div": { bg: color } }} />

      {mode === "estudo" && (
        <SimpleGrid columns={3} spacing={2} mb={3}>
          <MiniStat value={`${studyHours.toFixed(1)}h`} label="estudadas" color={color} />
          <MiniStat value={day.title.replace("Meta semanal: ", "")} label="meta semanal" color={color} />
          <MiniStat value={`${plannedHours.toFixed(1)}h`} label="planejadas" color={color} />
        </SimpleGrid>
      )}

      <VStack align="stretch" spacing={2} minH={0} overflowY="auto" pr={1} className="nice-scroll">
        {day.items.map((item, index) => (
          <TaskRow
            key={`${day.id}-${index}`}
            item={item}
            done={Boolean(progress[index])}
            mode={mode}
            color={color}
            dayId={day.id}
            itemIndex={index}
            updateItem={updateItem}
            toggleItem={toggleItem}
            removeItem={removeItem}
          />
        ))}
      </VStack>

      <Button alignSelf="end" h="34px" rounded="xl" bg={footerBg} border="1px dashed" borderColor={color} color={footerColor} _hover={{ bg: footerHover }} onClick={() => addItem(day.id)}>
        + {mode === "treino" ? "Exercício" : mode === "estudo" ? "Conteúdo" : "Tarefa"}
      </Button>
    </GlassCard>
  );
}

function TaskRow({ item, done, mode, color, dayId, itemIndex, updateItem, toggleItem, removeItem }) {
  const cardBg = useColorModeValue("whiteAlpha.900", "rgba(255, 255, 255, 0.075)");
  const doneBg = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const borderColor = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const muted = useColorModeValue("blackAlpha.600", "whiteAlpha.600");
  const fieldBg = useColorModeValue("white", "whiteAlpha.50");
  const fieldBorder = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const textColor = useColorModeValue("#111827", "white");
  const doneText = useColorModeValue("blackAlpha.500", "whiteAlpha.500");
  const removeBg = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const commonInputProps = {
    h: "30px",
    minH: "30px",
    bg: fieldBg,
    borderColor: fieldBorder,
    rounded: "md",
    fontSize: "xs",
    px: 2
  };

  function updateTimeField(key, value) {
    updateItem(dayId, itemIndex, key, normalizeTimeTyping(value));
  }

  function finishTimeField(key, value) {
    updateItem(dayId, itemIndex, key, formatTimeInput(value));
  }

  return (
    <Box
      border="1px solid"
      borderColor={done ? `${color}88` : borderColor}
      bg={done ? doneBg : cardBg}
      rounded="xl"
      p={2}
    >
      <Grid templateColumns="24px minmax(0, 1fr) 30px" gap={2} alignItems="start">
        <Checkbox
          mt="7px"
          isChecked={done}
          onChange={() => toggleItem(dayId, itemIndex)}
          sx={{ ".chakra-checkbox__control": { borderColor: muted, _checked: { bg: color, borderColor: color } } }}
        />
        <Box minW={0}>
          <Input
            value={item.title}
            onChange={(event) => updateItem(dayId, itemIndex, "title", event.target.value)}
            h="30px"
            minH="30px"
            bg={fieldBg}
            borderColor="transparent"
            px={2}
            color={done ? doneText : textColor}
            textDecoration={done ? "line-through" : "none"}
            fontSize="xs"
            fontWeight="700"
            _focus={{ boxShadow: `0 0 0 1px ${color}` }}
          />

          {mode === "rotina" && (
            <SimpleGrid columns={2} spacing={1} mt={1}>
              <Input
                {...commonInputProps}
                value={item.start}
                placeholder="Início"
                inputMode="numeric"
                onChange={(event) => updateTimeField("start", event.target.value)}
                onBlur={(event) => finishTimeField("start", event.target.value)}
              />
              <Input
                {...commonInputProps}
                value={item.end}
                placeholder="Fim"
                inputMode="numeric"
                onChange={(event) => updateTimeField("end", event.target.value)}
                onBlur={(event) => finishTimeField("end", event.target.value)}
              />
            </SimpleGrid>
          )}

          {mode === "estudo" && (
            <HStack mt={1}>
              <Text color={muted} fontSize="xs" fontWeight="900">Horas</Text>
              <Input {...commonInputProps} maxW="72px" type="number" step="0.5" value={item.hours} onChange={(event) => updateItem(dayId, itemIndex, "hours", event.target.value)} />
            </HStack>
          )}

          {mode === "treino" && (
            <SimpleGrid columns={3} spacing={1} mt={1}>
              <Input {...commonInputProps} value={item.sets} type="number" onChange={(event) => updateItem(dayId, itemIndex, "sets", event.target.value)} />
              <Input {...commonInputProps} value={item.reps} onChange={(event) => updateItem(dayId, itemIndex, "reps", event.target.value)} />
              <Input {...commonInputProps} value={item.weight} placeholder="kg" onChange={(event) => updateItem(dayId, itemIndex, "weight", event.target.value)} />
            </SimpleGrid>
          )}
        </Box>
        <IconButton aria-label="Remover" h="30px" minW="30px" size="sm" rounded="lg" bg={removeBg} _hover={{ bg: "red.500", color: "white" }} icon={<span>×</span>} onClick={() => removeItem(dayId, itemIndex)} />
      </Grid>
    </Box>
  );
}

function ConfigModal({ isOpen, onClose, mode, activeMode, modeData, setModeData, updateDay, addItem }) {
  const modalBg = useColorModeValue("rgba(255, 255, 255, .94)", "rgba(14, 20, 36, .94)");
  const borderColor = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const softBg = useColorModeValue("blackAlpha.50", "whiteAlpha.100");
  const textColor = useColorModeValue("#111827", "white");

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(8px)" />
      <ModalContent bg={modalBg} border="1px solid" borderColor={borderColor} color={textColor} rounded="2xl">
        <ModalHeader>
          <Text color={mode.color} fontSize="xs" fontWeight="900" letterSpacing=".12em">CONFIGURAÇÕES</Text>
          <Text>Editar {mode.label}</Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <VStack align="stretch" spacing={4}>
            <Box>
              <Text mb={1} color={muted} fontSize="sm" fontWeight="900">
                Meta semanal {activeMode === "estudo" ? "(horas)" : activeMode === "treino" ? "(treinos)" : "(tarefas)"}
              </Text>
              <Input
                type="number"
                value={modeData.weeklyGoal}
                onChange={(event) => setModeData((current) => ({ ...current, weeklyGoal: Number(event.target.value) }))}
              />
            </Box>

            {modeData.days.map((day) => (
              <Box key={day.id} bg={softBg} rounded="xl" p={3}>
                <Text color={muted} fontSize="xs" fontWeight="900" mb={1}>{day.name}</Text>
                <Input value={day.title} onChange={(event) => updateDay(day.id, { title: event.target.value })} />
                <Button mt={2} size="sm" bg={mode.color} onClick={() => addItem(day.id)}>Adicionar item</Button>
              </Box>
            ))}
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default App;
