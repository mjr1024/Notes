import React, { useState, useEffect, useRef } from 'react';
import { Snippet, Tag, TagCategory } from './types';
import { DEFAULT_TAGS } from './data/defaultTags';
import SnippetEditor from './components/SnippetEditor';
import SnippetCard from './components/SnippetCard';
import SearchFilter from './components/SearchFilter';
import { AnimatePresence, motion } from 'motion/react';
import { 
  BookMarked, Download, Upload, RotateCcw, PenTool, Sparkles, 
  HelpCircle, Flame, CheckCircle2, ListFilter, AlertCircle,
  BookOpen, Compass, ShieldAlert, Check, X, FileText, ArrowLeft, ArrowRight, Settings, FolderGit2
} from 'lucide-react';

const LOCAL_STORAGE_KEY_SNIPPETS = 'inknotes_snippets';
const LOCAL_STORAGE_KEY_TAGS = 'inknotes_tags';

// Pre-populated templates to showcase excellent functionality out of the box
const ONBOARDING_SNIPPETS: Snippet[] = [
  {
    id: 's-1',
    title: '兰亭集序·俯仰一世',
    content: '夫人之相与，俯仰一世。或取诸怀抱，悟言一室之内；或因寄所托，放浪形骸之外。虽趣舍万殊，静躁不同，当其欣于所遇，暂得于己，快然自足，不知老之将至。',
    createdAt: Date.now() - 3600000 * 5, // 5 hours ago
    tagIds: ['a-3', 'b-3', 'a-6', 'c-2'], // 好词好句, 情绪描写, 生活感悟, 欢喜
    linkedIds: ['s-2'] // Linked to reflection below
  },
  {
    id: 's-2',
    title: '读《兰亭集序》随感',
    content: '王羲之在兰亭欢聚中，突然感悟到韶华易逝、死生亦大。虽相隔千古，人类面对“逝去”的悲悯却是完全相通的。正如他所说，后之视今亦犹今之视昔，令人怅惘又觉释怀。',
    createdAt: Date.now() - 3600000 * 4, // 4 hours ago
    tagIds: ['a-2', 'b-6', 'c-1'], // 读书笔记, 哲理思考, 悲伤
    linkedIds: ['s-1']
  },
  {
    id: 's-3',
    title: '盛夏的午后骤雨',
    content: '骤雨忽至，打在密密麻麻的梧桐叶上，沙沙作响。窗外的空气混杂着滚烫泥土的腥气与青草的甘甜，柏油路面升腾起一阵薄薄的白烟，随即被迎面刮来的穿堂风席卷而去。',
    createdAt: Date.now() - 3600000 * 24, // 1 day ago
    tagIds: ['a-1', 'b-1', 'c-6'], // 灵感瞬间, 环境描写, 自然风光
    linkedIds: []
  },
  {
    id: 's-4',
    title: '海浪的叹息',
    content: '层层叠叠的蔚蓝波涛撞击在嶙峋礁石上，化作千千万万朵转瞬即逝的白色泡沫。风中裹挟着海洋特有的潮湿咸涩，不知疲倦地呼啸过空旷的海滩，仿佛一声跨越千万年的低沉叹息。',
    createdAt: Date.now() - 3600000 * 48, // 2 days ago
    tagIds: ['a-3', 'b-1', 'c-1'], // 好词好句, 环境描写, 悲伤
    linkedIds: []
  },
  {
    id: 's-5',
    title: '晨曦中的古镇',
    content: '晨雾尚未散尽，石板路上还残留着昨夜露水折射的微光。两旁斑驳的木质阁楼在清晨的静谧中渐渐苏醒，青砖黛瓦间偶有几缕炊烟升起，伴着远处寺庙清幽的钟声，化作水墨画中的淡淡一笔。',
    createdAt: Date.now() - 3600000 * 72, // 3 days ago
    tagIds: ['a-1', 'b-1', 'c-2'], // 灵感瞬间, 环境描写, 欢喜
    linkedIds: []
  }
];

export default function App() {
  // State Initialization
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  
  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'daily' | 'workspace' | 'library' | 'manager'>('daily');

  // Search Filter state (used in library tab)
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedFilterTagIds, setSelectedFilterTagIds] = useState<string[]>([]);
  
  // Editor support states
  const [parentSnippetId, setParentSnippetId] = useState<string | undefined>(undefined);
  const [highlightedSnippetId, setHighlightedSnippetId] = useState<string | null>(null);

  // Daily Reading Mode state
  const [dailyFilterMacroTagId, setDailyFilterMacroTagId] = useState<string>('all');
  const [dailyIsRandomMode, setDailyIsRandomMode] = useState<boolean>(false);
  const [dailySelectedIndex, setDailySelectedIndex] = useState<number>(0);
  const [dailyRandomSnippetId, setDailyRandomSnippetId] = useState<string>('');

  // Advanced Export Modal state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportSelectedTagIds, setExportSelectedTagIds] = useState<string[]>([]);
  const [exportFormat, setExportFormat] = useState<'json' | 'markdown'>('json');
  
  // File upload refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const workspaceSectionRef = useRef<HTMLDivElement>(null);

  // Load from local storage
  useEffect(() => {
    const savedSnippets = localStorage.getItem(LOCAL_STORAGE_KEY_SNIPPETS);
    const savedTags = localStorage.getItem(LOCAL_STORAGE_KEY_TAGS);

    if (savedSnippets) {
      try {
        setSnippets(JSON.parse(savedSnippets));
      } catch (e) {
        console.error('Error parsing saved snippets, using default ones', e);
        setSnippets(ONBOARDING_SNIPPETS);
      }
    } else {
      setSnippets(ONBOARDING_SNIPPETS);
    }

    if (savedTags) {
      try {
        setTags(JSON.parse(savedTags));
      } catch (e) {
        console.error('Error parsing saved tags, using default ones', e);
        setTags(DEFAULT_TAGS);
      }
    } else {
      setTags(DEFAULT_TAGS);
    }
  }, []);

  // Save to local storage on change
  const saveSnippetsToStorage = (newSnippets: Snippet[]) => {
    setSnippets(newSnippets);
    localStorage.setItem(LOCAL_STORAGE_KEY_SNIPPETS, JSON.stringify(newSnippets));
  };

  const saveTagsToStorage = (newTags: Tag[]) => {
    setTags(newTags);
    localStorage.setItem(LOCAL_STORAGE_KEY_TAGS, JSON.stringify(newTags));
  };

  // Tag creation
  const handleAddTag = (name: string, categoryId: TagCategory, color: string) => {
    const newTag: Tag = {
      id: `tag-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      categoryId,
      color,
    };
    const updated = [...tags, newTag];
    saveTagsToStorage(updated);
  };

  // Snippet creation / saving
  const handleSaveSnippet = (data: { title: string; content: string; tagIds: string[]; linkedIds: string[] }) => {
    const newSnippetId = `snippet-${Date.now()}`;
    const newSnippet: Snippet = {
      id: newSnippetId,
      title: data.title || undefined,
      content: data.content,
      createdAt: Date.now(),
      tagIds: data.tagIds,
      linkedIds: data.linkedIds,
    };

    const updatedSnippets = [newSnippet, ...snippets];

    // Bidirectional linking
    if (parentSnippetId) {
      const parentIndex = updatedSnippets.findIndex((s) => s.id === parentSnippetId);
      if (parentIndex !== -1) {
        const parent = updatedSnippets[parentIndex];
        const updatedParentLinked = [...(parent.linkedIds || [])];
        if (!updatedParentLinked.includes(newSnippetId)) {
          updatedParentLinked.push(newSnippetId);
        }
        updatedSnippets[parentIndex] = {
          ...parent,
          linkedIds: updatedParentLinked,
        };
      }
    }

    saveSnippetsToStorage(updatedSnippets);
    setParentSnippetId(undefined); // Clear active linking

    // Redirect to the library tab and highlight the newly added snippet card
    setActiveTab('library');
    setTimeout(() => {
      const element = document.getElementById(`snippet-card-${newSnippetId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedSnippetId(newSnippetId);
        setTimeout(() => setHighlightedSnippetId(null), 3000);
      }
    }, 150);
  };

  // Update an existing snippet
  const handleUpdateSnippet = (id: string, updated: { title: string; content: string; tagIds: string[] }) => {
    const updatedSnippets = snippets.map((s) => {
      if (s.id === id) {
        return {
          ...s,
          title: updated.title || undefined,
          content: updated.content,
          tagIds: updated.tagIds,
        };
      }
      return s;
    });
    saveSnippetsToStorage(updatedSnippets);
  };

  // Deleting a snippet
  const handleDeleteSnippet = (id: string) => {
    const filtered = snippets.filter((s) => s.id !== id);
    // Remove linkages
    const fullyUnlinked = filtered.map((s) => ({
      ...s,
      linkedIds: (s.linkedIds || []).filter((linkId) => linkId !== id),
    }));

    saveSnippetsToStorage(fullyUnlinked);

    if (parentSnippetId === id) {
      setParentSnippetId(undefined);
    }
  };

  // Creating a link between two existing snippets
  const handleLinkSnippet = (fromId: string, toId: string) => {
    const updated = snippets.map((s) => {
      if (s.id === fromId) {
        const linked = [...(s.linkedIds || [])];
        if (!linked.includes(toId)) linked.push(toId);
        return { ...s, linkedIds: linked };
      }
      if (s.id === toId) {
        const linked = [...(s.linkedIds || [])];
        if (!linked.includes(fromId)) linked.push(fromId);
        return { ...s, linkedIds: linked };
      }
      return s;
    });
    saveSnippetsToStorage(updated);
  };

  // Unlinking two snippets
  const handleUnlinkSnippet = (fromId: string, toId: string) => {
    const updated = snippets.map((s) => {
      if (s.id === fromId) {
        return { ...s, linkedIds: (s.linkedIds || []).filter((id) => id !== toId) };
      }
      if (s.id === toId) {
        return { ...s, linkedIds: (s.linkedIds || []).filter((id) => id !== fromId) };
      }
      return s;
    });
    saveSnippetsToStorage(updated);
  };

  // Clicking "Write reflection & link" on a card
  const handleWriteLinkedSnippet = (parentId: string) => {
    setParentSnippetId(parentId);
    setActiveTab('workspace');
  };

  // Clicking on a linked snippet's title to focus/scroll to it
  const handleSelectSnippetCard = (id: string) => {
    setActiveTab('library');
    setTimeout(() => {
      const cardElement = document.getElementById(`snippet-card-${id}`);
      if (cardElement) {
        cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedSnippetId(id);
        setTimeout(() => setHighlightedSnippetId(null), 3000);
      } else {
        alert('抱歉，该关联随笔不在当前的筛选视图中，请先清除分类检索再跳转。');
      }
    }, 150);
  };

  // Toggle filtering tag
  const handleToggleFilterTag = (tagId: string) => {
    setSelectedFilterTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchKeyword('');
    setSelectedFilterTagIds([]);
  };

  // Filter list for the Library Tab
  const filteredSnippets = snippets.filter((snippet) => {
    const query = searchKeyword.toLowerCase().trim();
    const textMatch = !query || 
      snippet.content.toLowerCase().includes(query) ||
      (snippet.title && snippet.title.toLowerCase().includes(query));

    const tagMatch = selectedFilterTagIds.length === 0 || 
      selectedFilterTagIds.every((tId) => snippet.tagIds.includes(tId));

    return textMatch && tagMatch;
  });

  // Daily Reading logic
  const macroTags = tags.filter(t => t.categoryId === 'A');
  const dailyEligibleSnippets = snippets.filter((snippet) => {
    if (dailyFilterMacroTagId === 'all') return true;
    return snippet.tagIds.includes(dailyFilterMacroTagId);
  });

  // Handle Pick Random Piece
  const pickRandomSnippet = () => {
    if (snippets.length === 0) return;
    const randomIndex = Math.floor(Math.random() * snippets.length);
    const selected = snippets[randomIndex];
    setDailyRandomSnippetId(selected.id);
  };

  useEffect(() => {
    if (dailyIsRandomMode) {
      pickRandomSnippet();
    } else {
      setDailySelectedIndex(0);
    }
  }, [dailyIsRandomMode, dailyFilterMacroTagId, snippets]);

  const activeDailySnippet = dailyIsRandomMode 
    ? snippets.find(s => s.id === dailyRandomSnippetId) || snippets[0]
    : dailyEligibleSnippets[dailySelectedIndex];

  // Reset database state
  const handleResetToPresets = () => {
    if (confirm('确认要重置所有数据吗？您自定义的全部随笔和标签都将被清除，并恢复初始内置模板。建议提前进行备份导出！')) {
      saveSnippetsToStorage(ONBOARDING_SNIPPETS);
      saveTagsToStorage(DEFAULT_TAGS);
      setSearchKeyword('');
      setSelectedFilterTagIds([]);
      setDailyFilterMacroTagId('all');
      setParentSnippetId(undefined);
      setActiveTab('daily');
    }
  };

  // Open Export Drawer/Modal
  const openExportModal = () => {
    setExportSelectedTagIds([]);
    setExportFormat('json');
    setIsExportModalOpen(true);
  };

  // Handle Multi-tag Export Execution (Requirement 4)
  const handleExecuteExport = () => {
    if (snippets.length === 0) {
      alert('暂无任何随笔，无法导出！');
      return;
    }

    // Filter snippets that match ANY of the selected tags (if tags are selected).
    // If no tags are selected, warn the user, or let them choose to export everything.
    let snippetsToExport = snippets;
    if (exportSelectedTagIds.length > 0) {
      snippetsToExport = snippets.filter(s => 
        exportSelectedTagIds.some(tagId => s.tagIds.includes(tagId))
      );
    } else {
      const confirmAll = confirm('您没有选择任何过滤标签，将默认导出全库随笔。是否继续？');
      if (!confirmAll) return;
    }

    if (snippetsToExport.length === 0) {
      alert('没有匹配选定标签的随笔，请重新选择！');
      return;
    }

    const matchedTags = tags.filter(t => 
      exportSelectedTagIds.includes(t.id) || 
      snippetsToExport.some(s => s.tagIds.includes(t.id))
    );

    if (exportFormat === 'json') {
      // Export as structured JSON backup
      const dataStr = JSON.stringify({ snippets: snippetsToExport, tags: matchedTags }, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const fileName = `inknotes-filtered-${new Date().toISOString().slice(0,10)}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', fileName);
      linkElement.click();
    } else {
      // Export as beautiful, cohesive Markdown document (.md)
      let mdContent = `# 墨源随笔 · 导出文本合集\n`;
      mdContent += `导出时间: ${new Date().toLocaleDateString('zh-CN')}\n`;
      mdContent += `过滤标签: ${exportSelectedTagIds.length > 0 ? tags.filter(t => exportSelectedTagIds.includes(t.id)).map(t => t.name).join('、') : '无 (全库导出)'}\n`;
      mdContent += `共计篇数: ${snippetsToExport.length} 篇\n\n`;
      mdContent += `=========================================\n\n`;

      snippetsToExport.forEach((s, idx) => {
        mdContent += `## 【${idx + 1}】${s.title ? `《${s.title}》` : `随笔（ID: ${s.id.slice(-4)}）`}\n`;
        mdContent += `*记录日期*: ${new Date(s.createdAt).toLocaleString('zh-CN')}\n`;
        
        const sTags = tags.filter(t => s.tagIds.includes(t.id)).map(t => `#${t.name}`).join(' ');
        if (sTags) {
          mdContent += `*标签*: ${sTags}\n`;
        }
        
        mdContent += `\n${s.content}\n\n`;

        // If there are linked snippets in the current export, list them as cross-references
        const linksInExport = s.linkedIds.filter(lId => snippetsToExport.some(ex => ex.id === lId));
        if (linksInExport.length > 0) {
          mdContent += `*关联引用*: `;
          const refTitles = linksInExport.map(lId => {
            const found = snippetsToExport.find(ex => ex.id === lId);
            return found ? (found.title ? `《${found.title}》` : `ID:${found.id.slice(-4)}`) : '';
          }).filter(Boolean);
          mdContent += `${refTitles.join('，')}\n`;
        }

        mdContent += `\n-----------------------------------------\n\n`;
      });

      const dataUri = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(mdContent);
      const fileName = `inknotes-reading-book-${new Date().toISOString().slice(0,10)}.md`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', fileName);
      linkElement.click();
    }

    setIsExportModalOpen(false);
  };

  // Import from JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedData.snippets) && Array.isArray(importedData.tags)) {
          if (confirm(`成功解析备份文件！\n包含：${importedData.snippets.length} 篇随笔和 ${importedData.tags.length} 个标签。\n选择【确定】覆盖当前数据，选择【取消】将新增内容并入已有库。`)) {
            saveSnippetsToStorage(importedData.snippets);
            saveTagsToStorage(importedData.tags);
          } else {
            const mergedTags = [...tags];
            importedData.tags.forEach((it: Tag) => {
              if (!mergedTags.some(t => t.id === it.id || (t.name === it.name && t.categoryId === it.categoryId))) {
                mergedTags.push(it);
              }
            });

            const mergedSnippets = [...snippets];
            importedData.snippets.forEach((is: Snippet) => {
              if (!mergedSnippets.some(s => s.id === is.id)) {
                mergedSnippets.push(is);
              }
            });

            saveTagsToStorage(mergedTags);
            saveSnippetsToStorage(mergedSnippets);
          }
          alert('数据导入并更新完成！');
          setActiveTab('library');
        } else {
          alert('导入失败：JSON 格式不符合备份规范，必须包含 snippets 和 tags 数组。');
        }
      } catch (err) {
        alert('解析文件失败，请确保您上传的是合法的 .json 备份文件。');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const toggleExportTag = (id: string) => {
    setExportSelectedTagIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Stats calculation
  const totalStats = {
    snippets: snippets.length,
    links: snippets.reduce((acc, s) => acc + (s.linkedIds?.length || 0), 0) / 2,
    tags: tags.length,
    macroCount: tags.filter(t => t.categoryId === 'A').length,
    mesoCount: tags.filter(t => t.categoryId === 'B').length,
    microCount: tags.filter(t => t.categoryId === 'C').length
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-[#121110] text-zinc-800 dark:text-zinc-200 selection:bg-amber-100 dark:selection:bg-amber-900/30 transition-colors duration-200" id="app-root-container">
      {/* Visual background textures */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.2px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10 sm:px-6 lg:px-8">
        
        {/* TOP HEADER */}
        <header className="border-b border-amber-900/10 dark:border-amber-100/10 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-amber-800 dark:bg-amber-700 text-amber-50 shadow-md">
                <BookMarked className="w-6 h-6" />
              </span>
              <div>
                <h1 className="font-serif text-3xl font-extrabold tracking-tight text-amber-950 dark:text-amber-50">
                  墨源随笔
                </h1>
                <p className="text-xs text-amber-900/60 dark:text-amber-400/60 font-serif italic">
                  —— 宏观文体 · 近观属性 · 微观情绪的关联思想抽屉
                </p>
              </div>
            </div>
          </div>

          {/* Quick Statistics Summary */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center bg-amber-50/60 dark:bg-zinc-900/40 border border-amber-900/10 dark:border-amber-100/10 rounded-2xl px-4 py-2 text-xs text-amber-950/80 dark:text-amber-200">
              <Flame className="w-4 h-4 text-amber-700 dark:text-amber-400 mr-2" />
              <span>
                笔耕: <strong>{totalStats.snippets}</strong> 篇 · 
                连理: <strong>{Math.floor(totalStats.links)}</strong> 条 · 
                标签: <strong>{totalStats.tags}</strong> 个
              </span>
            </div>
            
            <button
              onClick={openExportModal}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-sm flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>多标签过滤导出</span>
            </button>
          </div>
        </header>

        {/* MODULAR PAGE TABS (Requirement 3) */}
        <div className="flex border-b border-amber-900/10 dark:border-amber-100/10 mb-8 overflow-x-auto gap-2 p-1 bg-amber-900/5 dark:bg-amber-100/5 rounded-2xl">
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === 'daily'
                ? 'bg-white dark:bg-zinc-900 text-amber-900 dark:text-amber-100 shadow-sm border border-amber-900/10 dark:border-amber-100/10'
                : 'text-amber-900/60 hover:text-amber-900 dark:text-amber-400/60 dark:hover:text-amber-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>每日品读 (主界面)</span>
          </button>

          <button
            onClick={() => setActiveTab('workspace')}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === 'workspace'
                ? 'bg-white dark:bg-zinc-900 text-amber-900 dark:text-amber-100 shadow-sm border border-amber-900/10 dark:border-amber-100/10'
                : 'text-amber-900/60 hover:text-amber-900 dark:text-amber-400/60 dark:hover:text-amber-100'
            }`}
          >
            <PenTool className="w-4 h-4" />
            <span>墨源工作台 (撰写)</span>
            {parentSnippetId && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="有待链接的母笔" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === 'library'
                ? 'bg-white dark:bg-zinc-900 text-amber-900 dark:text-amber-100 shadow-sm border border-amber-900/10 dark:border-amber-100/10'
                : 'text-amber-900/60 hover:text-amber-900 dark:text-amber-400/60 dark:hover:text-amber-100'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>博古藏书阁 (索引)</span>
          </button>

          <button
            onClick={() => setActiveTab('manager')}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === 'manager'
                ? 'bg-white dark:bg-zinc-900 text-amber-900 dark:text-amber-100 shadow-sm border border-amber-900/10 dark:border-amber-100/10'
                : 'text-amber-900/60 hover:text-amber-900 dark:text-amber-400/60 dark:hover:text-amber-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>行囊系统 (维护)</span>
          </button>
        </div>

        {/* 1. TAB: DAILY READER / SHOWCASE ("主界面显示某一类型文本...") */}
        {activeTab === 'daily' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white dark:bg-zinc-900 border border-amber-900/10 dark:border-amber-100/10 p-6 rounded-3xl shadow-sm space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 dark:opacity-10 pointer-events-none">
                <BookOpen className="w-48 h-48 text-amber-900 dark:text-amber-100" />
              </div>

              {/* Display Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-900/5 dark:border-amber-100/5 pb-4">
                <div className="space-y-1">
                  <h2 className="font-serif text-lg font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-800 dark:text-amber-300" />
                    主界面 · 随心阅览
                  </h2>
                  <p className="text-xs text-amber-900/50 dark:text-amber-400/50">
                    筛选宏观大类，或选择全库随机展现，感受跨越思想的碰撞。
                  </p>
                </div>

                {/* Configuration Panel */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Random Mode Toggle (Requirement 3: "也可设置选择随机类型随机文本显示") */}
                  <div className="flex items-center gap-2 bg-amber-50/60 dark:bg-zinc-800/60 px-3 py-1.5 rounded-xl border border-amber-900/10 dark:border-amber-100/10 text-xs">
                    <label htmlFor="random-mode-toggle" className="font-bold text-amber-950 dark:text-amber-100 cursor-pointer">
                      🎰 全库随机展现
                    </label>
                    <input
                      id="random-mode-toggle"
                      type="checkbox"
                      checked={dailyIsRandomMode}
                      onChange={(e) => setDailyIsRandomMode(e.target.checked)}
                      className="w-4 h-4 text-amber-700 bg-amber-100 rounded border-amber-300 focus:ring-amber-500 accent-amber-700 cursor-pointer"
                    />
                  </div>

                  {/* Category dropdown (disabled in random mode) */}
                  {!dailyIsRandomMode && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-amber-900/60 dark:text-amber-400/60 font-medium">指定宏观类型：</span>
                      <select
                        value={dailyFilterMacroTagId}
                        onChange={(e) => {
                          setDailyFilterMacroTagId(e.target.value);
                          setDailySelectedIndex(0);
                        }}
                        className="text-xs bg-amber-50/50 dark:bg-zinc-800 border border-amber-900/15 dark:border-amber-100/15 px-3 py-1.5 rounded-xl dark:text-amber-100 focus:outline-none"
                      >
                        <option value="all">显示全部类型</option>
                        {macroTags.map((tag) => (
                          <option key={tag.id} value={tag.id}>
                            {tag.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Next Random Piece button if random mode is on */}
                  {dailyIsRandomMode && (
                    <button
                      onClick={pickRandomSnippet}
                      className="px-3.5 py-1.5 bg-amber-800 hover:bg-amber-950 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>换一篇</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Main reading arena */}
              {snippets.length === 0 ? (
                <div className="py-12 text-center text-amber-900/40 dark:text-amber-400/40 space-y-3">
                  <PenTool className="w-10 h-10 mx-auto" />
                  <p className="text-sm font-serif">您的墨源随笔库尚无内容，请先前往“工作台”撰写你的第一篇感悟。</p>
                </div>
              ) : !dailyIsRandomMode && dailyEligibleSnippets.length === 0 ? (
                <div className="py-12 text-center text-amber-900/40 dark:text-amber-400/40 space-y-3">
                  <AlertCircle className="w-10 h-10 mx-auto" />
                  <p className="text-sm font-serif">当前选定的宏观大类标签下，暂无可用品读随笔。</p>
                  <button
                    onClick={() => setDailyFilterMacroTagId('all')}
                    className="text-xs text-amber-800 underline hover:text-amber-950 font-bold"
                  >
                    查看全部
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Single Big Aesthetic Focus Box */}
                  <div className="bg-[#fcfbfa] dark:bg-[#1a1918] rounded-2xl border border-amber-950/5 dark:border-amber-100/5 p-1">
                    <SnippetCard
                      snippet={activeDailySnippet}
                      allTags={tags}
                      snippets={snippets}
                      onDelete={handleDeleteSnippet}
                      onLinkSnippet={handleLinkSnippet}
                      onUnlinkSnippet={handleUnlinkSnippet}
                      onWriteLinkedSnippet={handleWriteLinkedSnippet}
                      onUpdateSnippet={handleUpdateSnippet}
                      onAddTag={handleAddTag}
                      onSelectSnippetCard={handleSelectSnippetCard}
                    />
                  </div>

                  {/* Navigation Footer for index showcase mode */}
                  {!dailyIsRandomMode && dailyEligibleSnippets.length > 1 && (
                    <div className="flex items-center justify-between border-t border-amber-900/5 dark:border-amber-100/5 pt-4">
                      <button
                        onClick={() => setDailySelectedIndex(prev => (prev - 1 + dailyEligibleSnippets.length) % dailyEligibleSnippets.length)}
                        className="px-3 py-1.5 border border-amber-900/10 hover:bg-amber-50 dark:border-amber-100/10 dark:hover:bg-zinc-800 rounded-xl text-xs font-semibold flex items-center gap-1 text-amber-900 dark:text-amber-200 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>上一篇</span>
                      </button>

                      <span className="text-xs font-serif text-amber-900/50 dark:text-amber-400/50">
                        第 {dailySelectedIndex + 1} / {dailyEligibleSnippets.length} 篇
                      </span>

                      <button
                        onClick={() => setDailySelectedIndex(prev => (prev + 1) % dailyEligibleSnippets.length)}
                        className="px-3 py-1.5 border border-amber-900/10 hover:bg-amber-50 dark:border-amber-100/10 dark:hover:bg-zinc-800 rounded-xl text-xs font-semibold flex items-center gap-1 text-amber-900 dark:text-amber-200 cursor-pointer"
                      >
                        <span>下一篇</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* 2. TAB: WORKSPACE / CREATOR (SnippetEditor) */}
        {activeTab === 'workspace' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            ref={workspaceSectionRef}
            className="space-y-6 max-w-4xl mx-auto"
          >
            <div className="bg-white dark:bg-zinc-900 border border-amber-900/10 dark:border-amber-100/10 p-6 rounded-3xl shadow-sm space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                  <PenTool className="w-5 h-5 text-amber-800 dark:text-amber-300" />
                  墨源创作沙龙
                </h2>
                <p className="text-xs text-amber-900/50 dark:text-amber-400/50">
                  写下稍纵即逝的灵感、读书摘录、或情绪点滴。支持多级标签关联和母本关联。
                </p>
              </div>

              <SnippetEditor
                allTags={tags}
                snippets={snippets}
                onSave={handleSaveSnippet}
                onAddTag={handleAddTag}
                parentSnippetId={parentSnippetId}
                onCancelParentLink={() => setParentSnippetId(undefined)}
              />
            </div>
          </motion.div>
        )}

        {/* 3. TAB: LIBRARY GALLERY / COMPREHENSIVE FILTER INDEX */}
        {activeTab === 'library' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Sidebar filter column */}
            <aside className="lg:col-span-4 space-y-6">
              <SearchFilter
                allTags={tags}
                selectedTagIds={selectedFilterTagIds}
                keyword={searchKeyword}
                onKeywordChange={setSearchKeyword}
                onToggleTag={handleToggleFilterTag}
                onClearFilters={handleClearFilters}
                snippetsCount={snippets.length}
                filteredCount={filteredSnippets.length}
              />

              {/* Tips */}
              <div className="bg-amber-50/40 dark:bg-zinc-900/30 border border-amber-900/5 dark:border-amber-100/5 rounded-2xl p-5 space-y-2">
                <h4 className="font-serif text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-800 dark:text-amber-300" />
                  三分类精细化检索说明
                </h4>
                <ul className="text-xs space-y-1.5 text-amber-900/70 dark:text-amber-400/70 leading-relaxed list-decimal list-inside">
                  <li><strong className="text-amber-950 dark:text-amber-100">① 宏观标签</strong>: 对应读书笔记、日记等主体文风。</li>
                  <li><strong className="text-amber-950 dark:text-amber-100">② 近观标签</strong>: 对应环境、场景描写或叙事手段。</li>
                  <li><strong className="text-amber-950 dark:text-amber-100">③ 微观标签</strong>: 对应悲喜、牵手等具体细节或情绪。</li>
                  <li className="text-emerald-800 dark:text-emerald-400">检索采取【交集匹配】，多选后仅展示同时含有这些标签的随笔。</li>
                </ul>
              </div>
            </aside>

            {/* Snippet stream feeds */}
            <main className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between border-b border-amber-900/5 dark:border-amber-100/5 pb-2">
                <div className="flex items-center gap-2">
                  <ListFilter className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                  <h3 className="font-serif text-sm font-bold text-amber-950 dark:text-amber-100">
                    {selectedFilterTagIds.length > 0 || searchKeyword ? '筛选结果随笔' : '博古藏书阁全部内容'}
                  </h3>
                </div>
                <span className="text-xs text-amber-900/50 dark:text-amber-400/50">
                  展示 {filteredSnippets.length} / {snippets.length} 篇
                </span>
              </div>

              {filteredSnippets.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-amber-900/5 dark:border-amber-100/5 rounded-2xl p-12 text-center space-y-4">
                  <div className="text-amber-900/30 dark:text-amber-100/20 flex justify-center">
                    <PenTool className="w-12 h-12 stroke-1" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-amber-950 dark:text-amber-100">未找到匹配的随笔</p>
                    <p className="text-xs text-amber-900/50 dark:text-amber-400/50 max-w-sm mx-auto">
                      请尝试清空关键字、取消选定标签过滤，或者转到“工作台”撰写你的第一篇好词好句。
                    </p>
                  </div>
                  {(searchKeyword || selectedFilterTagIds.length > 0) && (
                    <button
                      onClick={handleClearFilters}
                      className="px-4 py-2 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-zinc-800 dark:text-amber-200 rounded-xl transition-all border border-amber-900/10 cursor-pointer"
                    >
                      重置所有筛选条件
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6" id="snippets-feed-list">
                  <AnimatePresence mode="popLayout">
                    {filteredSnippets.map((snippet) => (
                      <motion.div
                        key={snippet.id}
                        layout="position"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                      >
                        <SnippetCard
                          snippet={snippet}
                          allTags={tags}
                          snippets={snippets}
                          onDelete={handleDeleteSnippet}
                          onLinkSnippet={handleLinkSnippet}
                          onUnlinkSnippet={handleUnlinkSnippet}
                          onWriteLinkedSnippet={handleWriteLinkedSnippet}
                          onUpdateSnippet={handleUpdateSnippet}
                          onAddTag={handleAddTag}
                          onSelectSnippetCard={handleSelectSnippetCard}
                          isHighlighted={highlightedSnippetId === snippet.id}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </main>
          </motion.div>
        )}

        {/* 4. TAB: SYSTEM SETTINGS AND DATA MAINTENANCE */}
        {activeTab === 'manager' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 max-w-4xl mx-auto"
          >
            <div className="bg-white dark:bg-zinc-900 border border-amber-900/10 dark:border-amber-100/10 p-6 rounded-3xl shadow-sm space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-amber-800 dark:text-amber-300" />
                  行囊系统 · 随笔库整体维护
                </h2>
                <p className="text-xs text-amber-900/50 dark:text-amber-400/50">
                  备份随笔数据库，或重置系统环境状态，保持写作空间井然有序。
                </p>
              </div>

              {/* Tag statistics panels */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="bg-amber-50/30 dark:bg-zinc-800/20 p-4 rounded-2xl border border-amber-900/5 text-center">
                  <span className="text-[10px] text-amber-900/50 dark:text-amber-400/50 font-bold uppercase block mb-1">宏观标签数量</span>
                  <strong className="text-xl font-serif text-amber-950 dark:text-amber-100">{totalStats.macroCount} 个</strong>
                </div>
                <div className="bg-amber-50/30 dark:bg-zinc-800/20 p-4 rounded-2xl border border-amber-900/5 text-center">
                  <span className="text-[10px] text-amber-900/50 dark:text-amber-400/50 font-bold uppercase block mb-1">近观标签数量</span>
                  <strong className="text-xl font-serif text-amber-950 dark:text-amber-100">{totalStats.mesoCount} 个</strong>
                </div>
                <div className="bg-amber-50/30 dark:bg-zinc-800/20 p-4 rounded-2xl border border-amber-900/5 text-center">
                  <span className="text-[10px] text-amber-900/50 dark:text-amber-400/50 font-bold uppercase block mb-1">微观标签数量</span>
                  <strong className="text-xl font-serif text-amber-950 dark:text-amber-100">{totalStats.microCount} 个</strong>
                </div>
              </div>

              {/* Maintenance Tools */}
              <div className="space-y-4 pt-4 border-t border-amber-900/5 dark:border-amber-100/5">
                <h3 className="text-xs font-bold text-amber-950 dark:text-amber-100 uppercase tracking-wider">数据归档与重置工具</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Backup / Restore Box */}
                  <div className="p-4 rounded-2xl border border-amber-900/5 bg-amber-50/10 dark:bg-zinc-800/10 space-y-3">
                    <h4 className="text-xs font-bold text-amber-950 dark:text-amber-100">随笔备份恢复 (无损导入/导出)</h4>
                    <p className="text-[11px] text-amber-900/60 dark:text-amber-400/60 leading-relaxed">
                      将随笔正文、所有多级标签分类及彼此之间的关联关系导出为一个安全的 JSON 文件。
                    </p>
                    
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={openExportModal}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>高级多标签导出</span>
                      </button>

                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImportJSON}
                        accept=".json"
                        className="hidden"
                      />
                      <button
                        onClick={triggerFileInput}
                        className="px-3 py-1.5 border border-amber-900/10 hover:bg-amber-50 dark:border-amber-100/10 dark:hover:bg-zinc-800 text-amber-900 dark:text-amber-200 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>恢复导入库备份</span>
                      </button>
                    </div>
                  </div>

                  {/* Reset Box */}
                  <div className="p-4 rounded-2xl border border-red-900/10 bg-red-50/5 dark:bg-red-950/5 space-y-3">
                    <h4 className="text-xs font-bold text-red-700 dark:text-red-400">重置数据库 (敏感操作)</h4>
                    <p className="text-[11px] text-red-900/60 dark:text-red-400/60 leading-relaxed">
                      清除您创建的所有自定义随笔、感悟以及新标签。这会将墨源随笔恢复到初始演示范本。
                    </p>
                    
                    <div className="pt-1">
                      <button
                        onClick={handleResetToPresets}
                        className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>立即重置并恢复范本</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ----------------- REQ 4: EXPORT DIALOG MODAL (MULTIPLE TAG SELECTOR EXPORT) ----------------- */}
        {isExportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs motion-preset-fade" id="export-tags-modal">
            <div className="bg-white dark:bg-zinc-900 border border-amber-900/10 dark:border-amber-100/10 w-full max-w-2xl rounded-3xl shadow-2xl p-6 space-y-5 overflow-y-auto max-h-[90vh]">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-amber-900/5 dark:border-amber-100/5 pb-3">
                <div className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="font-serif text-base font-bold text-amber-950 dark:text-amber-50">高级过滤导出随笔</h3>
                    <p className="text-[11px] text-amber-900/50 dark:text-amber-400/50">勾选多个特定标签，打包下载满足条件的相应随笔。</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsExportModalOpen(false)}
                  className="p-1.5 rounded-lg text-amber-900/40 hover:bg-amber-50 dark:text-amber-400/40 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Select Options */}
              <div className="flex items-center justify-between gap-3 bg-amber-50/30 dark:bg-zinc-800/20 p-3 rounded-xl border border-amber-900/5 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setExportSelectedTagIds(tags.map(t => t.id))}
                    className="text-emerald-700 hover:text-emerald-800 font-bold"
                  >
                    全选标签
                  </button>
                  <span className="text-amber-900/20">|</span>
                  <button
                    onClick={() => setExportSelectedTagIds([])}
                    className="text-amber-900/50 hover:text-amber-900 dark:hover:text-amber-100"
                  >
                    清空选择
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-amber-900/60">当前已选：</span>
                  <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded font-bold">
                    {exportSelectedTagIds.length} 个标签
                  </span>
                </div>
              </div>

              {/* Tags categorized check board */}
              <div className="space-y-4 max-h-[250px] overflow-y-auto pr-2">
                {/* 1. Macro Tags */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-amber-900/40 dark:text-amber-400/40 uppercase tracking-wider pl-1">宏观标签 (文体类目)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tags.filter(t => t.categoryId === 'A').map(t => {
                      const isChecked = exportSelectedTagIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          onClick={() => toggleExportTag(t.id)}
                          className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs transition-all border ${
                            isChecked
                              ? 'bg-amber-500/10 border-amber-500 font-medium text-amber-900 dark:text-amber-100'
                              : 'bg-zinc-50 dark:bg-zinc-800/40 border-transparent text-zinc-600 dark:text-zinc-400 hover:bg-amber-50/30'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[8px] ${
                            isChecked ? 'bg-amber-500 border-amber-500 text-white' : 'border-zinc-300 dark:border-zinc-700'
                          }`}>
                            {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className="truncate">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Meso Tags */}
                <div className="space-y-1.5 pt-1">
                  <h4 className="text-[10px] font-bold text-amber-900/40 dark:text-amber-400/40 uppercase tracking-wider pl-1">近观标签 (场景属性)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tags.filter(t => t.categoryId === 'B').map(t => {
                      const isChecked = exportSelectedTagIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          onClick={() => toggleExportTag(t.id)}
                          className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs transition-all border ${
                            isChecked
                              ? 'bg-emerald-500/10 border-emerald-500 font-medium text-emerald-900 dark:text-emerald-100'
                              : 'bg-zinc-50 dark:bg-zinc-800/40 border-transparent text-zinc-600 dark:text-zinc-400 hover:bg-amber-50/30'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[8px] ${
                            isChecked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-zinc-300 dark:border-zinc-700'
                          }`}>
                            {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className="truncate">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Micro Tags */}
                <div className="space-y-1.5 pt-1">
                  <h4 className="text-[10px] font-bold text-amber-900/40 dark:text-amber-400/40 uppercase tracking-wider pl-1">微观标签 (细节情感)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tags.filter(t => t.categoryId === 'C').map(t => {
                      const isChecked = exportSelectedTagIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          onClick={() => toggleExportTag(t.id)}
                          className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs transition-all border ${
                            isChecked
                              ? 'bg-indigo-500/10 border-indigo-500 font-medium text-indigo-900 dark:text-indigo-100'
                              : 'bg-zinc-50 dark:bg-zinc-800/40 border-transparent text-zinc-600 dark:text-zinc-400 hover:bg-amber-50/30'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[8px] ${
                            isChecked ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-zinc-300 dark:border-zinc-700'
                          }`}>
                            {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className="truncate">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Format selection */}
              <div className="space-y-2 pt-3 border-t border-amber-900/5 dark:border-amber-100/5">
                <label className="text-xs font-bold text-amber-950 dark:text-amber-100 block">选择导出格式类型：</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setExportFormat('json')}
                    className={`p-3 rounded-2xl border text-left space-y-1 transition-all ${
                      exportFormat === 'json'
                        ? 'border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/10'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-amber-950 dark:text-amber-100">
                      <FileText className="w-4 h-4 text-amber-800" />
                      JSON 数据备份 (.json)
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      适合未来通过墨源随笔恢复数据。保留所有双向关联拓扑和颜色。
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportFormat('markdown')}
                    className={`p-3 rounded-2xl border text-left space-y-1 transition-all ${
                      exportFormat === 'markdown'
                        ? 'border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/10'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-amber-950 dark:text-amber-100">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Markdown 诗集文本 (.md)
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      适合在外部 Markdown 编辑器/笔记本中直接排版品读，干净且富有美感。
                    </p>
                  </button>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-amber-900/5 dark:border-amber-100/5">
                <button
                  type="button"
                  onClick={() => setIsExportModalOpen(false)}
                  className="px-4 py-2 border border-amber-900/10 hover:bg-amber-50 dark:border-amber-100/10 dark:hover:bg-zinc-800 text-amber-900 dark:text-amber-200 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  放弃取消
                </button>
                <button
                  type="button"
                  onClick={handleExecuteExport}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>打包下载所选随笔</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="mt-20 border-t border-amber-900/5 dark:border-amber-100/5 py-8 text-center text-xs text-amber-900/40 dark:text-amber-400/40 font-serif">
        <p>© 2026 墨源随笔 · 墨落而思涌，源流而意连</p>
      </footer>
    </div>
  );
}
