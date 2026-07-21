import { Tag } from '../types';

export const DEFAULT_TAGS: Tag[] = [
  // Category A - 大范围标签 (Solid background style)
  { id: 'a-1', name: '灵感瞬间', categoryId: 'A', color: 'violet' },
  { id: 'a-2', name: '读书笔记', categoryId: 'A', color: 'amber' },
  { id: 'a-3', name: '好词好句', categoryId: 'A', color: 'emerald' },
  { id: 'a-4', name: '日记随笔', categoryId: 'A', color: 'rose' },
  { id: 'a-5', name: '做梦记录', categoryId: 'A', color: 'indigo' },
  { id: 'a-6', name: '生活感悟', categoryId: 'A', color: 'teal' },

  // Category B - 中等范围标签 (Bordered style)
  { id: 'b-1', name: '环境描写', categoryId: 'B', color: 'sky' },
  { id: 'b-2', name: '人物描写', categoryId: 'B', color: 'fuchsia' },
  { id: 'b-3', name: '情绪描写', categoryId: 'B', color: 'orange' },
  { id: 'b-4', name: '叙事艺术', categoryId: 'B', color: 'lime' },
  { id: 'b-5', name: '修辞手法', categoryId: 'B', color: 'cyan' },
  { id: 'b-6', name: '哲理思考', categoryId: 'B', color: 'pink' },

  // Category C - 小范围标签 (Light filled style)
  { id: 'c-1', name: '悲伤', categoryId: 'C', color: 'slate' },
  { id: 'c-2', name: '欢喜', categoryId: 'C', color: 'yellow' },
  { id: 'c-3', name: '牵手', categoryId: 'C', color: 'red' },
  { id: 'c-4', name: '怀旧', categoryId: 'C', color: 'amber' },
  { id: 'c-5', name: '孤独', categoryId: 'C', color: 'zinc' },
  { id: 'c-6', name: '自然风光', categoryId: 'C', color: 'green' },
  { id: 'c-7', name: '深夜碎念', categoryId: 'C', color: 'purple' },
  { id: 'c-8', name: '温柔陪伴', categoryId: 'C', color: 'blue' },
];

export interface ColorStyle {
  a: string; // Style for Category A
  b: string; // Style for Category B
  c: string; // Style for Category C
  badge: string; // Dot indicator or badge selection background
  text: string; // High-contrast text of this color
  border: string; // Border color
}

// Map standard colors statically to satisfy Tailwind parser and avoid inline styles
export const COLOR_STYLES: Record<string, ColorStyle> = {
  slate: {
    a: 'bg-slate-600 text-white border border-slate-700 hover:bg-slate-700 shadow-sm',
    b: 'border border-slate-400 text-slate-700 bg-slate-50/50 hover:bg-slate-100',
    c: 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200',
    badge: 'bg-slate-500',
    text: 'text-slate-600',
    border: 'border-slate-500'
  },
  zinc: {
    a: 'bg-zinc-600 text-white border border-zinc-700 hover:bg-zinc-700 shadow-sm',
    b: 'border border-zinc-400 text-zinc-700 bg-zinc-50/50 hover:bg-zinc-100',
    c: 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200 border border-zinc-200',
    badge: 'bg-zinc-500',
    text: 'text-zinc-600',
    border: 'border-zinc-500'
  },
  red: {
    a: 'bg-red-600 text-white border border-red-700 hover:bg-red-700 shadow-sm',
    b: 'border border-red-400 text-red-700 bg-red-50/50 hover:bg-red-100',
    c: 'bg-red-100 text-red-800 hover:bg-red-200 border border-red-200',
    badge: 'bg-red-500',
    text: 'text-red-600',
    border: 'border-red-500'
  },
  orange: {
    a: 'bg-orange-600 text-white border border-orange-700 hover:bg-orange-700 shadow-sm',
    b: 'border border-orange-400 text-orange-700 bg-orange-50/50 hover:bg-orange-100',
    c: 'bg-orange-100 text-orange-800 hover:bg-orange-200 border border-orange-200',
    badge: 'bg-orange-500',
    text: 'text-orange-600',
    border: 'border-orange-500'
  },
  amber: {
    a: 'bg-amber-600 text-white border border-amber-700 hover:bg-amber-700 shadow-sm',
    b: 'border border-amber-400 text-amber-700 bg-amber-50/50 hover:bg-amber-100',
    c: 'bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-200',
    badge: 'bg-amber-500',
    text: 'text-amber-600',
    border: 'border-amber-500'
  },
  yellow: {
    a: 'bg-yellow-500 text-slate-900 border border-yellow-600 hover:bg-yellow-600 shadow-sm',
    b: 'border border-yellow-500 text-yellow-700 bg-yellow-50/50 hover:bg-yellow-100',
    c: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border border-yellow-200',
    badge: 'bg-yellow-500',
    text: 'text-yellow-600',
    border: 'border-yellow-500'
  },
  lime: {
    a: 'bg-lime-600 text-white border border-lime-700 hover:bg-lime-700 shadow-sm',
    b: 'border border-lime-400 text-lime-700 bg-lime-50/50 hover:bg-lime-100',
    c: 'bg-lime-100 text-lime-800 hover:bg-lime-200 border border-lime-200',
    badge: 'bg-lime-500',
    text: 'text-lime-600',
    border: 'border-lime-500'
  },
  green: {
    a: 'bg-green-600 text-white border border-green-700 hover:bg-green-700 shadow-sm',
    b: 'border border-green-400 text-green-700 bg-green-50/50 hover:bg-green-100',
    c: 'bg-green-100 text-green-800 hover:bg-green-200 border border-green-200',
    badge: 'bg-green-500',
    text: 'text-green-600',
    border: 'border-green-500'
  },
  emerald: {
    a: 'bg-emerald-600 text-white border border-emerald-700 hover:bg-emerald-700 shadow-sm',
    b: 'border border-emerald-400 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100',
    c: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200',
    badge: 'bg-emerald-500',
    text: 'text-emerald-600',
    border: 'border-emerald-500'
  },
  teal: {
    a: 'bg-teal-600 text-white border border-teal-700 hover:bg-teal-700 shadow-sm',
    b: 'border border-teal-400 text-teal-700 bg-teal-50/50 hover:bg-teal-100',
    c: 'bg-teal-100 text-teal-800 hover:bg-teal-200 border border-teal-200',
    badge: 'bg-teal-500',
    text: 'text-teal-600',
    border: 'border-teal-500'
  },
  cyan: {
    a: 'bg-cyan-600 text-white border border-cyan-700 hover:bg-cyan-700 shadow-sm',
    b: 'border border-cyan-400 text-cyan-700 bg-cyan-50/50 hover:bg-cyan-100',
    c: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-200 border border-cyan-200',
    badge: 'bg-cyan-500',
    text: 'text-cyan-600',
    border: 'border-cyan-500'
  },
  sky: {
    a: 'bg-sky-600 text-white border border-sky-700 hover:bg-sky-700 shadow-sm',
    b: 'border border-sky-400 text-sky-700 bg-sky-50/50 hover:bg-sky-100',
    c: 'bg-sky-100 text-sky-800 hover:bg-sky-200 border border-sky-200',
    badge: 'bg-sky-500',
    text: 'text-sky-600',
    border: 'border-sky-500'
  },
  blue: {
    a: 'bg-blue-600 text-white border border-blue-700 hover:bg-blue-700 shadow-sm',
    b: 'border border-blue-400 text-blue-700 bg-blue-50/50 hover:bg-blue-100',
    c: 'bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-200',
    badge: 'bg-blue-500',
    text: 'text-blue-600',
    border: 'border-blue-500'
  },
  indigo: {
    a: 'bg-indigo-600 text-white border border-indigo-700 hover:bg-indigo-700 shadow-sm',
    b: 'border border-indigo-400 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100',
    c: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border border-indigo-200',
    badge: 'bg-indigo-500',
    text: 'text-indigo-600',
    border: 'border-indigo-500'
  },
  violet: {
    a: 'bg-violet-600 text-white border border-violet-700 hover:bg-violet-700 shadow-sm',
    b: 'border border-violet-400 text-violet-700 bg-violet-50/50 hover:bg-violet-100',
    c: 'bg-violet-100 text-violet-800 hover:bg-violet-200 border border-violet-200',
    badge: 'bg-violet-500',
    text: 'text-violet-600',
    border: 'border-violet-500'
  },
  purple: {
    a: 'bg-purple-600 text-white border border-purple-700 hover:bg-purple-700 shadow-sm',
    b: 'border border-purple-400 text-purple-700 bg-purple-50/50 hover:bg-purple-100',
    c: 'bg-purple-100 text-purple-800 hover:bg-purple-200 border border-purple-200',
    badge: 'bg-purple-500',
    text: 'text-purple-600',
    border: 'border-purple-500'
  },
  fuchsia: {
    a: 'bg-fuchsia-600 text-white border border-fuchsia-700 hover:bg-fuchsia-700 shadow-sm',
    b: 'border border-fuchsia-400 text-fuchsia-700 bg-fuchsia-50/50 hover:bg-fuchsia-100',
    c: 'bg-fuchsia-100 text-fuchsia-800 hover:bg-fuchsia-200 border border-fuchsia-200',
    badge: 'bg-fuchsia-500',
    text: 'text-fuchsia-600',
    border: 'border-fuchsia-500'
  },
  pink: {
    a: 'bg-pink-600 text-white border border-pink-700 hover:bg-pink-700 shadow-sm',
    b: 'border border-pink-400 text-pink-700 bg-pink-50/50 hover:bg-pink-100',
    c: 'bg-pink-100 text-pink-800 hover:bg-pink-200 border border-pink-200',
    badge: 'bg-pink-500',
    text: 'text-pink-600',
    border: 'border-pink-500'
  },
  rose: {
    a: 'bg-rose-600 text-white border border-rose-700 hover:bg-rose-700 shadow-sm',
    b: 'border border-rose-400 text-rose-700 bg-rose-50/50 hover:bg-rose-100',
    c: 'bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-200',
    badge: 'bg-rose-500',
    text: 'text-rose-600',
    border: 'border-rose-500'
  },
};

export const AVAILABLE_COLORS = Object.keys(COLOR_STYLES);

export function getTagClasses(categoryId: 'A' | 'B' | 'C', color: string): string {
  const styles = COLOR_STYLES[color] || COLOR_STYLES.slate;
  switch (categoryId) {
    case 'A':
      return `inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${styles.a}`;
    case 'B':
      return `inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md transition-all duration-200 ${styles.b}`;
    case 'C':
      return `inline-flex items-center px-2 py-0.5 text-xs rounded transition-all duration-200 ${styles.c}`;
  }
}
