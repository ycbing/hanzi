// src/utils/hanziData.ts
import cnchar from "cnchar";
import order from "cnchar-order";
import trad from "cnchar-trad";
import radical from "cnchar-radical";

// 初始化配置：启用插件 (使用 ES 模块导入)
cnchar.use(order, trad, radical);

export interface HanziData {
  char: string;
  pinyin: string; // 拼音
  strokes: number; // 笔画数
  radical: string; // 部首
  radicalCount: number; // 部首笔画
  structure: string; // 结构 (如：左右结构)
  explanation: string; // 释义
  isPolyphone: boolean; // 是否多音字
  allPinyins: string[]; // 所有拼音
}

export const getHanziDetails = (char: string): HanziData => {
  // 1. 获取基本信息 (拼音、音调)
  // 'tone' 表示带音调, 'poly' 表示获取多音字
  const pinyinArr = cnchar.spell(
    char,
    "array",
    "tone",
    "poly"
  ) as any as string[];
  const mainPinyin = pinyinArr[0] || "";

  // 2. 获取笔画数
  const strokes = cnchar.stroke(char, "count") as number;

  // 3. 获取部首信息
  // cnchar.radical 返回格式可能是 [{radical: '...', struct: '...'}]
  const radicalInfo = (cnchar.radical(char) as any)[0] || {};

  // 4. 获取释义
  // cnchar.explain 返回的是一个包含释义的数组或字符串，这里做简单处理
  // 注意：cnchar-explanation 默认库较小，可能只包含基础释义
  let explanation = "暂无详细释义";
  try {
    const explainResult = cnchar.explain(char);
    if (explainResult) {
      // 格式化输出，移除多余的换行或标记
      explanation = Array.isArray(explainResult)
        ? explainResult.join("；")
        : explainResult;
    }
  } catch (e) {
    console.warn("释义获取失败", e);
  }

  return {
    char,
    pinyin: mainPinyin,
    strokes: strokes,
    radical: radicalInfo.radical || "无",
    radicalCount: radicalInfo.radicalCount || 0,
    structure: mapStructureName(radicalInfo.struct),
    explanation: explanation,
    isPolyphone: pinyinArr.length > 1,
    allPinyins: pinyinArr,
  };
};

// 辅助函数：将结构代码转换为中文
const mapStructureName = (struct?: string): string => {
  const map: Record<string, string> = {
    "l-r": "左右结构",
    "u-d": "上下结构",
    "l-m-r": "左中右结构",
    "u-m-d": "上中下结构",
    semi: "半包围结构",
    all: "全包围结构",
    single: "独体字",
  };
  return struct && map[struct] ? map[struct] : "未知结构";
};
