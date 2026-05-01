export type PracticeKind = "listen" | "meaning" | "spell" | "grammar";

export type PracticeItem = {
  id: string;
  kind: PracticeKind;
  russian: string;
  chinese: string;
  prompt: string;
  answer: string;
  choices?: string[];
  note: string;
};

export type AlphabetItem = {
  letter: string;
  sound: string;
  example: string;
  hint: string;
};

export type VocabItem = {
  russian: string;
  chinese: string;
  example: string;
  topic: string;
  mastery: number;
};

export const practiceItems: PracticeItem[] = [
  {
    id: "dobroe-utro",
    kind: "listen",
    russian: "Доброе утро",
    chinese: "早上好",
    prompt: "听音后选择意思",
    answer: "早上好",
    choices: ["早上好", "晚上好", "谢谢你", "再见"],
    note: "Доброе 是中性形式，和 утро 搭配。"
  },
  {
    id: "ya-uchu",
    kind: "meaning",
    russian: "Я учу русский язык",
    chinese: "我在学俄语",
    prompt: "这句话最自然的意思是？",
    answer: "我在学俄语",
    choices: ["我在学俄语", "我会说俄语", "我是俄国人", "我喜欢俄语"],
    note: "учу 来自动词 учить，表示正在学习。"
  },
  {
    id: "spasibo",
    kind: "spell",
    russian: "Спасибо",
    chinese: "谢谢",
    prompt: "补全拼写：Спа____",
    answer: "сибо",
    choices: ["сибо", "зибо", "шибо", "цибо"],
    note: "Спасибо 的重音通常落在第二个音节。"
  },
  {
    id: "v-moskve",
    kind: "grammar",
    russian: "Я живу в Москве",
    chinese: "我住在莫斯科",
    prompt: "这里为什么是 Москве？",
    answer: "地点用前置格",
    choices: ["地点用前置格", "过去时变化", "阳性复数", "命令式"],
    note: "в + 地点常接前置格，Москва 变为 Москве。"
  }
];

export const alphabetItems: AlphabetItem[] = [
  { letter: "А", sound: "a", example: "Анна", hint: "像中文拼音 a，开口清楚。" },
  { letter: "В", sound: "v", example: "вода", hint: "长得像 B，但发 v。" },
  { letter: "Н", sound: "n", example: "нет", hint: "长得像 H，但发 n。" },
  { letter: "Р", sound: "r", example: "рука", hint: "长得像 P，发颤音 r。" },
  { letter: "Ы", sound: "y", example: "мы", hint: "俄语标志音，舌头向后收。" }
];

export const vocabItems: VocabItem[] = [
  {
    russian: "вода",
    chinese: "水",
    example: "Мне нужна вода.",
    topic: "日常",
    mastery: 0.82
  },
  {
    russian: "метро",
    chinese: "地铁",
    example: "Где метро?",
    topic: "旅行",
    mastery: 0.58
  },
  {
    russian: "сегодня",
    chinese: "今天",
    example: "Сегодня холодно.",
    topic: "时间",
    mastery: 0.74
  },
  {
    russian: "читать",
    chinese: "阅读",
    example: "Я люблю читать.",
    topic: "动词",
    mastery: 0.39
  },
  {
    russian: "красивый",
    chinese: "漂亮的",
    example: "Это красивый город.",
    topic: "形容词",
    mastery: 0.46
  }
];

export const lessonQueue = [
  { title: "西里尔字母辨认", detail: "В / Н / Р 易混字母", minutes: 6 },
  { title: "日常问候", detail: "Доброе утро 与 Привет", minutes: 8 },
  { title: "地点前置格", detail: "в Москве, в школе", minutes: 10 }
];
