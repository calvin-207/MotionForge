export const VIDEO = {
  id: "math-angle",
  title: "数学冒险岛：角的度量",
  width: 1920,
  height: 1080,
  fps: 30,
  duration: 54
};

export const scenes = [
  {
    id: "opening",
    start: 0,
    end: 6,
    stage: 0,
    chapter: "启程 · 探索数学世界",
    progress: "冒险启程",
    progressPercent: 0,
    focus: { x: 960, y: 540 },
    zoom: 1,
    presenter: { x: 82, y: 690 },
    cardMode: null,
    cardTitle: "",
    cardCopy: "",
    presenterText: "大家好！欢迎来到数学冒险岛！",
    subtitle: "今天，我们一起探索角的度量！",
    footnote: "准备出发"
  },
  {
    id: "angle-basics",
    start: 6,
    end: 18,
    stage: 1,
    chapter: "第一关 · 认识角",
    progress: "第 1 关 / 3",
    progressPercent: 33,
    focus: { x: 380, y: 735 },
    zoom: 1.55,
    presenter: { x: 76, y: 685 },
    cardMode: "angle",
    cardTitle: "角由什么组成？",
    cardCopy: "从一个点引出两条射线，就组成了一个角。这个点叫作顶点，两条射线叫作角的边。",
    presenterText: "找到这个共同的起点了吗？它就是角的顶点。",
    subtitle: "角有一个顶点和两条边。角的大小看两边张开的程度。",
    footnote: "观察顶点与两条边"
  },
  {
    id: "measure-angle",
    start: 18,
    end: 34,
    stage: 2,
    chapter: "第二关 · 测量角",
    progress: "第 2 关 / 3",
    progressPercent: 66,
    focus: { x: 960, y: 485 },
    zoom: 1.55,
    presenter: { x: 76, y: 685 },
    cardMode: "measure",
    cardTitle: "怎样用量角器？",
    cardCopy: "先把量角器的中心点与角的顶点重合，再让零刻度线与角的一条边重合，最后读出另一条边所对的刻度。",
    presenterText: "记住三个动作：中心对顶点，零线对一边，再读刻度。",
    subtitle: "量角器读数要从与角边重合的零刻度线开始。",
    footnote: "中心 · 零线 · 刻度"
  },
  {
    id: "classify-angle",
    start: 34,
    end: 48,
    stage: 3,
    chapter: "第三关 · 角的分类",
    progress: "第 3 关 / 3",
    progressPercent: 100,
    focus: { x: 1560, y: 735 },
    zoom: 1.55,
    presenter: { x: 76, y: 685 },
    cardMode: "classify",
    cardTitle: "认识三种常见的角",
    cardCopy: "锐角比直角小；直角正好是 90°；钝角比直角大，但还不到 180°。",
    presenterText: "把角和直角比较，就能快速判断它属于哪一类。",
    subtitle: "锐角 ＜ 90°；直角 ＝ 90°；90° ＜ 钝角 ＜ 180°。",
    footnote: "比较角的大小"
  },
  {
    id: "finish",
    start: 48,
    end: 54,
    stage: 4,
    chapter: "闯关成功",
    progress: "全部完成",
    progressPercent: 100,
    focus: { x: 960, y: 540 },
    zoom: 1,
    presenter: { x: 820, y: 680 },
    cardMode: null,
    cardTitle: "",
    cardCopy: "",
    presenterText: "太棒了！三关全部通过！",
    subtitle: "记住：角的大小与两边张开的程度有关。",
    footnote: "本次冒险完成"
  }
];

export function validateStoryboard() {
  if (scenes[0].start !== 0 || scenes.at(-1).end !== VIDEO.duration) {
    throw new Error("分镜起止时间必须覆盖完整视频时长");
  }
  for (let i = 0; i < scenes.length; i += 1) {
    const scene = scenes[i];
    if (scene.end <= scene.start) throw new Error("场景时长必须大于 0：" + scene.id);
    if (i > 0 && scenes[i - 1].end !== scene.start) {
      throw new Error("场景时间轴存在空隙或重叠：" + scene.id);
    }
    if (!scene.chapter || !scene.subtitle || !scene.presenterText) {
      throw new Error("场景缺少必要文案：" + scene.id);
    }
    if (scene.zoom < 1 || scene.zoom > 2) {
      throw new Error("镜头缩放超出安全范围：" + scene.id);
    }
    if (scene.cardMode && !["angle", "measure", "classify"].includes(scene.cardMode)) {
      throw new Error("未知知识卡片类型：" + scene.cardMode);
    }
  }
  return true;
}
