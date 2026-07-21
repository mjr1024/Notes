import { Tag, TagCategory } from '../types';
import { getTagClasses } from '../data/defaultTags';
import { Search, X, Filter, Sparkles, SlidersHorizontal, BookOpen } from 'lucide-react';

interface SearchFilterProps {
  allTags: Tag[];
  selectedTagIds: string[];
  keyword: string;
  onKeywordChange: (val: string) => void;
  onToggleTag: (tagId: string) => void;
  onClearFilters: () => void;
  snippetsCount: number;
  filteredCount: number;
}

export default function SearchFilter({
  allTags,
  selectedTagIds,
  keyword,
  onKeywordChange,
  onToggleTag,
  onClearFilters,
  snippetsCount,
  filteredCount,
}: SearchFilterProps) {
  const selectedTags = allTags.filter((t) => selectedTagIds.includes(t.id));

  const tagsA = allTags.filter((t) => t.categoryId === 'A');
  const tagsB = allTags.filter((t) => t.categoryId === 'B');
  const tagsC = allTags.filter((t) => t.categoryId === 'C');

  const hasActiveFilters = keyword.trim() !== '' || selectedTagIds.length > 0;

  const renderTagCategoryFilter = (tags: Tag[], title: string, badgeStyleLabel: string) => {
    if (tags.length === 0) return null;
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-amber-950/70 dark:text-amber-200/70 uppercase tracking-wider">
            {title}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-amber-900/5 dark:bg-amber-100/5 text-amber-900/50 dark:text-amber-400/50">
            {badgeStyleLabel}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1">
          {tags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            const tagStyleClass = getTagClasses(tag.categoryId, tag.color);
            return (
              <button
                key={tag.id}
                onClick={() => onToggleTag(tag.id)}
                className={`text-left text-[11px] py-0.5 px-2 rounded-md transition-all duration-150 flex items-center gap-1 cursor-pointer hover:scale-103 active:scale-97 ${tagStyleClass} ${
                  isSelected
                    ? 'ring-2 ring-emerald-500 ring-offset-1 dark:ring-offset-zinc-900 opacity-100 scale-102 font-medium'
                    : 'opacity-55 hover:opacity-100'
                }`}
                title={tag.name}
              >
                <span>{tag.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-amber-900/10 dark:border-amber-100/10 rounded-2xl p-5 space-y-5 shadow-sm" id="search-filter-panel">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-amber-900/5 dark:border-amber-100/5 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-amber-800 dark:text-amber-300" />
          <h3 className="font-serif text-sm font-bold text-amber-950 dark:text-amber-100">强大的智能检索</h3>
        </div>
        <div className="text-[11px] text-amber-900/50 dark:text-amber-400/50">
          共 {snippetsCount} 篇 · 筛选出 {filteredCount} 篇
        </div>
      </div>

      {/* Full-Text Search Input */}
      <div className="space-y-1.5">
        <label htmlFor="search-input" className="text-xs font-semibold text-amber-950/80 dark:text-amber-200/80 flex items-center gap-1">
          <Search className="w-3 h-3 text-amber-700 dark:text-amber-400" />
          文本关键字检索
        </label>
        <div className="relative">
          <input
            id="search-input"
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="输入随笔正文、标题、感悟中包含的汉字/拼音..."
            className="w-full text-xs pl-8 pr-8 py-2 bg-amber-50/10 dark:bg-zinc-800/40 border border-amber-900/15 dark:border-amber-100/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 dark:text-amber-50 placeholder-amber-900/30 dark:placeholder-amber-100/30"
          />
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-amber-800/40 dark:text-amber-400/40" />
          {keyword && (
            <button
              onClick={() => onKeywordChange('')}
              className="absolute right-2.5 top-2 text-amber-800/40 hover:text-amber-800 dark:text-amber-400/40 dark:hover:text-amber-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Categorized Tag Filter */}
      <div className="space-y-4 pt-1">
        <div className="text-xs font-semibold text-amber-950/80 dark:text-amber-200/80 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
          按标签联合检索
        </div>

        <div className="space-y-3 bg-amber-50/20 dark:bg-zinc-800/20 p-3 rounded-xl border border-amber-900/5 dark:border-amber-100/5">
          {renderTagCategoryFilter(tagsA, '① 宏观标签 (文体类目)', '常服 / 实色')}
          {renderTagCategoryFilter(tagsB, '② 近观标签 (描写场景)', '空心 / 边框')}
          {renderTagCategoryFilter(tagsC, '③ 微观标签 (细节情感)', '浅底 / 圆角')}
        </div>
      </div>

      {/* Active Filter Badges Status */}
      {hasActiveFilters && (
        <div className="pt-2 border-t border-amber-900/5 dark:border-amber-100/5 space-y-2 motion-preset-slide-down">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-800/60 dark:text-amber-400/60 font-medium">当前应用过滤：</span>
            <button
              onClick={onClearFilters}
              className="text-[10px] text-red-700 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-semibold cursor-pointer"
            >
              清空检索条件
            </button>
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            {keyword.trim() !== '' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded bg-amber-100 text-amber-800 border border-amber-200">
                关键字: {keyword}
                <button onClick={() => onKeywordChange('')} className="hover:text-red-600 cursor-pointer">
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            )}
            {selectedTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-500/20"
              >
                标签: {tag.name}
                <button onClick={() => onToggleTag(tag.id)} className="hover:text-red-600 cursor-pointer">
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
