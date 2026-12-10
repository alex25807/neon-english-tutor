import { useEffect, useRef, useState } from "react";
import ChatPanel from "./components/ChatPanel";
import CorruptSaveScreen from "./components/CorruptSaveScreen";
import SaveQuotaBanner from "./components/SaveQuotaBanner";
import TabRemoteBanner from "./components/TabRemoteBanner";
import Hud from "./components/Hud";
import FeedbackModal from "./components/FeedbackModal";
import Onboarding from "./components/Onboarding";
import WhoPlays from "./components/WhoPlays";
import PhotoCreditsPage from "./components/PhotoCreditsPage";
import ProgressTab from "./components/ProgressTab";
import ExtraMap from "./components/ExtraMap";
import QuestMap from "./components/QuestMap";
import QuestPlayer from "./components/QuestPlayer";
import SettingsModal from "./components/SettingsModal";
import { Confetti, Modal, NeonButton, ToastHost } from "./components/ui";
import EfirBoard from "./components/EfirBoard";
import { skinForGrade } from "./curriculum";
import { ACHIEVEMENTS, ZONES } from "./game/content";
import { applyQuestFinish, buyExtraHeart, canClaimDailyChest, checkAchievements, claimDailyChest, DAILY_CHEST_COINS, dueWords, EXTRA_HEART_COST, isProjectOpen, planetWriteQuest, projectUnlockHint, xpToReachLevel } from "./game/engine";
import { decideHashChange, parseHash, restorePlayHash, writeHash, type HubView } from "./game/hash";
import { appBuildId, describePlayScreen, type FeedbackTech } from "./game/feedback";
import { hasEnglishVoice, noEnglishVoiceHelp, setSpeechSkipHandler, stopSpeaking, unlockTtsFromGesture } from "./game/speech";
import {
  activeStudent,
  addStudent,
  deleteStudent,
  isFamilySave,
  mergeFamilies,
  namedStudents,
  putStudent,
  renameStudent,
  resetStudent,
  switchStudent,
  wrapLegacyState,
  type FamilySave,
} from "./game/family";
import { commitImportedSave, defaultState, exportFamily, foreignSaveAction, hydrateFromStorageEvent, loadState, parseImportedSave, saveFamily, saveProgressSummary, todayStr, writeAdoptedSave, type LoadResult } from "./game/storage";
import { useCloudSync } from "./game/useCloudSync";
import type { ChatMsg, FinishPayload, GameState, Grade, QuestDef, Settings, Toast, Zone } from "./game/types";

function SpaceBg() {
  return (<div className="fixed inset-0 z-0 bg-space overflow-hidden pointer-events-none"><div className="stars" /><div className="stars2" /><div className="grid-floor" /></div>);
}

function formatSaveLine(s: { name: string; quests: number; stars: number }) {
  return `${s.name} — квестов ${s.quests}, звёзд ${s.stars}`;
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [boot] = useState<LoadResult>(() => loadState());
  const [corruptRaw, setCorruptRaw] = useState<string | null>(() => (boot.ok ? null : boot.raw));
  const [family, setFamily] = useState<FamilySave>(() => (boot.ok ? boot.family : wrapLegacyState(defaultState())));
  const state = activeStudent(family);
  const [tab, setTab] = useState<HubView>("map");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [active, setActive] = useState<{ zone: Zone; quest: QuestDef | null; bonusHearts: number } | null>(null);
  const [levelUpFx, setLevelUpFx] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [exitConfirm, setExitConfirm] = useState(false);
  const [leaveQuestConfirm, setLeaveQuestConfirm] = useState(false);
  const [saveBlocked, setSaveBlocked] = useState(false);
  const [importConfirm, setImportConfirm] = useState(false);
  const [pendingImport, setPendingImport] = useState<FamilySave | GameState | null>(null);
  const [remoteNotice, setRemoteNotice] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(() => namedStudents(boot.ok ? boot.family : wrapLegacyState(defaultState())).length > 1);
  const [addingNew, setAddingNew] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackTech, setFeedbackTech] = useState<FeedbackTech>({
    build: "dev",
    screen: "карта",
    lesson: "—",
    grade: "4",
    userAgent: "",
    screenSize: "",
    hasEnVoice: false,
    cloudOn: false,
  });
  const toastId = useRef(0);
  const activeRef = useRef(active);
  const inProgressRef = useRef(false);
  const lastWrittenRev = useRef(boot.ok ? boot.family.saveRev : 0);
  const skipNextSave = useRef(false);
  const forceNextSave = useRef(false);
  const forceCloudRef = useRef(false);
  const pendingRemoteRef = useRef<FamilySave | null>(null);
  const familyRef = useRef(family);
  activeRef.current = active;
  familyRef.current = family;

  const setState = (updater: GameState | ((s: GameState) => GameState)) => {
    setFamily((f) => {
      const prev = activeStudent(f);
      const next = typeof updater === "function" ? updater(prev) : updater;
      return putStudent(f, f.activeId, next);
    });
  };

  const takePendingRemote = (incoming: FamilySave) => {
    try {
      writeAdoptedSave(incoming);
      lastWrittenRev.current = incoming.saveRev;
      pendingRemoteRef.current = null;
      setRemoteNotice(false);
      skipNextSave.current = true;
      setFamily(incoming);
      setSaveBlocked(false);
    } catch {
      setSaveBlocked(true);
    }
  };

  const { cloud, notifySaved, forcePushNow } = useCloudSync({
    getLocal: () => familyRef.current,
    inQuest: () => Boolean(activeRef.current),
    applyAdopt: (incoming) => {
      if (foreignSaveAction(Boolean(activeRef.current)) === "defer") {
        pendingRemoteRef.current = incoming;
        setRemoteNotice(true);
        return;
      }
      takePendingRemote(incoming);
    },
    corrupt: corruptRaw !== null,
  });
  const pushToast = (t: Omit<Toast, "id">) => { const id = ++toastId.current; setToasts((ts) => [...ts.slice(-2), { ...t, id }]); window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4000); };

  const adoptForeign = (incoming: FamilySave) => {
    if (incoming.saveRev <= lastWrittenRev.current) return;
    lastWrittenRev.current = incoming.saveRev;
    if (foreignSaveAction(Boolean(activeRef.current)) === "defer") {
      pendingRemoteRef.current = incoming;
      setRemoteNotice(true);
      return;
    }
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    skipNextSave.current = true;
    setFamily(incoming);
  };

  useEffect(() => {
    if (corruptRaw !== null) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    const result = saveFamily(family, { force: forceNextSave.current, localRev: lastWrittenRev.current });
    forceNextSave.current = false;
    if (result.ok) {
      lastWrittenRev.current = result.family.saveRev;
      setSaveBlocked(false);
      if (forceCloudRef.current) {
        forceCloudRef.current = false;
        forcePushNow(result.family);
      } else {
        notifySaved(result.family);
      }
      if (result.trimmed) {
        skipNextSave.current = true;
        setFamily(result.family);
      }
      return;
    }
    if (result.reason === "stale") {
      const disk = loadState();
      if (disk.ok) adoptForeign(disk.family);
      return;
    }
    if (result.reason === "quota") setSaveBlocked(true);
  }, [family, corruptRaw, notifySaved, forcePushNow]);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (corruptRaw !== null) return;
      const incoming = hydrateFromStorageEvent(e.key, e.newValue);
      if (!incoming) return;
      adoptForeign(incoming);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [corruptRaw]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  useEffect(() => { stopSpeaking(); }, [tab]);
  useEffect(() => { if (settingsOpen) stopSpeaking(); }, [settingsOpen]);
  useEffect(() => {
    document.documentElement.classList.toggle("skin-efir", state.skin === "efir");
    return () => document.documentElement.classList.remove("skin-efir");
  }, [state.skin]);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    const unlock = () => unlockTtsFromGesture();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  useEffect(() => {
    const initial = parseHash(window.location.hash);
    if (initial === "play" || !window.location.hash) writeHash("map", "replace");
    else setTab(initial);
    const onNav = () => {
      const decision = decideHashChange(window.location.hash, Boolean(activeRef.current), inProgressRef.current);
      if (decision.type === "noop") return;
      if (decision.type === "confirm-leave") {
        restorePlayHash(window.location, window.history);
        setLeaveQuestConfirm(true);
        return;
      }
      if (decision.type === "bounce-play") {
        writeHash("map", "replace");
        return;
      }
      if (decision.type === "end-play") {
        inProgressRef.current = false;
        activeRef.current = null;
        setActive(null);
        setLeaveQuestConfirm(false);
        setTab(decision.view);
        const remote = pendingRemoteRef.current;
        pendingRemoteRef.current = null;
        setRemoteNotice(false);
        if (remote) takePendingRemote(remote);
        return;
      }
      setTab(decision.view);
    };
    window.addEventListener("hashchange", onNav);
    window.addEventListener("popstate", onNav);
    return () => {
      window.removeEventListener("hashchange", onNav);
      window.removeEventListener("popstate", onNav);
    };
  }, []);

  useEffect(() => {
    setSpeechSkipHandler(() => {
      const msg = noEnglishVoiceHelp();
      pushToast({ title: msg.title, desc: msg.desc, tone: "cyan" });
    });
    return () => setSpeechSkipHandler(null);
  }, []);

  const handleOnboarding = (profile: { name: string; avatar: number }, startLevel: number, grade: Grade) => {
    const base = addingNew ? defaultState() : state;
    const drafted: GameState = {
      ...base,
      profile,
      startLevel,
      grade,
      skin: skinForGrade(grade),
      xp: Math.max(base.xp, xpToReachLevel(startLevel)),
      streak: { count: 1, lastDay: todayStr() },
    };
    const unlocked = checkAchievements(drafted);
    const next = unlocked.length ? { ...drafted, achievements: [...drafted.achievements, ...unlocked] } : drafted;
    if (addingNew) {
      setFamily((f) => addStudent(f, next));
      setAddingNew(false);
    } else {
      setState(next);
    }
    setPickerOpen(false);
    pushToast({ title: "Добро пожаловать!", desc: profile.name + ", твой путь героя начинается!", tone: "cyan" });
  };

  const finishQuest = (p: FinishPayload) => {
    const baseFamily = pendingRemoteRef.current ?? family;
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    const { state: next, effects } = applyQuestFinish(activeStudent(baseFamily), p);
    setFamily(putStudent(baseFamily, baseFamily.activeId, next));
    if (effects.leveledUpTo) {
      setLevelUpFx(true);
      window.setTimeout(() => setLevelUpFx(false), 3500);
      pushToast({ title: "Уровень " + effects.leveledUpTo + "!", desc: "Ты стал сильнее!", tone: "gold" });
    }
    for (const id of effects.newAchievements) {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) pushToast({ title: a.name, desc: a.desc, tone: "gold" });
    }
  };

  const doReset = () => {
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    forceNextSave.current = true;
    forceCloudRef.current = true;
    setFamily((f) => resetStudent(f, f.activeId));
    setResetConfirm(false);
    setExitConfirm(false);
    writeHash("map", "replace");
    setTab("map");
    setActive(null);
  };
  const doDelete = () => {
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    forceNextSave.current = true;
    forceCloudRef.current = true;
    setFamily((f) => deleteStudent(f, f.activeId));
    setDeleteConfirm(false);
    setSettingsOpen(false);
    setPickerOpen(true);
    setAddingNew(false);
    writeHash("map", "replace");
    setTab("map");
    setActive(null);
  };
  const openPicker = () => {
    setSettingsOpen(false);
    setAddingNew(false);
    setPickerOpen(true);
  };
  const openFeedback = () => {
    const place = describePlayScreen({
      picker: pickerOpen && namedStudents(family).length > 0 && !addingNew,
      onboarding: !state.profile || addingNew,
      inQuest: Boolean(active),
      tab,
      questId: active?.quest?.id,
      zoneId: active?.zone.id,
    });
    setFeedbackTech({
      build: appBuildId(),
      screen: place.screen,
      lesson: place.lesson,
      grade: String(state.grade),
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
      screenSize: typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : "",
      hasEnVoice: hasEnglishVoice(),
      cloudOn: cloud.choice === "yandex",
    });
    setSettingsOpen(false);
    setFeedbackOpen(true);
  };
  const feedbackModal = <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} tech={feedbackTech} />;
  const named = namedStudents(family);
  const dueCount = dueWords(state).length;

  const goTab = (t: HubView) => { stopSpeaking(); setTab(t); writeHash(t); };
  const startQuest = (zone: Zone, quest: QuestDef | null) => {
    if (quest && !isProjectOpen(state, zone, quest)) {
      const write = planetWriteQuest(zone);
      pushToast({ title: "Сначала письмо дома", desc: projectUnlockHint(state, zone), tone: "cyan" });
      if (write && write.id !== quest.id) {
        startQuest(zone, write);
      }
      return;
    }
    stopSpeaking();
    const bonusHearts = (state.boosts.extraHearts ?? 0) > 0 ? 1 : 0;
    if (bonusHearts) setState((s) => ({ ...s, boosts: { extraHearts: Math.max(0, (s.boosts.extraHearts ?? 0) - 1) } }));
    const next = { zone, quest, bonusHearts };
    inProgressRef.current = false;
    activeRef.current = next;
    setLeaveQuestConfirm(false);
    setActive(next);
    writeHash("play");
  };
  const stayInQuest = () => setLeaveQuestConfirm(false);
  const leaveQuest = () => {
    stopSpeaking();
    inProgressRef.current = false;
    activeRef.current = null;
    setLeaveQuestConfirm(false);
    setActive(null);
    writeHash(tab, "replace");
    const remote = pendingRemoteRef.current;
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    if (remote) takePendingRemote(remote);
  };
  const setQuestInProgress = (inProgress: boolean) => {
    inProgressRef.current = inProgress;
  };
  const downloadProgress = () => {
    downloadText(`neon-english-${state.profile?.name ?? "family"}.json`, exportFamily(family));
  };
  const startOverFromCorrupt = () => {
    setCorruptRaw(null);
    pendingRemoteRef.current = null;
    setRemoteNotice(false);
    forceNextSave.current = true;
    forceCloudRef.current = true;
    setFamily(wrapLegacyState(defaultState()));
    setPickerOpen(false);
    setAddingNew(false);
    writeHash("map", "replace");
    setTab("map");
  };
  const importProgress = (raw: string) => {
    const next = parseImportedSave(raw);
    if (!next) {
      pushToast({ title: "Файл не подошёл", desc: "Нужен сохранённый JSON этой игры.", tone: "pink" });
      return false;
    }
    setPendingImport(next);
    setSettingsOpen(false);
    setImportConfirm(true);
    return true;
  };
  const cancelImport = () => {
    setImportConfirm(false);
    setPendingImport(null);
  };
  const confirmImport = () => {
    if (!pendingImport) {
      cancelImport();
      return;
    }
    forceNextSave.current = true;
    forceCloudRef.current = true;
    if (isFamilySave(pendingImport)) {
      setFamily((f) => mergeFamilies(f, pendingImport));
    } else {
      const next = commitImportedSave(state, pendingImport, true);
      if (next === state) {
        cancelImport();
        return;
      }
      setState(next);
    }
    setImportConfirm(false);
    setPendingImport(null);
    pushToast({ title: "Прогресс загружен", tone: "lime" });
  };
  const buyHeart = () => {
    const next = buyExtraHeart(state);
    if (!next) {
      pushToast({ title: "Мало вольтов", desc: `Нужно ${EXTRA_HEART_COST}`, tone: "pink" });
      return;
    }
    setState(next);
    pushToast({ title: "Сердце в запасе!", desc: "Сработает в следующем квесте", tone: "gold" });
  };
  const claimChest = () => {
    const next = claimDailyChest(state);
    if (!next) {
      pushToast({ title: "Сундук уже открыт", desc: "Завтра будет новый!", tone: "cyan" });
      return;
    }
    setState(next);
    pushToast({ title: "Ежедневный сундук!", desc: `+${DAILY_CHEST_COINS} вольтов за серию`, tone: "gold" });
  };
  const chestReady = canClaimDailyChest(state);
  const speakSuccess = (stars: 2 | 3) => {
    const drafted: GameState = { ...state, speakDone: state.speakDone + 1, xp: state.xp + (stars === 3 ? 4 : 2), coins: state.coins + (stars === 3 ? 1 : 0) };
    const unlocked = checkAchievements(drafted);
    setState(unlocked.length ? { ...drafted, achievements: [...drafted.achievements, ...unlocked] } : drafted);
    if (stars === 3) pushToast({ title: "Произношение огонь!", desc: "+4 XP", tone: "lime" });
    for (const id of unlocked) {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) pushToast({ title: a.name, desc: a.desc, tone: "gold" });
    }
  };

  if (corruptRaw !== null) {
    return (
      <>
        <SpaceBg />
        <CorruptSaveScreen
          onDownload={() => downloadText("neon-english-broken.json", corruptRaw)}
          onStartOver={startOverFromCorrupt}
        />
      </>
    );
  }

  const quotaBanner = saveBlocked
    ? <SaveQuotaBanner onDownload={() => downloadText(`neon-english-${state.profile?.name ?? "family"}.json`, exportFamily(family))} />
    : null;

  if (pickerOpen && named.length > 0 && !addingNew) {
    return (
      <>
        <SpaceBg />
        {quotaBanner}
        <WhoPlays
          family={family}
          onPick={(id) => {
            setFamily((f) => switchStudent(f, id));
            setPickerOpen(false);
          }}
          onNew={() => {
            setAddingNew(true);
            setPickerOpen(false);
          }}
        />
        {feedbackModal}
      </>
    );
  }

  if (!state.profile || addingNew) {
    return (
      <>
        <SpaceBg />
        {quotaBanner}
        <Onboarding
          onComplete={handleOnboarding}
          state={addingNew ? defaultState() : state}
          onPatch={(p: Partial<Settings>) => setState((s: GameState) => ({ ...s, settings: { ...s.settings, ...p } }))}
          cloud={cloud}
          onBack={addingNew && named.length > 0 ? () => { setAddingNew(false); setPickerOpen(true); } : undefined}
          onFeedback={openFeedback}
        />
        {feedbackModal}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-space relative">
      <SpaceBg />
      {levelUpFx && <Confetti count={60} />}
      {quotaBanner}
      {remoteNotice && active && <TabRemoteBanner />}
      <ToastHost toasts={toasts} />
      {!active ? (
        <>
          <Hud state={state} tab={tab} onTab={goTab} onSettings={() => setSettingsOpen(true)} onExit={() => setExitConfirm(true)} dueCount={dueCount} onSwitchStudent={openPicker} onFeedback={openFeedback} />
          <main className="relative z-10">
            {tab === "map" && (state.skin === "efir"
              ? <EfirBoard state={state} chestReady={chestReady} onClaimChest={claimChest} onStart={(zone: Zone, quest: QuestDef) => startQuest(zone, quest)} />
              : <QuestMap state={state} chestReady={chestReady} onClaimChest={claimChest} onStart={(zone: Zone, quest: QuestDef) => startQuest(zone, quest)} onLocked={(zone: Zone) => startQuest(zone, zone.quests.find((q) => q.role === "project") ?? zone.quests[0])} onReview={() => startQuest(ZONES[0], null)} onExtra={() => goTab("extra")} />)}
            {tab === "extra" && <ExtraMap state={state} onBack={() => goTab("map")} onStart={(zone: Zone, quest: QuestDef) => startQuest(zone, quest)} />}
            {tab === "chat" && <ChatPanel state={state} onAppend={(msgs: ChatMsg[]) => setState((s: GameState) => ({ ...s, chat: [...s.chat, ...msgs].slice(-120) }))} onToast={pushToast} onSpeakSuccess={speakSuccess} />}
            {tab === "progress" && <ProgressTab state={state} chestReady={chestReady} onClaimChest={claimChest} onBuyHeart={buyHeart} />}
            {tab === "credits" && <PhotoCreditsPage />}
          </main>
          <footer className="relative z-10 px-4 pb-6 max-w-5xl mx-auto w-full flex items-center gap-4">
            <button type="button" onClick={() => goTab("credits")} className={`text-xs font-bold underline decoration-white/20 transition-colors ${tab === "credits" ? "text-neon" : "text-white/55 hover:text-neon"}`}>Авторы фото</button>
            <button type="button" onClick={openFeedback} className="text-xs font-bold text-white/40 hover:text-neon underline decoration-white/20 transition-colors">Отзыв</button>
          </footer>
        </>
      ) : (
        <QuestPlayer zone={active.zone} quest={active.quest} state={state} bonusHearts={active.bonusHearts} onFinish={finishQuest} onExit={leaveQuest} onExitRequest={() => setLeaveQuestConfirm(true)} onProgress={setQuestInProgress} onToast={pushToast} />
      )}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} state={state} onPatch={(p: Partial<Settings>) => setState((s: GameState) => ({ ...s, settings: { ...s.settings, ...p } }))} onGrade={(grade: Grade) => setState((s: GameState) => ({ ...s, grade, skin: skinForGrade(grade) }))} onReset={() => { setSettingsOpen(false); setResetConfirm(true); }} onExport={downloadProgress} onImport={importProgress} onCredits={() => { setSettingsOpen(false); goTab("credits"); }} cloud={cloud} onSwitchStudent={openPicker} onRename={(name) => setFamily((f) => renameStudent(f, f.activeId, name))} onDeleteStudent={() => { setSettingsOpen(false); setDeleteConfirm(true); }} onFeedback={openFeedback} />
      {feedbackModal}
      <Modal open={resetConfirm} onClose={() => { setResetConfirm(false); setSettingsOpen(true); }}>
        <h3 className="font-display text-lg text-hot uppercase">Сбросить прогресс?</h3>
        <p className="text-white/70 font-bold text-sm mt-2">Сбросится только {state.profile?.name ?? "этот ученик"}. Другие профили останутся. Это действие нельзя отменить!</p>
        <div className="flex gap-3 mt-6"><NeonButton tone="dark" className="flex-1" onClick={() => { setResetConfirm(false); setSettingsOpen(true); }}>Оставить</NeonButton><NeonButton tone="pink" className="flex-1" onClick={doReset}>Сбросить</NeonButton></div>
      </Modal>
      <Modal open={deleteConfirm} onClose={() => { setDeleteConfirm(false); setSettingsOpen(true); }}>
        <h3 className="font-display text-lg text-hot uppercase">Удалить ученика?</h3>
        <p className="text-white/70 font-bold text-sm mt-2">{state.profile?.name ?? "Этот профиль"} и весь его прогресс пропадут. Другие ученики останутся.</p>
        <div className="flex gap-3 mt-6"><NeonButton tone="dark" className="flex-1" onClick={() => { setDeleteConfirm(false); setSettingsOpen(true); }}>Оставить</NeonButton><NeonButton tone="pink" className="flex-1" onClick={doDelete}>Удалить</NeonButton></div>
      </Modal>
      <Modal open={importConfirm} onClose={cancelImport}>
        <h3 className="font-display text-lg text-hot uppercase">{pendingImport && isFamilySave(pendingImport) ? "Добавить учеников из файла?" : "Заменить прогресс?"}</h3>
        {pendingImport && (
          <div className="mt-3 space-y-2 text-sm font-bold text-white/80">
            <p>Сейчас: {named.length > 0 ? named.map((s) => s.state.profile?.name).join(", ") : formatSaveLine(saveProgressSummary(state))}</p>
            <p>В файле: {isFamilySave(pendingImport) ? (namedStudents(pendingImport).map((s) => s.state.profile?.name).join(", ") || formatSaveLine(saveProgressSummary(activeStudent(pendingImport)))) : formatSaveLine(saveProgressSummary(pendingImport))}</p>
          </div>
        )}
        <p className="text-white/70 font-bold text-sm mt-3">{pendingImport && isFamilySave(pendingImport) ? "Профили из файла добавятся к тем, что уже есть. Одноимённый ученик возьмёт более новый прогресс." : "Прогресс текущего ученика заменится. Другие профили в этом браузере останутся."}</p>
        <div className="flex flex-col gap-3 mt-6">
          <NeonButton tone="pink" className="w-full" onClick={confirmImport}>{pendingImport && isFamilySave(pendingImport) ? "Добавить" : "Заменить"}</NeonButton>
          <NeonButton tone="dark" className="w-full" onClick={cancelImport}>Оставить</NeonButton>
        </div>
      </Modal>
      <Modal open={leaveQuestConfirm} onClose={stayInQuest}>
        <h3 className="font-display text-lg text-white uppercase">Покинуть квест?</h3>
        <p className="text-white/70 font-bold text-sm mt-2">Прогресс этого забега не сохранится. Точно уходим?</p>
        <div className="flex gap-3 mt-6"><NeonButton tone="dark" className="flex-1" onClick={stayInQuest}>Остаться</NeonButton><NeonButton tone="pink" className="flex-1" onClick={leaveQuest}>Выйти</NeonButton></div>
      </Modal>
      <Modal open={exitConfirm} onClose={() => setExitConfirm(false)}>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-neon to-pinky flex items-center justify-center shadow-[0_0_30px_rgba(0,229,255,0.5)]"><span className="font-display text-2xl text-white">👋</span></div>
          <h3 className="font-display text-xl text-neon neon-cyan uppercase mt-4">До встречи, герой!</h3>
          <p className="text-white/70 font-bold text-sm mt-3">{state.profile?.name}, весь прогресс сохранён в этом браузере.</p>
          <p className="text-white/50 font-bold text-xs mt-3">Вкладку можно закрыть — или скачать копию прогресса в настройках.</p>
          <div className="mt-6"><NeonButton tone="cyan" className="w-full" onClick={() => setExitConfirm(false)}>Продолжить игру</NeonButton></div>
        </div>
      </Modal>
    </div>
  );
}
