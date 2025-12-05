// src/App.tsx
import React, { useState, useEffect, useCallback } from "react";
import HanziWriter from "hanzi-writer";
import confetti from "canvas-confetti"; // 如果你还没装: npm install canvas-confetti @types/canvas-confetti
import {
  Play,
  PenTool,
  Volume2,
  Search,
  FileDown,
  History,
  Trash2,
  Sparkles,
} from "lucide-react";
import classNames from "classnames";

// 引入组件和工具
import HanziCanvas from "./components/HanziCanvas";
import { DefinitionCard } from "./components/DefinitionCard";
import { WorksheetModal } from "./components/WorksheetModal";
import { getHanziDetails, type HanziData } from "./utils/hanziData";

function App() {
  const [inputVal, setInputVal] = useState("爱");
  const [activeChar, setActiveChar] = useState("爱");
  const [writerInstance, setWriterInstance] = useState<HanziWriter | null>(
    null
  );

  // 数据状态
  const [charData, setCharData] = useState<HanziData | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // 历史记录状态
  const [history, setHistory] = useState<string[]>([]);
  const [isHistoryOpen, setHistoryOpen] = useState(false); // 移动端可能需要折叠历史

  // 字帖弹窗状态
  const [isWorksheetOpen, setWorksheetOpen] = useState(false);

  // 1. 初始化加载历史记录
  useEffect(() => {
    const saved = localStorage.getItem("hanzi_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  // 2. 当 activeChar 改变时，获取详细数据
  useEffect(() => {
    setIsLoadingData(true);
    // 模拟一点延迟让 UI 不跳变
    setTimeout(() => {
      const data = getHanziDetails(activeChar);
      setCharData(data);
      setIsLoadingData(false);
    }, 100);
  }, [activeChar]);

  // 3. 处理搜索逻辑
  const handleSearch = (e: React.FormEvent | string) => {
    let char = "";

    // 支持直接传入字符串调用，或者表单提交调用
    if (typeof e === "string") {
      char = e;
      setInputVal(e); // 同步输入框
    } else {
      e.preventDefault();
      char = inputVal.trim()[0];
    }

    if (!char || !/[\u4e00-\u9fa5]/.test(char)) {
      alert("请输入一个中文字符");
      return;
    }

    setActiveChar(char);

    // 更新历史记录 (去重 + 限制长度10)
    const newHistory = [char, ...history.filter((h) => h !== char)].slice(
      0,
      10
    );
    setHistory(newHistory);
    localStorage.setItem("hanzi_history", JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("hanzi_history");
  };

  // 4. HanziWriter 加载回调 (使用 useCallback 避免无限重新渲染)
  const handleWriterLoad = useCallback((writer: HanziWriter) => {
    setWriterInstance(writer);
    writer.animateCharacter();
  }, []); // 空依赖数组，函数引用保持稳定

  // 5. 朗读功能
  const speak = () => {
    if (!charData) return;
    const utterance = new SpeechSynthesisUtterance(activeChar);
    utterance.lang = "zh-CN";
    window.speechSynthesis.speak(utterance);
  };

  // 6. 测验完成回调 (撒花特效)
  const handleQuizComplete = (summary: any) => {
    if (summary.totalMistakes === 0) {
      // 完美全对：大撒花
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#4F46E5", "#EC4899", "#FCD34D"],
      });
    } else {
      // 完成：小撒花
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 px-4 font-sans text-slate-800">
      {/* 顶部 Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold mb-2 flex items-center justify-center gap-3">
          <span className="bg-gradient-to-br from-primary to-indigo-600 text-white p-3 rounded-2xl shadow-lg shadow-indigo-200">
            <PenTool size={28} />
          </span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            汉字 AI
          </span>
        </h1>
        <p className="text-slate-400 font-medium">智能笔顺演示与学习助手</p>
      </header>

      {/* 搜索栏 */}
      <div className="w-full max-w-md mb-6 z-10">
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="输入汉字，如：学"
            className="w-full pl-6 pr-14 py-4 rounded-2xl border-2 border-slate-200 bg-white shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/10 text-xl transition-all outline-none placeholder:text-slate-300"
            maxLength={10}
          />
          <button
            type="submit"
            className="absolute right-3 top-3 bg-primary hover:bg-indigo-600 text-white p-2.5 rounded-xl transition-colors shadow-md shadow-indigo-200"
          >
            <Search size={22} />
          </button>
        </form>

        {/* 历史记录胶囊 */}
        {history.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 items-center justify-center animate-in fade-in slide-in-from-top-2">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <History size={12} /> 最近:
            </span>
            {history.map((char) => (
              <button
                key={char}
                onClick={() => handleSearch(char)}
                className={classNames(
                  "px-3 py-1 rounded-full text-sm font-medium transition-all border",
                  activeChar === char
                    ? "bg-primary text-white border-primary shadow-md"
                    : "bg-white text-slate-500 border-slate-200 hover:border-primary/50 hover:text-primary"
                )}
              >
                {char}
              </button>
            ))}
            <button
              onClick={clearHistory}
              className="ml-2 text-slate-300 hover:text-red-400 transition-colors"
              title="清空历史"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-5xl items-start">
        {/* 左侧：核心交互区 */}
        <main className="flex-1 bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 w-full flex flex-col items-center border border-slate-100 relative overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-purple-500 to-pink-500"></div>

          {/* 拼音展示 */}
          <div className="mb-8 flex flex-col items-center gap-2">
            <div className="flex items-baseline gap-4">
              {charData?.allPinyins.map((py, idx) => (
                <span
                  key={idx}
                  className={classNames(
                    "text-3xl font-mono font-bold transition-all cursor-pointer",
                    py === charData.pinyin
                      ? "text-primary scale-110"
                      : "text-slate-300 hover:text-slate-500"
                  )}
                  onClick={speak}
                >
                  {py}
                </span>
              ))}
            </div>
            <button
              onClick={speak}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full hover:bg-slate-200 hover:text-primary transition-colors"
            >
              <Volume2 size={14} /> 标准发音
            </button>
          </div>

          {/* 田字格 */}
          <div
            className="mb-10 relative group cursor-pointer"
            title="点击重新播放动画"
          >
            {/* 装饰光晕 */}
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full opacity-0 group-hover:opacity-50 transition-opacity duration-700"></div>

            <HanziCanvas
              char={activeChar}
              size={280}
              onLoad={handleWriterLoad}
              // 假设我们在 HanziCanvas 中已经加上了 onQuizComplete 支持
              // onQuizComplete={handleQuizComplete}
            />
          </div>

          {/* 控制按钮组 */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            <ControlButton
              onClick={() => writerInstance?.animateCharacter()}
              icon={<Play size={20} className="fill-current" />}
              label="笔顺演示"
              variant="primary"
            />
            <ControlButton
              onClick={() => {
                writerInstance?.quiz({
                  onComplete: handleQuizComplete, // 动态传递回调
                });
              }}
              icon={<Sparkles size={20} />}
              label="描红挑战"
              variant="secondary"
            />
            <ControlButton
              onClick={() => setWorksheetOpen(true)}
              icon={<FileDown size={20} />}
              label="导出字帖"
              variant="outline"
              className="col-span-2"
            />
          </div>
        </main>

        {/* 右侧：资料卡片 */}
        <aside className="w-full lg:w-80 flex flex-col gap-6 animate-in slide-in-from-right-4 fade-in duration-500">
          <DefinitionCard data={charData} loading={isLoadingData} />

          {/* 每日一句 / 提示卡 */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-3xl border border-orange-200/50">
            <h3 className="font-bold text-orange-800 mb-2 text-sm flex items-center gap-2">
              💡 学习小贴士
            </h3>
            <p className="text-orange-900/70 text-sm leading-relaxed">
              书写“{activeChar}
              ”字时，请注意笔画顺序。点击“描红挑战”可以进行手写评分测试哦！
            </p>
          </div>
        </aside>
      </div>

      <WorksheetModal
        char={activeChar}
        isOpen={isWorksheetOpen}
        onClose={() => setWorksheetOpen(false)}
      />
    </div>
  );
}

// 优化的按钮组件
interface ButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  variant?: "primary" | "secondary" | "outline";
  className?: string;
}

const ControlButton: React.FC<ButtonProps> = ({
  onClick,
  icon,
  label,
  variant = "outline",
  className,
}) => {
  const baseStyles =
    "flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all transform active:scale-95 duration-200";
  const variants = {
    primary:
      "bg-primary text-white shadow-lg shadow-indigo-200 hover:bg-indigo-600 hover:shadow-indigo-300",
    secondary:
      "bg-white text-secondary border-2 border-secondary/20 hover:bg-secondary/5 hover:border-secondary",
    outline:
      "bg-transparent border-2 border-dashed border-slate-300 text-slate-500 hover:border-primary/50 hover:text-primary hover:bg-white",
  };

  return (
    <button
      onClick={onClick}
      className={classNames(baseStyles, variants[variant], className)}
    >
      {icon} <span>{label}</span>
    </button>
  );
};

export default App;
