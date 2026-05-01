import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";
import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ProgressPill } from "./src/components/ProgressPill";
import { SegmentedControl } from "./src/components/SegmentedControl";
import { alphabetItems, lessonQueue, practiceItems, vocabItems } from "./src/data/lessons";
import type { PracticeItem } from "./src/data/lessons";
import { colors, radii, shadow } from "./src/theme";

type Tab = "今日" | "练习" | "词库" | "进度";
type PracticeResult = "idle" | "correct" | "wrong";

const tabs: { label: Tab; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "今日", icon: "sparkles-outline" },
  { label: "练习", icon: "layers-outline" },
  { label: "词库", icon: "library-outline" },
  { label: "进度", icon: "analytics-outline" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("今日");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<PracticeResult>("idle");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [completed, setCompleted] = useState(1);
  const fade = useRef(new Animated.Value(1)).current;

  const currentItem = practiceItems[currentIndex];
  const progress = Math.round((completed / (practiceItems.length + 2)) * 100);

  const speak = (text: string) => {
    Speech.stop();
    Speech.speak(text, {
      language: "ru-RU",
      rate: 0.82,
      pitch: 1.02
    });
  };

  const transitionToNext = () => {
    Animated.sequence([
      Animated.timing(fade, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true
      })
    ]).start();
    setCurrentIndex((index) => (index + 1) % practiceItems.length);
    setSelectedAnswer(null);
    setTypedAnswer("");
    setResult("idle");
  };

  const checkAnswer = (answer: string) => {
    const normalized = answer.trim().toLowerCase();
    const expected = currentItem.answer.trim().toLowerCase();
    const nextResult = normalized === expected ? "correct" : "wrong";
    setSelectedAnswer(answer);
    setResult(nextResult);
    if (nextResult === "correct") {
      setCompleted((value) => Math.min(value + 1, practiceItems.length + 2));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.selectionAsync();
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.shell}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>RusLearner</Text>
              <Text style={styles.date}>今天继续学 12 分钟</Text>
            </View>
            <Pressable style={styles.soundButton} onPress={() => speak(currentItem.russian)}>
              <Ionicons name="volume-medium-outline" size={22} color={colors.lake} />
            </Pressable>
          </View>

          <View style={styles.content}>
            {activeTab === "今日" && (
              <TodayScreen
                fade={fade}
                item={currentItem}
                progress={progress}
                selectedAnswer={selectedAnswer}
                result={result}
                typedAnswer={typedAnswer}
                onTypedAnswer={setTypedAnswer}
                onCheck={checkAnswer}
                onSpeak={speak}
                onNext={transitionToNext}
              />
            )}
            {activeTab === "练习" && <PracticeScreen onStart={() => setActiveTab("今日")} />}
            {activeTab === "词库" && <LibraryScreen />}
            {activeTab === "进度" && <ProgressScreen progress={progress} />}
          </View>

          <View style={styles.tabBar}>
            {tabs.map((tab) => {
              const active = tab.label === activeTab;
              return (
                <Pressable
                  key={tab.label}
                  style={styles.tabItem}
                  onPress={() => {
                    setActiveTab(tab.label);
                    Haptics.selectionAsync();
                  }}
                >
                  <Ionicons
                    name={tab.icon}
                    size={22}
                    color={active ? colors.lake : "#9A938B"}
                  />
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TodayScreen({
  fade,
  item,
  progress,
  selectedAnswer,
  result,
  typedAnswer,
  onTypedAnswer,
  onCheck,
  onSpeak,
  onNext
}: {
  fade: Animated.Value;
  item: PracticeItem;
  progress: number;
  selectedAnswer: string | null;
  result: PracticeResult;
  typedAnswer: string;
  onTypedAnswer: (value: string) => void;
  onCheck: (answer: string) => void;
  onSpeak: (text: string) => void;
  onNext: () => void;
}) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <LinearGradient
        colors={["#FFFFFF", "#EDF7F9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <Text style={styles.heroTitle}>今日任务</Text>
          <Text style={styles.heroPercent}>{progress}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.pillRow}>
          <ProgressPill label="连续天数" value="7" tone="gold" />
          <ProgressPill label="掌握词数" value="48" tone="lake" />
          <ProgressPill label="待复习" value="12" tone="berry" />
        </View>
      </LinearGradient>

      <Animated.View style={[styles.practiceCard, { opacity: fade }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.practicePrompt}>{item.prompt}</Text>
          <Pressable style={styles.listenButton} onPress={() => onSpeak(item.russian)}>
            <Ionicons name="play" size={17} color={colors.surface} />
          </Pressable>
        </View>
        <Text style={styles.russian}>{item.russian}</Text>
        <Text style={styles.chinese}>{item.chinese}</Text>

        {item.kind === "spell" ? (
          <View style={styles.spellWrap}>
            <TextInput
              value={typedAnswer}
              onChangeText={onTypedAnswer}
              autoCapitalize="none"
              placeholder="输入缺失部分"
              placeholderTextColor="#AAA49B"
              style={styles.input}
            />
            <Pressable style={styles.primaryButton} onPress={() => onCheck(typedAnswer)}>
              <Text style={styles.primaryButtonText}>检查</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.choices}>
            {item.choices?.map((choice) => {
              const chosen = selectedAnswer === choice;
              const correct = result !== "idle" && choice === item.answer;
              return (
                <Pressable
                  key={choice}
                  style={[
                    styles.choice,
                    chosen && result === "wrong" && styles.choiceWrong,
                    correct && styles.choiceCorrect
                  ]}
                  onPress={() => onCheck(choice)}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      (chosen || correct) && result !== "idle" && styles.choiceTextActive
                    ]}
                  >
                    {choice}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {result !== "idle" && (
          <View style={styles.feedback}>
            <Text style={[styles.feedbackTitle, result === "correct" ? styles.good : styles.bad]}>
              {result === "correct" ? "答对了" : "再看一眼"}
            </Text>
            <Text style={styles.feedbackText}>{item.note}</Text>
            <Pressable style={styles.nextButton} onPress={onNext}>
              <Text style={styles.nextButtonText}>下一题</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.surface} />
            </Pressable>
          </View>
        )}
      </Animated.View>

      <SectionTitle title="字母热身" action="听 3 个" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.alphabetRow}>
        {alphabetItems.map((letter) => (
          <Pressable
            key={letter.letter}
            style={styles.letterCard}
            onPress={() => onSpeak(letter.example)}
          >
            <Text style={styles.letter}>{letter.letter}</Text>
            <Text style={styles.sound}>{letter.sound}</Text>
            <Text style={styles.letterHint}>{letter.hint}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionTitle title="接下来的课程" action="自动安排" />
      <View style={styles.queue}>
        {lessonQueue.map((lesson, index) => (
          <View key={lesson.title} style={styles.queueItem}>
            <View style={styles.queueIndex}>
              <Text style={styles.queueIndexText}>{index + 1}</Text>
            </View>
            <View style={styles.queueBody}>
              <Text style={styles.queueTitle}>{lesson.title}</Text>
              <Text style={styles.queueDetail}>{lesson.detail}</Text>
            </View>
            <Text style={styles.queueTime}>{lesson.minutes} 分</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function PracticeScreen({ onStart }: { onStart: () => void }) {
  const [mode, setMode] = useState("听力");
  const modes = ["听力", "拼写", "语法"];
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <SegmentedControl value={mode} options={modes} onChange={setMode} />
      <View style={styles.focusPanel}>
        <Text style={styles.focusTitle}>{mode}训练</Text>
        <Text style={styles.focusCopy}>
          {mode === "听力"
            ? "先听俄语，再选择中文意思。"
            : mode === "拼写"
              ? "从常用词开始补全西里尔拼写。"
              : "用短句理解格和动词变化。"}
        </Text>
        <Pressable style={styles.wideButton} onPress={onStart}>
          <Text style={styles.wideButtonText}>开始一组练习</Text>
        </Pressable>
      </View>
      {practiceItems.map((item) => (
        <View key={item.id} style={styles.miniLesson}>
          <Text style={styles.miniRussian}>{item.russian}</Text>
          <Text style={styles.miniChinese}>{item.chinese}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function LibraryScreen() {
  const topics = useMemo(() => ["全部", ...Array.from(new Set(vocabItems.map((item) => item.topic)))], []);
  const [topic, setTopic] = useState("全部");
  const filtered = topic === "全部" ? vocabItems : vocabItems.filter((item) => item.topic === topic);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <SegmentedControl value={topic} options={topics} onChange={setTopic} />
      <View style={styles.vocabList}>
        {filtered.map((item) => (
          <View key={item.russian} style={styles.vocabRow}>
            <View style={styles.vocabMain}>
              <Text style={styles.vocabRussian}>{item.russian}</Text>
              <Text style={styles.vocabChinese}>{item.chinese}</Text>
              <Text style={styles.vocabExample}>{item.example}</Text>
            </View>
            <View style={styles.masteryWrap}>
              <View style={styles.masteryTrack}>
                <View style={[styles.masteryFill, { height: `${Math.round(item.mastery * 100)}%` }]} />
              </View>
              <Text style={styles.masteryText}>{Math.round(item.mastery * 100)}%</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ProgressScreen({ progress }: { progress: number }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <View style={styles.progressPanel}>
        <Text style={styles.bigNumber}>{progress}%</Text>
        <Text style={styles.progressTitle}>今日完成度</Text>
        <Text style={styles.progressCopy}>你最需要回看的内容是前置格和 Ы 的发音。</Text>
      </View>
      <View style={styles.insightGrid}>
        <Insight icon="flame-outline" title="连续学习" value="7 天" />
        <Insight icon="checkmark-done-outline" title="已掌握" value="48 词" />
        <Insight icon="repeat-outline" title="复习节奏" value="12 项" />
        <Insight icon="mic-outline" title="发音热身" value="5 分" />
      </View>
      <View style={styles.weakPanel}>
        <SectionTitle title="薄弱点" />
        {["в + 前置格", "В / Б 发音区分", "动词 учить"].map((item) => (
          <View key={item} style={styles.weakRow}>
            <Ionicons name="alert-circle-outline" size={19} color={colors.berry} />
            <Text style={styles.weakText}>{item}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

function Insight({
  icon,
  title,
  value
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
}) {
  return (
    <View style={styles.insight}>
      <Ionicons name={icon} size={22} color={colors.lake} />
      <Text style={styles.insightValue}>{value}</Text>
      <Text style={styles.insightTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  shell: {
    flex: 1,
    backgroundColor: colors.background
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  brand: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0
  },
  date: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 3,
    fontWeight: "600"
  },
  soundButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...shadow
  },
  content: {
    flex: 1
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 118,
    gap: 16
  },
  hero: {
    borderRadius: radii.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    ...shadow
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900"
  },
  heroPercent: {
    color: colors.lake,
    fontSize: 22,
    fontWeight: "900"
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#DFE8EA",
    overflow: "hidden",
    marginTop: 14
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.lake,
    borderRadius: 4
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16
  },
  practiceCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 22,
    ...shadow
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  practicePrompt: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "700"
  },
  listenButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.lake
  },
  russian: {
    color: colors.ink,
    fontSize: 38,
    lineHeight: 46,
    fontWeight: "900",
    marginTop: 18,
    letterSpacing: 0
  },
  chinese: {
    color: colors.muted,
    fontSize: 17,
    marginTop: 7,
    fontWeight: "600"
  },
  choices: {
    marginTop: 22,
    gap: 10
  },
  choice: {
    minHeight: 50,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.subtle,
    paddingHorizontal: 16,
    justifyContent: "center",
    backgroundColor: "#FBFAF8"
  },
  choiceCorrect: {
    backgroundColor: colors.green,
    borderColor: colors.green
  },
  choiceWrong: {
    backgroundColor: colors.berry,
    borderColor: colors.berry
  },
  choiceText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "700"
  },
  choiceTextActive: {
    color: colors.surface
  },
  spellWrap: {
    marginTop: 22,
    gap: 12
  },
  input: {
    minHeight: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.subtle,
    paddingHorizontal: 16,
    color: colors.ink,
    fontSize: 17,
    fontWeight: "700",
    backgroundColor: "#FBFAF8"
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: radii.md,
    backgroundColor: colors.lake,
    alignItems: "center",
    justifyContent: "center"
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "800"
  },
  feedback: {
    marginTop: 18,
    borderRadius: radii.lg,
    padding: 16,
    backgroundColor: "#F7F5F1"
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: "900"
  },
  good: {
    color: colors.green
  },
  bad: {
    color: colors.berry
  },
  feedbackText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6
  },
  nextButton: {
    alignSelf: "flex-start",
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: 16,
    minHeight: 38
  },
  nextButtonText: {
    color: colors.surface,
    fontWeight: "800"
  },
  sectionTitle: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  sectionText: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "900"
  },
  sectionAction: {
    color: colors.lake,
    fontSize: 13,
    fontWeight: "800"
  },
  alphabetRow: {
    gap: 10,
    paddingRight: 20
  },
  letterCard: {
    width: 116,
    minHeight: 132,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEE8E1"
  },
  letter: {
    color: colors.ink,
    fontSize: 34,
    fontWeight: "900"
  },
  sound: {
    color: colors.lake,
    fontSize: 14,
    fontWeight: "900",
    marginTop: 2
  },
  letterHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10
  },
  queue: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: 8,
    ...shadow
  },
  queueItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12
  },
  queueIndex: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.lakeSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  queueIndexText: {
    color: colors.lake,
    fontWeight: "900"
  },
  queueBody: {
    flex: 1
  },
  queueTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  queueDetail: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3
  },
  queueTime: {
    color: colors.berry,
    fontSize: 13,
    fontWeight: "800"
  },
  tabBar: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 16,
    height: 70,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.94)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    ...shadow
  },
  tabItem: {
    width: 64,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  },
  tabLabel: {
    color: "#9A938B",
    fontSize: 12,
    fontWeight: "800"
  },
  tabLabelActive: {
    color: colors.lake
  },
  focusPanel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 22,
    ...shadow
  },
  focusTitle: {
    color: colors.ink,
    fontSize: 27,
    fontWeight: "900"
  },
  focusCopy: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8
  },
  wideButton: {
    marginTop: 18,
    minHeight: 52,
    borderRadius: radii.md,
    backgroundColor: colors.lake,
    alignItems: "center",
    justifyContent: "center"
  },
  wideButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "900"
  },
  miniLesson: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEE8E1"
  },
  miniRussian: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: "900"
  },
  miniChinese: {
    color: colors.muted,
    marginTop: 5,
    fontSize: 14,
    fontWeight: "600"
  },
  vocabList: {
    gap: 12
  },
  vocabRow: {
    minHeight: 112,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    flexDirection: "row",
    gap: 14,
    ...shadow
  },
  vocabMain: {
    flex: 1
  },
  vocabRussian: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900"
  },
  vocabChinese: {
    color: colors.lake,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 3
  },
  vocabExample: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 8
  },
  masteryWrap: {
    alignItems: "center",
    justifyContent: "center",
    gap: 7
  },
  masteryTrack: {
    width: 8,
    height: 58,
    borderRadius: 4,
    backgroundColor: "#E9E4DC",
    justifyContent: "flex-end",
    overflow: "hidden"
  },
  masteryFill: {
    width: "100%",
    borderRadius: 4,
    backgroundColor: colors.gold
  },
  masteryText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  progressPanel: {
    borderRadius: radii.xl,
    padding: 24,
    backgroundColor: colors.ink,
    minHeight: 184,
    justifyContent: "center"
  },
  bigNumber: {
    color: colors.surface,
    fontSize: 58,
    fontWeight: "900"
  },
  progressTitle: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: "900"
  },
  progressCopy: {
    color: "#CAC2B8",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8
  },
  insightGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  insight: {
    width: "48%",
    minHeight: 112,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: 16,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#EEE8E1"
  },
  insightValue: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900"
  },
  insightTitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  weakPanel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 18,
    gap: 12
  },
  weakRow: {
    minHeight: 42,
    borderRadius: radii.md,
    backgroundColor: "#FBF2F4",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12
  },
  weakText: {
    color: colors.ink,
    fontWeight: "800"
  }
});
