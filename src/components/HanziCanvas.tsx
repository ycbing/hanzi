// src/components/HanziCanvas.tsx
import React, { useEffect, useRef } from 'react';
import HanziWriter from 'hanzi-writer';

interface HanziCanvasProps {
  char: string;
  size?: number;
  variant?: 'demo' | 'trace'; // 新增：演示模式 vs 描红字帖模式
  onLoad?: (writer: HanziWriter) => void;
}

const HanziCanvas: React.FC<HanziCanvasProps> = ({ 
  char, 
  size = 260, 
  variant = 'demo',
  onLoad 
}) => {
  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!divRef.current || !char) return;
    divRef.current.innerHTML = '';

    // 不同的模式配置不同
    const isTrace = variant === 'trace';

    const writer = HanziWriter.create(divRef.current, char, {
      width: size,
      height: size,
      padding: 5,
      showOutline: true,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 200,
      // 如果是描红模式，笔画颜色变浅，且不显示高亮
      strokeColor: isTrace ? '#94a3b8' : '#333333', // 灰色 vs 黑色
      radicalColor: isTrace ? null : '#4F46E5', // 描红时不显示部首颜色
      showCharacter: true, // 始终显示字，以便描红
    });

    if (onLoad) onLoad(writer);

    // 清理函数：销毁 writer 实例
    return () => {
      if (divRef.current) {
        divRef.current.innerHTML = '';
      }
    };
  }, [char, size, variant]); // 移除 onLoad 依赖，避免无限循环

  return (
    <div 
      className={`relative border-2 border-secondary/30 bg-paper bg-tian-zi-ge ${variant === 'demo' ? 'rounded-lg shadow-lg' : ''}`}
      style={{ width: size, height: size }}
    >
      <div ref={divRef} />
    </div>
  );
};

export default HanziCanvas;