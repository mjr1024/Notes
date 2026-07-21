import React, { useState, useEffect } from 'react';
import { Snippet, Tag, TagCategory } from '../types';
import TagSelector from './TagSelector';
import { BookOpen, Sparkles, Send, RefreshCw, Link as LinkIcon, FileText } from 'lucide-react';

interface SnippetEditorProps {
  allTags: Tag[];
  snippets: Snippet[];
  onSave: (data: { title: string; content: string; tagIds: string[]; linkedIds: string[] }) => void;
  onAddTag: (name: string, categoryId: TagCategory, color: string) => void;
  parentSnippetId?: string; // If creating a linked text, who is the parent?
  onCancelParentLink?: () => void;
}

export default function SnippetEditor({
  allTags,
  snippets,
  onSave,
  onAddTag,
  parentSnippetId,
  onCancelParentLink,
}: SnippetEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  
  const parentSnippet = parentSnippetId ? snippets.find(s => s.id === parentSnippetId) : null;

  const handleToggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onSave({
      title: title.trim(),
      content: content.trim(),
      tagIds: selectedTagIds,
      linkedIds: parentSnippetId ? [parentSnippetId] : [],
    });

    // Reset editor
    setTitle('');
    setContent('');
    setSelectedTagIds([]);
  };

  const handleClear = () => {
    if (confirm('确认清空当前输入的内容吗？')) {
      setTitle('');
      setContent('');
      setSelectedTagIds([]);
    }
  };

  // Auto-generate title from content if empty when user unfocuses or we want to help them
  const suggestTitle = () => {
    if (!title.trim() && content.trim()) {
      const firstLine = content.trim().split('\n')[0];
      const slice = firstLine.substring(0, 15);
      setTitle(slice + (firstLine.length > 15 ? '...' : ''));
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white dark:bg-zinc-900 rounded-2xl border border-amber-900/15 dark:border-amber-100/15 shadow-md overflow-hidden" id="snippet-editor-form">
      {/* Editor Header */}
      <div className="bg-gradient-to-r from-amber-50 to-amber-100/60 dark:from-zinc-800/50 dark:to-zinc-800/20 px-6 py-4 border-b border-amber-900/10 dark:border-amber-100/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-800 dark:text-amber-300" />
          <h2 className="font-serif text-lg font-bold text-amber-950 dark:text-amber-100">
            {parentSnippetId ? '撰写关联笔记 / 感悟' : '新建摘录随笔'}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-amber-800/60 dark:text-amber-400/60">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>随想随记，落笔成墨</span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Connection Notice if writing reflection */}
        {parentSnippet && (
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-900/10 dark:border-emerald-500/10 p-3 rounded-xl flex items-start justify-between gap-3 motion-preset-slide-right">
            <div className="flex gap-2.5">
              <LinkIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                  自动关联随笔：
                </p>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-400/80 line-clamp-2 italic mt-0.5">
                  「{parentSnippet.title || parentSnippet.content.substring(0, 30)}...」
                </p>
              </div>
            </div>
            {onCancelParentLink && (
              <button
                type="button"
                onClick={onCancelParentLink}
                className="text-[10px] text-emerald-800 hover:text-red-600 dark:text-emerald-400 dark:hover:text-red-400 font-medium cursor-pointer"
              >
                取消关联
              </button>
            )}
          </div>
        )}

        {/* Title Input */}
        <div className="space-y-1.5">
          <label htmlFor="snippet-title" className="text-xs font-semibold text-amber-950/80 dark:text-amber-200/80 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            标题 <span className="text-[10px] font-normal text-amber-900/50 dark:text-amber-400/50">(选填，默认截取首行)</span>
          </label>
          <input
            id="snippet-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="为这段摘录或灵感取一个优雅的标题..."
            className="w-full font-serif text-sm px-4 py-2.5 bg-amber-50/20 dark:bg-zinc-800/40 border border-amber-900/15 dark:border-amber-100/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 dark:text-amber-50"
            maxLength={100}
          />
        </div>

        {/* Content TextArea */}
        <div className="space-y-1.5">
          <label htmlFor="snippet-content" className="text-xs font-semibold text-amber-950/80 dark:text-amber-200/80">
            内容正文 <span className="text-red-500">*</span>
          </label>
          <textarea
            id="snippet-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={suggestTitle}
            placeholder="随时输入、粘贴在这里。支持多行段落，保留所有的排版格式..."
            className="w-full font-serif text-sm min-h-[160px] max-h-[400px] p-4 bg-amber-50/20 dark:bg-zinc-800/40 border border-amber-900/15 dark:border-amber-100/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 dark:text-amber-50 leading-relaxed"
            required
          />
        </div>

        {/* Tag Selector Integration */}
        <TagSelector
          allTags={allTags}
          selectedTagIds={selectedTagIds}
          onToggleTag={handleToggleTag}
          onAddTag={onAddTag}
          title="选择或新增标记标签"
        />

        {/* Form Actions */}
        <div className="flex items-center justify-between border-t border-amber-900/5 dark:border-amber-100/5 pt-4">
          <span className="text-xs text-amber-900/50 dark:text-amber-400/50">
            字数: {content.length} 字
          </span>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2 text-xs border border-amber-900/10 dark:border-amber-100/10 text-amber-800 dark:text-amber-300 rounded-xl hover:bg-amber-50 dark:hover:bg-zinc-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              清空
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="px-5 py-2 text-xs font-semibold bg-amber-800 hover:bg-amber-900 text-white dark:bg-amber-700 dark:hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {parentSnippetId ? '保存并链接' : '保存随笔'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
