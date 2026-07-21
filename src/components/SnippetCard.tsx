import React, { useState } from 'react';
import { Snippet, Tag, TagCategory } from '../types';
import { getTagClasses } from '../data/defaultTags';
import TagSelector from './TagSelector';
import { 
  Trash2, Copy, Link as LinkIcon, Link2Off, PlusCircle, Check, Calendar, 
  CornerDownRight, ChevronRight, FileText, Edit2, X, Save
} from 'lucide-react';

interface SnippetCardProps {
  snippet: Snippet;
  allTags: Tag[];
  snippets: Snippet[];
  onDelete: (id: string) => void;
  onLinkSnippet: (fromId: string, toId: string) => void;
  onUnlinkSnippet: (fromId: string, toId: string) => void;
  onWriteLinkedSnippet: (parentId: string) => void;
  onUpdateSnippet: (id: string, updated: { title: string; content: string; tagIds: string[] }) => void;
  onAddTag: (name: string, categoryId: TagCategory, color: string) => void;
  onSelectSnippetCard?: (id: string) => void;
  isHighlighted?: boolean;
}

export default function SnippetCard({
  snippet,
  allTags,
  snippets,
  onDelete,
  onLinkSnippet,
  onUnlinkSnippet,
  onWriteLinkedSnippet,
  onUpdateSnippet,
  onAddTag,
  onSelectSnippetCard,
  isHighlighted = false,
}: SnippetCardProps) {
  // Inline editing states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(snippet.title || '');
  const [editContent, setEditContent] = useState(snippet.content);
  const [editTagIds, setEditTagIds] = useState<string[]>([]);

  // Connection states
  const [isLinking, setIsLinking] = useState(false);
  const [selectedToLinkId, setSelectedToLinkId] = useState('');
  const [copied, setCopied] = useState(false);

  // Filter tags that this snippet possesses
  const snippetTags = allTags.filter((tag) => snippet.tagIds.includes(tag.id));

  // Find linked snippets (bidirectional check)
  const linkedSnippets = snippets.filter((s) => {
    if (s.id === snippet.id) return false;
    return snippet.linkedIds.includes(s.id) || s.linkedIds.includes(snippet.id);
  });

  // Snippets available to establish a new link with (not itself, and not already linked)
  const availableToLink = snippets.filter((s) => {
    if (s.id === snippet.id) return false;
    const isAlreadyLinked = linkedSnippets.some((ls) => ls.id === s.id);
    return !isAlreadyLinked;
  });

  const handleCopy = () => {
    const textToCopy = `${snippet.title ? `《${snippet.title}》\n` : ''}${snippet.content}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedToLinkId) return;
    onLinkSnippet(snippet.id, selectedToLinkId);
    setSelectedToLinkId('');
    setIsLinking(false);
  };

  const handleUnlink = (linkedId: string) => {
    if (confirm('确认解除这两篇随笔之间的关联关系吗？这两篇随笔仍会独立保存。')) {
      onUnlinkSnippet(snippet.id, linkedId);
    }
  };

  // Start Editing
  const startEdit = () => {
    setEditTitle(snippet.title || '');
    setEditContent(snippet.content);
    setEditTagIds([...snippet.tagIds]);
    setIsEditing(true);
  };

  // Save Edit Changes
  const handleSaveEdit = () => {
    if (!editContent.trim()) {
      alert('正文内容不能为空！');
      return;
    }
    onUpdateSnippet(snippet.id, {
      title: editTitle.trim(),
      content: editContent.trim(),
      tagIds: editTagIds,
    });
    setIsEditing(false);
  };

  // Cancel Editing
  const cancelEdit = () => {
    setIsEditing(false);
  };

  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, '0')}月${String(d.getDate()).padStart(2, '0')}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div
      id={`snippet-card-${snippet.id}`}
      className={`bg-white dark:bg-zinc-900 border rounded-2xl p-6 transition-all duration-300 relative overflow-hidden ${
        isHighlighted
          ? 'ring-2 ring-amber-500 border-amber-400 shadow-lg scale-101 dark:bg-amber-950/5'
          : 'border-amber-900/10 dark:border-amber-100/10 hover:border-amber-900/20 dark:hover:border-amber-100/20 hover:shadow-md'
      }`}
    >
      {/* Visual Accent */}
      <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-200 dark:bg-amber-800"></div>

      {/* READ ONLY MODE */}
      {!isEditing ? (
        <>
          {/* Header Info */}
          <div className="flex items-center justify-between mb-4 pl-1">
            <div className="flex items-center gap-2 text-xs text-amber-900/50 dark:text-amber-400/50">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatTime(snippet.createdAt)}</span>
              <span className="text-[10px] bg-amber-50 dark:bg-zinc-800 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-900/5">ID: {snippet.id.substring(snippet.id.length - 4)}</span>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Copy Button */}
              <button
                onClick={handleCopy}
                className={`p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                  copied ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-900/50 hover:text-amber-900 dark:text-amber-400/50 dark:hover:text-amber-100'
                }`}
                title="复制正文"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Edit Button */}
              <button
                onClick={startEdit}
                className="p-1.5 rounded-lg text-amber-900/50 hover:text-amber-900 hover:bg-amber-50 dark:text-amber-400/50 dark:hover:text-amber-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="编辑随笔"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              
              {/* Delete Button */}
              <button
                onClick={() => {
                  if (confirm('确定要永久删除这篇随笔吗？其原有的关联关系也将自动解除。')) {
                    onDelete(snippet.id);
                  }
                }}
                className="p-1.5 rounded-lg text-amber-900/50 hover:text-red-600 hover:bg-red-50 dark:text-amber-400/50 dark:hover:text-red-400 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                title="删除随笔"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Title (if present) */}
          {snippet.title && (
            <h3 className="font-serif text-base font-bold text-amber-950 dark:text-amber-100 mb-3 pl-1 tracking-tight flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-800 dark:text-amber-400" />
              {snippet.title}
            </h3>
          )}

          {/* Content */}
          <div className="pl-1 mb-5">
            <p className="font-serif text-sm leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap select-text selection:bg-amber-100 dark:selection:bg-amber-900/40">
              {snippet.content}
            </p>
          </div>

          {/* Simplified tags section (Only showing tag badges without category prefixes, requirements specified) */}
          {snippetTags.length > 0 && (
            <div className="border-t border-amber-900/5 dark:border-amber-100/5 pt-4 pb-2 pl-1">
              <div className="flex flex-wrap gap-2">
                {snippetTags.map((t) => (
                  <span key={t.id} className={getTagClasses(t.categoryId, t.color)}>
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* EDITING INLINE MODE */
        <div className="space-y-4 motion-preset-expand">
          <div className="flex items-center justify-between border-b border-amber-900/5 dark:border-amber-100/5 pb-2">
            <span className="text-xs font-bold text-amber-950 dark:text-amber-100 flex items-center gap-1">
              <Edit2 className="w-3.5 h-3.5" />
              编辑随笔「{snippet.id.substring(snippet.id.length - 4)}」
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={cancelEdit}
                className="px-2.5 py-1 text-[11px] border border-amber-900/10 text-amber-800 dark:text-amber-300 dark:border-amber-100/10 rounded-lg hover:bg-amber-50 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-3 py-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Save className="w-3 h-3" />
                保存
              </button>
            </div>
          </div>

          {/* Title Input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-amber-900/70 dark:text-amber-200/70 block">
              标题 (选填)
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="添加优雅的标题..."
              className="w-full text-xs font-serif px-3 py-2 bg-amber-50/20 dark:bg-zinc-800 border border-amber-900/15 dark:border-amber-100/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 dark:text-amber-100"
            />
          </div>

          {/* Content Textarea */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-amber-900/70 dark:text-amber-200/70 block">
              内容正文 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full text-xs font-serif p-3 bg-amber-50/20 dark:bg-zinc-800 border border-amber-900/15 dark:border-amber-100/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 min-h-[120px] dark:text-amber-100 leading-relaxed"
              required
            />
          </div>

          {/* Tag Selector Integration for inline updates */}
          <TagSelector
            allTags={allTags}
            selectedTagIds={editTagIds}
            onToggleTag={(tagId) => {
              setEditTagIds((prev) =>
                prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
              );
            }}
            onAddTag={onAddTag}
            title="选择或增改此篇随笔的标签"
          />
        </div>
      )}

      {/* Display Linked Connections (Requirement 3) */}
      {!isEditing && (
        <div className="border-t border-amber-900/5 dark:border-amber-100/5 pt-4 pl-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-950/70 dark:text-amber-200/70">
              <LinkIcon className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
              <span>关联链接随笔 ({linkedSnippets.length})</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onWriteLinkedSnippet(snippet.id)}
                className="text-[10px] text-emerald-800 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                撰写关联感悟
              </button>
              <button
                onClick={() => setIsLinking(!isLinking)}
                className="text-[10px] text-amber-800 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                <LinkIcon className="w-3 h-3" />
                关联已有随笔
              </button>
            </div>
          </div>

          {/* Existing connections */}
          {linkedSnippets.length > 0 && (
            <div className="space-y-1.5 bg-amber-50/20 dark:bg-zinc-800/20 p-2.5 rounded-xl border border-amber-900/5 dark:border-amber-100/5">
              {linkedSnippets.map((ls) => {
                const displayTitle = ls.title || ls.content.split('\n')[0].substring(0, 25) + (ls.content.length > 25 ? '...' : '');
                return (
                  <div key={ls.id} className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-amber-50/50 dark:hover:bg-zinc-800/40 transition-colors group">
                    <button
                      onClick={() => onSelectSnippetCard && onSelectSnippetCard(ls.id)}
                      className="flex items-center gap-1.5 text-left text-xs text-amber-950 hover:text-amber-800 dark:text-amber-200 dark:hover:text-amber-300 font-medium transition-colors cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap"
                      title={`跳转到: ${displayTitle}`}
                    >
                      <CornerDownRight className="w-3 h-3 text-amber-800/60 dark:text-amber-400/60 flex-shrink-0" />
                      <span className="underline decoration-dotted decoration-amber-800/40 hover:decoration-amber-800 font-serif">
                        {ls.title ? `《${ls.title}》` : displayTitle}
                      </span>
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <button
                      onClick={() => handleUnlink(ls.id)}
                      className="opacity-0 group-hover:opacity-100 text-[10px] text-amber-900/40 hover:text-red-600 transition-all flex items-center gap-0.5 cursor-pointer"
                      title="解除关联"
                    >
                      <Link2Off className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Interactive Linker Form inline */}
          {isLinking && (
            <form onSubmit={handleLinkSubmit} className="bg-amber-50/50 dark:bg-zinc-800/40 p-3 rounded-xl border border-amber-900/10 dark:border-amber-100/10 space-y-2 motion-preset-expand">
              <div className="flex items-center justify-between">
                <label htmlFor={`link-select-${snippet.id}`} className="text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                  选择一个已有随笔进行双向关联：
                </label>
                <button
                  type="button"
                  onClick={() => setIsLinking(false)}
                  className="text-[10px] text-amber-900/50 hover:text-amber-900 cursor-pointer"
                >
                  取消
                </button>
              </div>

              {availableToLink.length === 0 ? (
                <p className="text-[10px] text-amber-900/40 dark:text-amber-400/40 italic py-1">暂无其他可关联的随笔。撰写更多随笔后再来吧！</p>
              ) : (
                <div className="flex gap-2">
                  <select
                    id={`link-select-${snippet.id}`}
                    value={selectedToLinkId}
                    onChange={(e) => setSelectedToLinkId(e.target.value)}
                    className="flex-1 text-[11px] px-2 py-1 bg-white dark:bg-zinc-800 border border-amber-900/15 dark:border-amber-100/15 rounded focus:outline-none dark:text-amber-100 font-serif"
                    required
                  >
                    <option value="">-- 请选择随笔 --</option>
                    {availableToLink.map((s) => {
                      const desc = s.title ? `《${s.title}》` : `${s.content.substring(0, 30)}...`;
                      return (
                        <option key={s.id} value={s.id}>
                          {desc}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="submit"
                    disabled={!selectedToLinkId}
                    className="px-2.5 py-1 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    确定关联
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
