import React, { useState } from 'react';
import { Tag, TagCategory } from '../types';
import { getTagClasses, COLOR_STYLES, AVAILABLE_COLORS } from '../data/defaultTags';
import { Plus, Check, Tag as TagIcon, X } from 'lucide-react';

interface TagSelectorProps {
  allTags: Tag[];
  selectedTagIds: string[];
  onToggleTag: (tagId: string) => void;
  onAddTag: (name: string, categoryId: TagCategory, color: string) => void;
  title?: string;
  showCreateInline?: boolean;
}

export default function TagSelector({
  allTags,
  selectedTagIds,
  onToggleTag,
  onAddTag,
  title = "选择标签",
  showCreateInline = true,
}: TagSelectorProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagCategory, setNewTagCategory] = useState<TagCategory>('C');
  const [newTagColor, setNewTagColor] = useState('indigo');

  const tagsA = allTags.filter((t) => t.categoryId === 'A');
  const tagsB = allTags.filter((t) => t.categoryId === 'B');
  const tagsC = allTags.filter((t) => t.categoryId === 'C');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    // Check for duplicate names within the same category to keep it clean
    const exists = allTags.some(
      (t) => t.name.toLowerCase() === newTagName.trim().toLowerCase() && t.categoryId === newTagCategory
    );
    if (exists) {
      alert(`在当前分类中已存在名为 "${newTagName}" 的标签！`);
      return;
    }

    onAddTag(newTagName.trim(), newTagCategory, newTagColor);
    setNewTagName('');
    setIsAdding(false);
  };

  const renderTagGroup = (tags: Tag[], category: TagCategory, categoryTitle: string, desc: string) => {
    return (
      <div className="space-y-2" id={`tag-group-${category}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-amber-950/80 dark:text-amber-100">
              {categoryTitle}
            </span>
            <span className="text-xs text-amber-800/60 dark:text-amber-400/60">({desc})</span>
          </div>
          {showCreateInline && !isAdding && (
            <button
              type="button"
              onClick={() => {
                setNewTagCategory(category);
                setIsAdding(true);
              }}
              className="text-xs flex items-center gap-1 text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              新增标签
            </button>
          )}
        </div>
        
        {tags.length === 0 ? (
          <p className="text-xs text-amber-900/40 dark:text-amber-400/40 italic py-1">暂无标签，点击右侧可新增</p>
        ) : (
          <div className="flex flex-wrap gap-2 py-1">
            {tags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              const tagStyleClass = getTagClasses(tag.categoryId, tag.color);
              
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onToggleTag(tag.id)}
                  className={`relative group flex items-center gap-1.5 transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer ${tagStyleClass} ${
                    isSelected 
                      ? 'ring-2 ring-emerald-500 ring-offset-1 dark:ring-offset-amber-950 opacity-100 scale-102' 
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  title={`点击${isSelected ? '取消' : '选择'}标签: ${tag.name}`}
                >
                  {isSelected && <Check className="w-3 h-3 flex-shrink-0" />}
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-amber-50/40 dark:bg-amber-950/10 border border-amber-900/10 dark:border-amber-100/10 rounded-xl p-4 space-y-4" id="tag-selector-container">
      {title && (
        <div className="flex items-center gap-2 border-b border-amber-900/5 dark:border-amber-100/5 pb-2">
          <TagIcon className="w-4 h-4 text-amber-800 dark:text-amber-300" />
          <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">{title}</h3>
        </div>
      )}

      {/* Tags render by category */}
      <div className="space-y-4">
        {renderTagGroup(tagsA, 'A', '宏观标签', '灵感/读书笔记/日记等大类')}
        {renderTagGroup(tagsB, 'B', '近观标签', '环境/人物/情绪描写等场景属性')}
        {renderTagGroup(tagsC, 'C', '微观标签', '悲伤/欢喜/牵手等细节要素')}
      </div>

      {/* Add New Tag Inline Panel */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-amber-950/40 border border-emerald-900/15 dark:border-emerald-500/20 p-3.5 rounded-lg space-y-3 shadow-inner motion-preset-expand">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              添加至【{newTagCategory === 'A' ? '宏观标签' : newTagCategory === 'B' ? '近观标签' : '微观标签'}】
            </span>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-amber-800/60 hover:text-amber-800 dark:text-amber-400/60 dark:hover:text-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="输入标签名称 (如: 仲夏夜, 释怀...)"
              className="w-full text-xs px-3 py-1.5 bg-amber-50/50 dark:bg-amber-950/30 border border-amber-900/15 dark:border-amber-100/15 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-amber-100"
              maxLength={20}
              required
              autoFocus
            />
          </div>

          {/* Color list selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-amber-800/70 dark:text-amber-300/70 block">选择专属色彩：</label>
            <div className="grid grid-cols-10 gap-1.5 p-1 bg-amber-50/20 dark:bg-amber-950/20 rounded">
              {AVAILABLE_COLORS.map((colorName) => {
                const style = COLOR_STYLES[colorName];
                const isSelected = newTagColor === colorName;
                return (
                  <button
                    key={colorName}
                    type="button"
                    onClick={() => setNewTagColor(colorName)}
                    className={`w-4 h-4 rounded-full ${style.badge} relative flex items-center justify-center transition-transform hover:scale-125 focus:outline-none cursor-pointer`}
                    title={colorName}
                  >
                    {isSelected && (
                      <span className="absolute w-1.5 h-1.5 rounded-full bg-white"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2.5 py-1 text-[11px] border border-amber-900/10 dark:border-amber-100/10 text-amber-800 dark:text-amber-300 rounded hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded shadow-sm cursor-pointer"
            >
              确定添加
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
