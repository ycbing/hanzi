// src/components/DefinitionCard.tsx
import React from 'react';
import { BookOpen, Layers, Edit3, Grid } from 'lucide-react';
import type { HanziData } from '../utils/hanziData';

interface Props {
  data: HanziData | null;
  loading?: boolean;
}

export const DefinitionCard: React.FC<Props> = ({ data, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 w-full animate-pulse h-64">
        <div className="h-6 bg-slate-100 rounded mb-4 w-1/3"></div>
        <div className="h-4 bg-slate-100 rounded mb-2 w-full"></div>
        <div className="h-4 bg-slate-100 rounded mb-2 w-2/3"></div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white/90 backdrop-blur rounded-3xl shadow-lg border border-slate-100 overflow-hidden w-full">
      {/* 顶部标题栏 */}
      <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-50 flex items-center gap-2">
        <BookOpen className="text-primary" size={20} />
        <h3 className="font-bold text-slate-800">汉字档案</h3>
      </div>

      <div className="p-6">
        {/* 信息标签网格 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <InfoTag icon={<Layers size={16}/>} label="部首" value={data.radical} />
          <InfoTag icon={<Edit3 size={16}/>} label="总笔画" value={data.strokes.toString()} />
          <InfoTag icon={<Grid size={16}/>} label="结构" value={data.structure} />
          <InfoTag icon={<span className="text-xs font-bold">PY</span>} label="拼音" value={data.pinyin} />
        </div>

        {/* 释义区域 */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">基本释义</div>
          <p className="text-slate-700 leading-relaxed text-sm text-justify">
            {data.explanation}
          </p>
        </div>
      </div>
    </div>
  );
};

// 小组件：信息标签
const InfoTag = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-primary/20 transition-colors">
    <div className="text-slate-400 flex-shrink-0">{icon}</div>
    <div className="flex flex-col">
      <span className="text-[10px] text-slate-400 font-medium">{label}</span>
      <span className="font-bold text-slate-700">{value}</span>
    </div>
  </div>
);