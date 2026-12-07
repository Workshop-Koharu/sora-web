"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Search,
  Star,
  Lock,
  Unlock,
  Globe,
  Trash2,
  RotateCcw,
  Save,
  Eye,
  Columns,
  Edit3,
  History,
  Download,
  Upload,
  Send,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Hash,
  Tag,
  Share2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import NotionMarkdown from "@/components/NotionMarkdown";

const EMOJI_ICONS = ["📄", "📘", "⚡", "🛡️", "🎮", "⚙️", "📌", "🔥", "💡", "🚀", "💎", "📢", "📚", "🧩"];
const COVER_GRADIENTS = [
  "from-indigo-600/40 via-purple-600/30 to-slate-900",
  "from-emerald-600/35 via-teal-600/25 to-slate-900",
  "from-rose-600/35 via-pink-600/25 to-slate-900",
  "from-amber-500/35 via-orange-600/25 to-slate-900",
  "from-sky-500/35 via-blue-600/25 to-slate-900",
];

interface WikiDoc {
  id: string;
  guildId: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  icon?: string;
  coverColor?: string;
  parentId?: string;
  status?: "draft" | "review" | "published";
  starred?: boolean;
  locked?: boolean;
  archived?: boolean;
  isPublic?: boolean;
  version: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  history?: Array<{
    version: number;
    editorId: string;
    updatedAt: string;
    summary: string;
    titleSnapshot?: string;
    contentSnapshot?: string;
  }>;
}

export default function NotionDocsWorkspace() {
  const [user, setUser] = useState<any>(null);
  const [guilds, setGuilds] = useState<any[]>([]);
  const [selectedGuildId, setSelectedGuildId] = useState("");
  const [guildConfig, setGuildConfig] = useState<any>(null);
  const [guildChannels, setGuildChannels] = useState<Array<{ id: string; name: string }>>([]);
  const [docs, setDocs] = useState<WikiDoc[]>([]);
  const [activeDocId, setActiveDocId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [showTrash, setShowTrash] = useState(false);
  const [viewMode, setViewMode] = useState<"edit" | "split" | "preview">("split");
  const [showInspector, setShowInspector] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [newTag, setNewTag] = useState("");
  const [discordChannelId, setDiscordChannelId] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramGuild = params.get("guild") || "";
    const paramDoc = params.get("doc") || "";

    fetch("/api/guilds")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        if (Array.isArray(data.guilds)) {
          setGuilds(data.guilds);
          if (paramGuild && data.guilds.some((g: any) => g.id === paramGuild)) {
            setSelectedGuildId(paramGuild);
          } else if (data.guilds.length > 0) {
            setSelectedGuildId(data.guilds[0].id);
          }
        }
        if (paramDoc) {
          sessionStorage.setItem("sora_docs_target_slug", paramDoc);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedGuildId) return;
    fetch(`/api/guilds/${selectedGuildId}`)
      .then((r) => r.json())
      .then((cfg) => {
        setGuildConfig(cfg);
        const list: WikiDoc[] = Array.isArray(cfg.wikiDocuments) ? cfg.wikiDocuments : [];
        setDocs(list);
        const targetSlug = sessionStorage.getItem("sora_docs_target_slug");
        if (targetSlug) {
          const matched = list.find((d) => d.slug === targetSlug && !d.archived);
          sessionStorage.removeItem("sora_docs_target_slug");
          if (matched) {
            setActiveDocId(matched.id);
            return;
          }
        }
        const firstActive = list.find((d) => !d.archived);
        setActiveDocId(firstActive?.id || "");
      });

    fetch(`/api/guilds/${selectedGuildId}/resources`)
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.channels)) setGuildChannels(res.channels);
      })
      .catch(() => {});
  }, [selectedGuildId]);

  const activeDoc = useMemo(() => docs.find((d) => d.id === activeDocId) || null, [docs, activeDocId]);

  const saveAllDocs = async (nextDocs: WikiDoc[], notice = "Notion 독스가 Supabase에 저장되었습니다.") => {
    if (!selectedGuildId || !guildConfig) return;
    setSaving(true);
    setToast(null);
    try {
      const payload = { ...guildConfig, wikiDocuments: nextDocs };
      const res = await fetch(`/api/guilds/${selectedGuildId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setGuildConfig(json.data);
        setDocs(json.data.wikiDocuments || nextDocs);
        setToast({ ok: true, text: notice });
      } else {
        setToast({ ok: false, text: json.error || "저장 실패" });
      }
    } catch (e: any) {
      setToast({ ok: false, text: e.message || "네트워크 오류" });
    } finally {
      setSaving(false);
    }
  };

  const updateActiveDoc = (patch: Partial<WikiDoc>) => {
    if (!activeDoc) return;
    setDocs((prev) => prev.map((d) => (d.id === activeDoc.id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d)));
  };

  const commitActiveDocVersion = () => {
    if (!activeDoc) return;
    const now = new Date().toISOString();
    const nextVer = (activeDoc.version || 1) + 1;
    const nextHistory = [
      ...(activeDoc.history || []),
      {
        version: nextVer,
        editorId: user?.id || "web_editor",
        updatedAt: now,
        summary: "웹 노션 워크스페이스 편집",
        titleSnapshot: activeDoc.title,
        contentSnapshot: activeDoc.content,
      },
    ];
    const nextDocs = docs.map((d) =>
      d.id === activeDoc.id ? { ...d, version: nextVer, updatedAt: now, history: nextHistory } : d
    );
    setDocs(nextDocs);
    saveAllDocs(nextDocs, `v${nextVer} 저장 완료!`);
  };

  const createPage = (parentId = "") => {
    if (!selectedGuildId) return;
    const now = new Date().toISOString();
    const num = docs.length + 1;
    const slug = `page-${Date.now().toString().slice(-5)}`;
    const newDoc: WikiDoc = {
      id: `wiki_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      guildId: selectedGuildId,
      slug,
      title: parentId ? `하위 페이지 ${num}` : `새 노션 페이지 ${num}`,
      content: `# 새 페이지\n\n> [!TIP] \`/\` 블록 버튼이나 Markdown 문법(\`[[슬러그]]\` 백링크 포함)으로 문서를 자유롭게 작성하세요.\n\n- [ ] 할 일 항목 1\n- [ ] 할 일 항목 2`,
      category: "일반",
      tags: [],
      icon: parentId ? "📝" : "📄",
      coverColor: COVER_GRADIENTS[num % COVER_GRADIENTS.length],
      parentId,
      status: "published",
      starred: false,
      locked: false,
      archived: false,
      isPublic: false,
      version: 1,
      authorId: user?.id || "web_editor",
      createdAt: now,
      updatedAt: now,
      history: [{ version: 1, editorId: user?.id || "web_editor", updatedAt: now, summary: "웹에서 생성", titleSnapshot: `새 노션 페이지 ${num}` }],
    };
    const nextDocs = [...docs, newDoc];
    setDocs(nextDocs);
    if (parentId) setExpandedIds((prev) => ({ ...prev, [parentId]: true }));
    setActiveDocId(newDoc.id);
    setShowTrash(false);
    saveAllDocs(nextDocs, "새 페이지가 생성되었습니다.");
  };

  const insertSnippet = (snippet: string) => {
    if (!activeDoc || activeDoc.locked) return;
    const el = editorRef.current;
    if (!el) {
      updateActiveDoc({ content: `${activeDoc.content}\n${snippet}` });
      return;
    }
    const start = el.selectionStart ?? activeDoc.content.length;
    const end = el.selectionEnd ?? activeDoc.content.length;
    const next = activeDoc.content.slice(0, start) + snippet + activeDoc.content.slice(end);
    updateActiveDoc({ content: next });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const exportMarkdown = () => {
    if (!activeDoc) return;
    const blob = new Blob([`# ${activeDoc.title}\n\n${activeDoc.content}`], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeDoc.slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendDocToDiscord = async () => {
    if (!activeDoc || !discordChannelId.trim()) {
      setToast({ ok: false, text: "전송할 Discord 채널을 선택하거나 ID를 입력하세요." });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/guilds/${selectedGuildId}/publish-doc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId: discordChannelId.trim(), doc: activeDoc }),
      });
      const json = await res.json();
      setToast({ ok: Boolean(json.success), text: json.message || json.error || "전송 결과" });
    } catch (e: any) {
      setToast({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  };

  // Compute TOC & backlinks
  const tocHeadings = useMemo(() => {
    if (!activeDoc) return [];
    return activeDoc.content
      .split("\n")
      .filter((l) => /^#{1,3}\s+/.test(l))
      .map((l) => {
        const level = l.match(/^#+/)?.[0].length || 1;
        return { level, text: l.replace(/^#+\s+/, "").trim() };
      });
  }, [activeDoc]);

  const backlinks = useMemo(() => {
    if (!activeDoc) return [];
    const target = `[[${activeDoc.slug}]]`.toLowerCase();
    return docs.filter((d) => !d.archived && d.id !== activeDoc.id && d.content.toLowerCase().includes(target));
  }, [docs, activeDoc]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (Boolean(d.archived) !== showTrash) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q) ||
        (d.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [docs, search, showTrash]);

  const renderTree = (parentId = "", depth = 0): React.ReactNode => {
    const children = filteredDocs.filter((d) => (d.parentId || "") === parentId);
    return children.map((d) => {
      const subCount = filteredDocs.filter((x) => (x.parentId || "") === d.id).length;
      const expanded = expandedIds[d.id] ?? true;
      const isSelected = activeDoc?.id === d.id;
      return (
        <div key={d.id}>
          <div
            onClick={() => setActiveDocId(d.id)}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            className={`group flex items-center justify-between rounded-lg py-1.5 pr-2 text-xs cursor-pointer transition ${
              isSelected ? "bg-[#5865F2]/20 text-white font-semibold" : "text-neutral-300 hover:bg-white/[0.05]"
            }`}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {subCount > 0 ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedIds((p) => ({ ...p, [d.id]: !expanded }));
                  }}
                  className="text-neutral-500 hover:text-white"
                >
                  {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              ) : (
                <span className="w-3.5" />
              )}
              <span>{d.icon || "📄"}</span>
              <span className="truncate">{d.title}</span>
            </div>
            {!showTrash && (
              <button
                type="button"
                title="하위 페이지 추가"
                onClick={(e) => {
                  e.stopPropagation();
                  createPage(d.id);
                }}
                className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <Plus className="h-3 w-3" />
              </button>
            )}
          </div>
          {subCount > 0 && expanded && renderTree(d.id, depth + 1)}
        </div>
      );
    });
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0b0d14] text-neutral-300 flex items-center justify-center text-sm">Notion 워크스페이스 로딩 중...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0b0d14] text-neutral-100 flex flex-col">
      {/* Top Bar */}
      <header className="h-14 border-b border-white/[0.08] bg-[#10121a] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> 대시보드
          </Link>
          <div className="flex items-center gap-2 font-bold text-sm text-white">
            <FileText className="h-4 w-4 text-indigo-400" />
            <span>Sora Notion 독스</span>
          </div>
          {guilds.length > 0 && (
            <select
              value={selectedGuildId}
              onChange={(e) => setSelectedGuildId(e.target.value)}
              className="rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1 text-xs text-white"
            >
              {guilds.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex rounded-lg border border-white/[0.08] bg-[#161923] p-0.5 text-xs">
            {[
              { id: "edit", label: "편집", icon: Edit3 },
              { id: "split", label: "분할", icon: Columns },
              { id: "preview", label: "읽기", icon: Eye },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id as any)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                    viewMode === m.id ? "bg-[#5865F2] text-white" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {m.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setShowInspector((s) => !s)}
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white"
          >
            속성/히스토리
          </button>
          <button
            onClick={commitActiveDocVersion}
            disabled={saving || !activeDoc}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "저장 중..." : "저장"}
          </button>
        </div>
      </header>

      {toast && (
        <div className={`px-4 py-2 text-xs flex items-center gap-2 border-b ${toast.ok ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-red-500/10 border-red-500/30 text-red-300"}`}>
          {toast.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Left Notion Sidebar */}
        <aside className="w-64 shrink-0 border-r border-white/[0.08] bg-[#10121a] flex flex-col p-3 gap-3 overflow-y-auto">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-neutral-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="페이지, 태그 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-white/[0.08] bg-[#161923] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-neutral-500"
            />
          </div>

          <button
            onClick={() => createPage("")}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] py-2 text-xs font-semibold text-white transition"
          >
            <Plus className="h-3.5 w-3.5" /> 새 페이지 만들기
          </button>

          {/* Starred */}
          {!showTrash && docs.some((d) => d.starred && !d.archived) && (
            <div className="space-y-1">
              <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500">즐겨찾기</div>
              {docs
                .filter((d) => d.starred && !d.archived)
                .map((d) => (
                  <button
                    key={`star_${d.id}`}
                    onClick={() => setActiveDocId(d.id)}
                    className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-amber-200 hover:bg-white/[0.05] truncate"
                  >
                    <span>{d.icon || "📄"}</span>
                    <span className="truncate">{d.title}</span>
                  </button>
                ))}
            </div>
          )}

          {/* Page Tree */}
          <div className="flex-1 space-y-1">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              {showTrash ? "휴지통" : "워크스페이스 페이지"}
            </div>
            {filteredDocs.length === 0 ? (
              <div className="px-2 py-4 text-xs text-neutral-500">페이지가 없습니다.</div>
            ) : (
              renderTree("")
            )}
          </div>

          <button
            onClick={() => setShowTrash((t) => !t)}
            className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
              showTrash ? "bg-red-500/15 text-red-300" : "text-neutral-400 hover:bg-white/[0.05]"
            }`}
          >
            <span className="flex items-center gap-2">
              <Trash2 className="h-3.5 w-3.5" /> {showTrash ? "문서 목록으로" : "휴지통"}
            </span>
            <span className="text-[11px]">{docs.filter((d) => d.archived).length}</span>
          </button>
        </aside>

        {/* Center Notion Editor */}
        <main className="flex-1 overflow-y-auto bg-[#0d0f17]">
          {!activeDoc ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-neutral-400 text-sm">
              <FileText className="h-10 w-10 text-neutral-600" />
              <p>왼쪽에서 페이지를 선택하거나 새 노션 페이지를 만드세요.</p>
              <button onClick={() => createPage("")} className="rounded-lg bg-[#5865F2] px-4 py-2 text-xs font-bold text-white">
                + 첫 페이지 만들기
              </button>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto pb-16">
              {/* Notion Cover Banner */}
              <div className={`h-28 w-full bg-gradient-to-r ${activeDoc.coverColor || COVER_GRADIENTS[0]} relative group`}>
                <div className="absolute right-4 bottom-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition">
                  {COVER_GRADIENTS.map((g, i) => (
                    <button
                      key={i}
                      onClick={() => updateActiveDoc({ coverColor: g })}
                      className={`h-5 w-5 rounded-full bg-gradient-to-r ${g} border border-white/40`}
                    />
                  ))}
                </div>
              </div>

              <div className="px-6 sm:px-10 -mt-7 relative space-y-5">
                {/* Icon + Actions Row */}
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="h-14 w-14 rounded-2xl bg-[#161923] border border-white/10 flex items-center justify-center text-3xl shadow-lg">
                      {activeDoc.icon || "📄"}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-6">
                      {EMOJI_ICONS.slice(0, 8).map((ic) => (
                        <button
                          key={ic}
                          onClick={() => updateActiveDoc({ icon: ic })}
                          className="rounded p-1 text-xs hover:bg-white/10"
                        >
                          {ic}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs pt-6">
                    <select
                      value={activeDoc.status || "published"}
                      onChange={(e) => updateActiveDoc({ status: e.target.value as any })}
                      className="rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1.5 text-white"
                    >
                      <option value="published">게시됨</option>
                      <option value="review">검토중</option>
                      <option value="draft">초안</option>
                    </select>
                    <button
                      onClick={() => updateActiveDoc({ starred: !activeDoc.starred })}
                      className={`rounded-lg border px-2.5 py-1.5 ${activeDoc.starred ? "border-amber-500/40 bg-amber-500/15 text-amber-300" : "border-white/[0.08] bg-[#161923] text-neutral-400"}`}
                      title="즐겨찾기"
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateActiveDoc({ locked: !activeDoc.locked })}
                      className={`rounded-lg border px-2.5 py-1.5 ${activeDoc.locked ? "border-red-500/40 bg-red-500/15 text-red-300" : "border-white/[0.08] bg-[#161923] text-neutral-400"}`}
                      title="편집 잠금"
                    >
                      {activeDoc.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={() => updateActiveDoc({ isPublic: !activeDoc.isPublic })}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 ${activeDoc.isPublic ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" : "border-white/[0.08] bg-[#161923] text-neutral-400"}`}
                      title="공개 공유 활성화"
                    >
                      <Globe className="h-3.5 w-3.5" /> {activeDoc.isPublic ? "공개됨" : "비공개"}
                    </button>
                    {activeDoc.isPublic && (
                      <button
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/docs/share/${selectedGuildId}/${activeDoc.slug}`;
                          navigator.clipboard.writeText(shareUrl);
                          setToast({ ok: true, text: `공개 공유 링크가 복사되었습니다: ${shareUrl}` });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-indigo-300"
                      >
                        <Share2 className="h-3.5 w-3.5" /> 링크 복사
                      </button>
                    )}
                    {!activeDoc.archived ? (
                      <button
                        onClick={() => {
                          const next = docs.map((d) => (d.id === activeDoc.id ? { ...d, archived: true } : d));
                          setDocs(next);
                          saveAllDocs(next, "휴지통으로 이동했습니다.");
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1.5 text-red-400 hover:bg-red-500/10"
                        title="휴지통으로 이동"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          const next = docs.map((d) => (d.id === activeDoc.id ? { ...d, archived: false } : d));
                          setDocs(next);
                          saveAllDocs(next, "문서를 복원했습니다.");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-emerald-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> 복원
                      </button>
                    )}
                  </div>
                </div>

                {/* Title + Slug */}
                <div className="space-y-2">
                  <input
                    type="text"
                    disabled={activeDoc.locked}
                    value={activeDoc.title}
                    onChange={(e) => updateActiveDoc({ title: e.target.value })}
                    className="w-full bg-transparent text-3xl font-extrabold text-white outline-none placeholder:text-neutral-600"
                    placeholder="제목 없음"
                  />
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                    <span className="inline-flex items-center gap-1 font-mono bg-white/[0.04] px-2 py-0.5 rounded">
                      <Hash className="h-3 w-3" /> {activeDoc.slug}
                    </span>
                    <input
                      type="text"
                      value={activeDoc.category}
                      onChange={(e) => updateActiveDoc({ category: e.target.value })}
                      className="rounded bg-white/[0.04] px-2 py-0.5 text-xs text-neutral-200 w-24 outline-none"
                      placeholder="분류"
                    />
                    <span>v{activeDoc.version}</span>
                    <span>수정: {new Date(activeDoc.updatedAt).toLocaleString("ko-KR")}</span>
                  </div>
                </div>

                {/* Slash Block Toolbar */}
                {viewMode !== "preview" && !activeDoc.locked && (
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#12141c] p-2 text-[11px]">
                    <span className="text-neutral-500 px-1.5 font-semibold">/ 블록 삽입:</span>
                    {[
                      { label: "H1", snip: "\n# 제목\n" },
                      { label: "H2", snip: "\n## 소제목\n" },
                      { label: "할 일", snip: "\n- [ ] 새 작업\n" },
                      { label: "콜아웃", snip: "\n> [!TIP] 핵심 안내 내용을 입력하세요.\n" },
                      { label: "코드", snip: "\n```ts\nconsole.log('Sora');\n```\n" },
                      { label: "표", snip: "\n| 항목 | 설명 |\n| --- | --- |\n| 값1 | 내용1 |\n" },
                      { label: "구분선", snip: "\n---\n" },
                      { label: "[[백링크]]", snip: " [[슬러그]] " },
                    ].map((b) => (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => insertSnippet(b.snip)}
                        className="rounded-md bg-white/[0.05] hover:bg-white/[0.12] px-2.5 py-1 text-neutral-200 font-medium"
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Editor / Split / Preview */}
                <div className={`grid gap-6 ${viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
                  {viewMode !== "preview" && (
                    <textarea
                      ref={editorRef}
                      disabled={activeDoc.locked}
                      value={activeDoc.content}
                      onChange={(e) => updateActiveDoc({ content: e.target.value })}
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                          e.preventDefault();
                          commitActiveDocVersion();
                        }
                      }}
                      rows={24}
                      placeholder="Markdown 또는 / 블록으로 노션 문서를 작성하세요..."
                      className="w-full rounded-2xl border border-white/[0.08] bg-[#12141c] p-5 text-sm font-mono text-neutral-200 leading-relaxed outline-none focus:border-indigo-500/50 resize-y"
                    />
                  )}
                  {viewMode !== "edit" && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 min-h-[480px]">
                      <NotionMarkdown
                        content={activeDoc.content}
                        onNavigateSlug={(slug) => {
                          const target = docs.find((d) => d.slug.toLowerCase() === slug.toLowerCase() && !d.archived);
                          if (target) setActiveDocId(target.id);
                          else setToast({ ok: false, text: `'${slug}' 문서를 찾을 수 없습니다.` });
                        }}
                        onToggleCheckbox={(lineIdx, checked) => {
                          if (activeDoc.locked) return;
                          const lines = activeDoc.content.split("\n");
                          if (lines[lineIdx]) {
                            lines[lineIdx] = lines[lineIdx].replace(/^(\s*-\s+\[)( |x|X)(\])/, `$1${checked ? "x" : " "}$3`);
                            updateActiveDoc({ content: lines.join("\n") });
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Inspector Panel */}
        {showInspector && activeDoc && (
          <aside className="w-72 shrink-0 border-l border-white/[0.08] bg-[#10121a] p-4 space-y-5 overflow-y-auto text-xs">
            {/* TOC */}
            <div className="space-y-2">
              <div className="font-bold text-neutral-300">목차 (TOC)</div>
              {tocHeadings.length === 0 ? (
                <div className="text-neutral-500">제목(#, ##)을 추가하면 자동 생성됩니다.</div>
              ) : (
                <div className="space-y-1">
                  {tocHeadings.map((h, i) => (
                    <div key={i} style={{ paddingLeft: `${(h.level - 1) * 10}px` }} className="text-neutral-400 truncate">
                      • {h.text}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-2 border-t border-white/[0.06] pt-4">
              <div className="font-bold text-neutral-300 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" /> 태그
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="태그 추가"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="flex-1 rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1 text-white"
                />
                <button
                  onClick={() => {
                    const t = newTag.trim().toLowerCase();
                    if (!t || activeDoc.tags?.includes(t)) return;
                    updateActiveDoc({ tags: [...(activeDoc.tags || []), t] });
                    setNewTag("");
                  }}
                  className="rounded-lg bg-[#5865F2] px-2.5 py-1 font-bold text-white"
                >
                  +
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {(activeDoc.tags || []).map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-2 py-0.5 text-[11px] text-indigo-300">
                    #{t}
                    <button onClick={() => updateActiveDoc({ tags: activeDoc.tags.filter((x) => x !== t) })} className="text-neutral-400 hover:text-white">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Backlinks */}
            <div className="space-y-2 border-t border-white/[0.06] pt-4">
              <div className="font-bold text-neutral-300">백링크 ({backlinks.length})</div>
              {backlinks.length === 0 ? (
                <div className="text-neutral-500">다른 문서에서 [[{activeDoc.slug}]] 를 참조하면 표시됩니다.</div>
              ) : (
                <div className="space-y-1">
                  {backlinks.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setActiveDocId(b.id)}
                      className="w-full text-left rounded bg-white/[0.04] hover:bg-white/[0.08] px-2.5 py-1.5 text-indigo-300 truncate"
                    >
                      {b.icon || "📄"} {b.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Discord Send */}
            <div className="space-y-2 border-t border-white/[0.06] pt-4">
              <div className="font-bold text-neutral-300 flex items-center gap-1.5">
                <Send className="h-3.5 w-3.5" /> Discord 채널로 전송
              </div>
              {guildChannels.length > 0 && (
                <select
                  value={discordChannelId}
                  onChange={(e) => setDiscordChannelId(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1.5 text-white"
                >
                  <option value="">채널 선택...</option>
                  {guildChannels.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                placeholder="채널 ID"
                value={discordChannelId}
                onChange={(e) => setDiscordChannelId(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1.5 text-white"
              />
              <button
                onClick={sendDocToDiscord}
                disabled={saving}
                className="w-full rounded-lg bg-[#5865F2] hover:bg-[#4752c4] py-2 font-bold text-white"
              >
                독스 임베드 전송
              </button>
            </div>

            {/* Export / Import */}
            <div className="flex gap-2 border-t border-white/[0.06] pt-4">
              <button
                onClick={exportMarkdown}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-[#161923] py-1.5 text-neutral-200 hover:bg-white/[0.06]"
              >
                <Download className="h-3.5 w-3.5" /> .md 내보내기
              </button>
              <label className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-[#161923] py-1.5 text-neutral-200 hover:bg-white/[0.06] cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> .md 열기
                <input
                  type="file"
                  accept=".md,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    file.text().then((txt) => updateActiveDoc({ content: txt }));
                  }}
                />
              </label>
            </div>

            {/* Version History */}
            <div className="space-y-2 border-t border-white/[0.06] pt-4">
              <div className="font-bold text-neutral-300 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5" /> 버전 히스토리
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {[...(activeDoc.history || [])].reverse().map((h) => (
                  <div key={h.version} className="rounded-lg border border-white/[0.06] bg-[#161923] p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">v{h.version}</span>
                      {h.contentSnapshot && (
                        <button
                          onClick={() =>
                            updateActiveDoc({
                              title: h.titleSnapshot || activeDoc.title,
                              content: h.contentSnapshot || activeDoc.content,
                            })
                          }
                          className="text-[11px] text-indigo-400 hover:underline"
                        >
                          이 버전 복원
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-400">{h.summary}</div>
                    <div className="text-[10px] text-neutral-500">{new Date(h.updatedAt).toLocaleString("ko-KR")}</div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
