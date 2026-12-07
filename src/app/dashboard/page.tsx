"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  MessageSquare,
  Settings,
  Save,
  CheckCircle2,
  Users,
  LogIn,
  FileText,
  Search,
  LogOut,
  HelpCircle,
  Sliders,
  AlertCircle,
  Languages,
  ExternalLink,
  Activity,
  Award,
  Coins,
  Bell,
  Plus,
  Trash2,
  BookOpen,
} from "lucide-react";

type Lang = "ko" | "en" | "ja";
type TabId = "overview" | "verify" | "greet" | "tickets" | "logging" | "leveling" | "community" | "audit";

const LOG_EVENTS = [
  { key: "messageDelete", label: "메시지 삭제" },
  { key: "messageUpdate", label: "메시지 수정" },
  { key: "messageBulkDelete", label: "메시지 대량 삭제" },
  { key: "memberJoin", label: "멤버 입장" },
  { key: "memberLeave", label: "멤버 퇴장" },
  { key: "memberUpdate", label: "멤버 프로필/타임아웃" },
  { key: "memberRoleUpdate", label: "멤버 역할 변경" },
  { key: "voiceState", label: "음성 채널 입퇴장" },
  { key: "channelUpdate", label: "채널 생성/삭제/수정" },
  { key: "roleUpdate", label: "역할 생성/삭제/수정" },
  { key: "moderation", label: "제재(경고/뮤트/밴)" },
  { key: "verification", label: "보안 인증 로그" },
  { key: "ticket", label: "고객지원 티켓" },
  { key: "serverUpdate", label: "서버 설정 변경" },
  { key: "inviteUpdate", label: "초대 링크 생성" },
  { key: "webhookUpdate", label: "웹훅 변경 보안" },
  { key: "levelUp", label: "레벨업 알림" },
  { key: "economy", label: "포인트/송금/상점" },
];

export default function SoraDashboard() {
  const [lang, setLang] = useState<Lang>("ko");
  const [user, setUser] = useState<any>(null);
  const [guilds, setGuilds] = useState<any[]>([]);
  const [selectedGuildId, setSelectedGuildId] = useState<string>("");
  const [guildConfig, setGuildConfig] = useState<any>(null);
  const [guildChannels, setGuildChannels] = useState<Array<{ id: string; name: string }>>([]);
  const [guildRoles, setGuildRoles] = useState<Array<{ id: string; name: string }>>([]);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Form states for CRUD items
  const [newBannedWord, setNewBannedWord] = useState("");
  const [newRegex, setNewRegex] = useState("");
  const [newAutoRole, setNewAutoRole] = useState({ roleId: "", roleName: "", target: "human" });
  const [newAutoMsg, setNewAutoMsg] = useState({ channelId: "", intervalMinutes: 60, content: "" });
  const [newAutoResp, setNewAutoResp] = useState({ keyword: "", matchType: "contains", response: "" });
  const [newTicketCat, setNewTicketCat] = useState({ id: "", label: "", description: "", mentionRoleId: "" });
  const [batchLogChannelId, setBatchLogChannelId] = useState("");
  const [newLvlReward, setNewLvlReward] = useState({ level: 5, roleId: "" });
  const [newShopItem, setNewShopItem] = useState({ name: "", price: 500, description: "", roleId: "" });
  const [newWiki, setNewWiki] = useState({ slug: "", title: "", category: "일반", content: "" });
  const [auditFilter, setAuditFilter] = useState("");
  const [customEmbed, setCustomEmbed] = useState({
    channelId: "",
    title: "서버 공지사항",
    description: "전달할 공지 내용을 여기에 작성하세요.",
    color: "#5865F2",
    footer: "",
    imageUrl: "",
  });

  useEffect(() => {
    fetch("/api/guilds")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        if (Array.isArray(data.guilds)) {
          setGuilds(data.guilds);
          if (data.guilds.length > 0 && !selectedGuildId) {
            setSelectedGuildId(data.guilds[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedGuildId) return;
    fetch(`/api/guilds/${selectedGuildId}`)
      .then((r) => r.json())
      .then((cfg) => setGuildConfig(cfg))
      .catch(() => {});
    fetch(`/api/guilds/${selectedGuildId}/resources`)
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.channels)) setGuildChannels(res.channels);
        if (Array.isArray(res.roles)) setGuildRoles(res.roles);
      })
      .catch(() => {});
  }, [selectedGuildId]);

  const handleSave = async () => {
    if (!selectedGuildId || !guildConfig) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch(`/api/guilds/${selectedGuildId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(guildConfig),
      });
      const json = await res.json();
      if (json.success) {
        setGuildConfig(json.data);
        setSaveMsg({ ok: true, text: "모든 변경사항이 Supabase 데이터베이스에 실시간 반영되었습니다." });
      } else {
        setSaveMsg({ ok: false, text: json.error || "저장 실패" });
      }
    } catch (e: any) {
      setSaveMsg({ ok: false, text: e.message || "네트워크 오류" });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishPanel = async (type: "verification" | "tickets") => {
    if (!selectedGuildId || !guildConfig) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const selectedGuild = guilds.find((g) => g.id === selectedGuildId);
      const res = await fetch(`/api/guilds/${selectedGuildId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          config: guildConfig,
          guildName: selectedGuild?.name || "서버",
        }),
      });
      const json = await res.json();
      if (json.success) {
        if (json.messageId) {
          if (type === "verification") {
            setGuildConfig((prev: any) => ({
              ...prev,
              verification: { ...(prev?.verification || {}), messageId: json.messageId },
            }));
          } else if (type === "tickets") {
            setGuildConfig((prev: any) => ({
              ...prev,
              tickets: { ...(prev?.tickets || {}), messageId: json.messageId },
            }));
          }
        }
        setSaveMsg({ ok: true, text: json.message || "저장 및 임베드 전송 완료" });
      } else {
        setSaveMsg({ ok: false, text: json.error || "임베드 전송 실패" });
      }
    } catch (e: any) {
      setSaveMsg({ ok: false, text: e.message || "네트워크 오류" });
    } finally {
      setSaving(false);
    }
  };

  const filteredGuilds = guilds.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleMethod = (m: string) => {
    if (!guildConfig) return;
    const methods: string[] = guildConfig.verification?.methods || [];
    const next = methods.includes(m) ? methods.filter((x) => x !== m) : [...methods, m];
    setGuildConfig({
      ...guildConfig,
      verification: { ...guildConfig.verification, methods: next, enabled: next.length > 0 },
    });
  };

  // Compute live Server Health Score
  const computeHealthScore = () => {
    if (!guildConfig) return 0;
    let s = 20;
    if (guildConfig.verification?.enabled) s += 25;
    if (guildConfig.antiRaid?.enabled) s += 25;
    if (Object.values(guildConfig.logging?.channels || {}).filter(Boolean).length >= 5) s += 20;
    if ((guildConfig.bannedWords?.length || 0) > 0 || guildConfig.antiRaid?.blockShortUrls) s += 10;
    return s;
  };

  return (
    <div className="flex min-h-screen bg-[#0c0d12] text-[#dbdee1]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/[0.06] bg-[#10121a] p-4 shrink-0">
        <Link href="/" className="flex items-center gap-3 px-2 py-2 mb-4">
          <img src="/assets/logo-sora.png" alt="Sora" className="h-8 w-8 rounded-xl bg-[#181b26] p-1" />
          <span className="font-bold text-white">Sora 대시보드</span>
        </Link>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="서버 검색..."
            className="w-full rounded-lg border border-white/[0.08] bg-[#151822] pl-8 pr-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <nav className="flex-1 space-y-1 text-xs font-semibold">
          {[
            { id: "overview", label: "개요 · 보안 진단", icon: Sliders },
            { id: "verify", label: "인증 · 안티레이드 · 금지어", icon: Shield },
            { id: "greet", label: "입퇴장 · 자동역할 · 자동응답", icon: Bell },
            { id: "tickets", label: "1:1 문의 티켓 · 유형", icon: MessageSquare },
            { id: "logging", label: "개별 로그 18종", icon: Activity },
            { id: "leveling", label: "레벨링 · 보상 · 상점", icon: Award },
            { id: "community", label: "음성방 · 위키 · 백업", icon: BookOpen },
            { id: "audit", label: "도움말 · 경고 · 감사로그", icon: FileText },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabId)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 transition text-left ${
                activeTab === item.id
                  ? "bg-[#5865F2]/15 text-white border border-[#5865F2]/30"
                  : "text-neutral-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
          <Link
            href={selectedGuildId ? `/docs?guild=${selectedGuildId}` : "/docs"}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 hover:bg-indigo-500/20 transition mt-2"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 shrink-0" />
              <span>Notion 독스 열기</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </nav>

        <div className="border-t border-white/[0.06] pt-4 space-y-1.5 text-xs">
          <Link href="/policy" className="flex items-center gap-2 px-3 py-2 text-neutral-400 hover:text-white">
            <HelpCircle className="h-4 w-4" />
            도움말 & 약관
          </Link>
          <Link href="/server" className="flex items-center gap-2 px-3 py-2 text-neutral-400 hover:text-white">
            <ExternalLink className="h-4 w-4" />
            공식 서포트 서버
          </Link>

          {user ? (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#151822] p-2.5">
              <div className="truncate text-xs font-semibold text-white">{user.username}</div>
              <a href="/api/auth/login" className="text-neutral-400 hover:text-white" title="재로그인">
                <LogOut className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <a
              href="/api/auth/login"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#4752c4] transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              디스코드 로그인
            </a>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] bg-[#0e1017] px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-white">서버 선택:</span>
            {guilds.length > 0 ? (
              <select
                value={selectedGuildId}
                onChange={(e) => setSelectedGuildId(e.target.value)}
                className="rounded-lg border border-white/[0.08] bg-[#151822] px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
              >
                {filteredGuilds.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-neutral-400">
                {loading ? "불러오는 중..." : "로그인 후 관리 중인 서버를 선택하세요"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === "ko" ? "en" : lang === "en" ? "ja" : "ko")}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151822] px-2.5 py-1.5 text-xs text-neutral-300"
            >
              <Languages className="h-3.5 w-3.5 text-indigo-400" />
              {lang.toUpperCase()}
            </button>
            {guildConfig && (
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#4752c4] disabled:opacity-50 transition"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "저장 중..." : "변경사항 저장"}
              </button>
            )}
          </div>
        </header>

        <div className="p-6 max-w-6xl w-full mx-auto space-y-6">
          {saveMsg && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
                saveMsg.ok
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              {saveMsg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {saveMsg.text}
            </div>
          )}

          {!user && !loading && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-8 text-center space-y-4">
              <Users className="h-10 w-10 text-indigo-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">디스코드 계정 로그인이 필요합니다</h2>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                관리자 권한이 있는 서버의 인증, 로그 18종, 자동응답, 금지어, 티켓, 상점, 위키, 백업 설정을 웹에서 제어하려면 로그인해 주세요.
              </p>
              <a
                href="/api/auth/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4752c4]"
              >
                <LogIn className="h-4 w-4" />
                디스코드로 로그인
              </a>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {user && guildConfig && activeTab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-indigo-400 mb-1">SORA CONTROL CENTER</div>
                  <h1 className="text-xl font-bold text-white">서버 통합 관리 & 보안 건강 진단</h1>
                  <p className="text-xs text-neutral-400 mt-1">
                    수정 후 상단의 [변경사항 저장]을 누르면 Supabase PostgreSQL을 통해 디스코드 봇에 즉시 반영됩니다.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#161923] px-5 py-3 text-center shrink-0">
                  <div className="text-[11px] text-neutral-400">보안 건강 점수</div>
                  <div className="text-2xl font-extrabold text-emerald-400">{computeHealthScore()} / 100</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: "인증 상태", val: guildConfig.verification?.enabled ? "활성" : "비활성" },
                  { label: "개별 로그", val: `${Object.values(guildConfig.logging?.channels || {}).filter(Boolean).length}/18` },
                  { label: "안티레이드", val: guildConfig.antiRaid?.enabled ? "ON" : "OFF" },
                  { label: "금지어/자동응답", val: `${guildConfig.bannedWords?.length || 0} / ${guildConfig.autoResponders?.length || 0}` },
                  { label: "자동역할/메시지", val: `${guildConfig.autoRoles?.length || 0} / ${guildConfig.autoMessages?.length || 0}` },
                  { label: "위키/티켓", val: `${guildConfig.wikiDocuments?.length || 0} / ${guildConfig.ticketSessions?.length || 0}` },
                ].map((c, idx) => (
                  <div key={idx} className="rounded-xl border border-white/[0.06] bg-[#12141c] p-4">
                    <div className="text-[11px] text-neutral-400">{c.label}</div>
                    <div className="mt-1 text-base font-bold text-white">{c.val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: VERIFY + ANTI-RAID + BANNED WORDS */}
          {user && guildConfig && activeTab === "verify" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-white">보안 인증 수단 및 역할 매핑</h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {guildChannels.length > 0 && (
                      <select
                        value={guildConfig.verification?.channelId || ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, channelId: e.target.value },
                          })
                        }
                        className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-1.5 text-white"
                      >
                        <option value="">인증 패널 채널 선택...</option>
                        {guildChannels.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            #{ch.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      placeholder="인증 패널 텍스트 채널 ID"
                      value={guildConfig.verification?.channelId || ""}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          verification: { ...guildConfig.verification, channelId: e.target.value },
                        })
                      }
                      className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: "phone", name: "휴대폰 인증 (Sendwich SMS)" },
                    { id: "email", name: "이메일 인증 (Resend)" },
                    { id: "button", name: "버튼 간편 인증" },
                    { id: "captcha", name: "캡챠 이미지 인증" },
                  ].map((m) => {
                    const active = (guildConfig.verification?.methods || []).includes(m.id);
                    return (
                      <div key={m.id} className="rounded-xl border border-white/[0.06] bg-[#161923] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{m.name}</span>
                          <button
                            onClick={() => toggleMethod(m.id)}
                            className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                              active ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                            }`}
                          >
                            {active ? "사용 중" : "꺼짐"}
                          </button>
                        </div>
                        {guildRoles.length > 0 && (
                          <select
                            value={guildConfig.verification?.roleMappings?.[m.id] || ""}
                            onChange={(e) =>
                              setGuildConfig({
                                ...guildConfig,
                                verification: {
                                  ...guildConfig.verification,
                                  roleMappings: {
                                    ...(guildConfig.verification?.roleMappings || {}),
                                    [m.id]: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                          >
                            <option value="">지급할 역할 선택...</option>
                            {guildRoles.map((r) => (
                              <option key={r.id} value={r.id}>
                                @{r.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <input
                          type="text"
                          placeholder="지급할 역할 ID 입력"
                          value={guildConfig.verification?.roleMappings?.[m.id] || ""}
                          onChange={(e) =>
                            setGuildConfig({
                              ...guildConfig,
                              verification: {
                                ...guildConfig.verification,
                                roleMappings: {
                                  ...(guildConfig.verification?.roleMappings || {}),
                                  [m.id]: e.target.value,
                                },
                              },
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Verification Embed Customizer + Live Preview */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">인증 임베드 수정 & 실시간 미리보기</h2>
                    <p className="text-xs text-neutral-400">기존 인증 임베드의 메시지 ID를 입력하면 새 메시지를 보내지 않고 해당 임베드만 수정합니다. (치환: {"{server}"}, {"{role}"})</p>
                  </div>
                  <button
                    onClick={() => handlePublishPanel("verification")}
                    disabled={saving}
                    className="rounded-xl bg-[#5865F2] hover:bg-[#4752c4] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50"
                  >
                    {guildConfig.verification?.messageId ? "저장 + 기존 인증 임베드 수정" : "저장 + 채널에 인증 임베드 전송"}
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-neutral-400">기존 인증 메시지 ID (수정 시 복붙, 비우면 새로 전송)</label>
                        {guildConfig.verification?.messageId && (
                          <button
                            type="button"
                            onClick={() =>
                              setGuildConfig({
                                ...guildConfig,
                                verification: { ...guildConfig.verification, messageId: "" },
                              })
                            }
                            className="text-[11px] text-indigo-400 hover:underline"
                          >
                            초기화 (새로 전송)
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="예: 1570751234567890123 (비워두면 새 메시지로 전송)"
                        value={guildConfig.verification?.messageId ?? ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, messageId: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">임베드 제목</label>
                      <input
                        type="text"
                        placeholder="{server} 서버 공식 멤버 인증"
                        value={guildConfig.verification?.embedTitle ?? ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, embedTitle: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">임베드 본문 설명</label>
                      <textarea
                        rows={3}
                        placeholder={"서버의 원활한 이용과 보안을 위해 인증을 완료해 주세요.\n아래 인증 수단 중 하나를 선택하여 진행하시면 인증 역할({role})이 자동 부여됩니다."}
                        value={guildConfig.verification?.embedDescription ?? ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, embedDescription: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-neutral-400 mb-1">강조 색상 (HEX)</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={guildConfig.verification?.embedColor || "#5865F2"}
                            onChange={(e) =>
                              setGuildConfig({
                                ...guildConfig,
                                verification: { ...guildConfig.verification, embedColor: e.target.value },
                              })
                            }
                            className="h-9 w-11 rounded border border-white/[0.08] bg-[#10121a] cursor-pointer"
                          />
                          <input
                            type="text"
                            value={guildConfig.verification?.embedColor || "#5865F2"}
                            onChange={(e) =>
                              setGuildConfig({
                                ...guildConfig,
                                verification: { ...guildConfig.verification, embedColor: e.target.value },
                              })
                            }
                            className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-neutral-400 mb-1">하단 안내 문구 (선택)</label>
                        <input
                          type="text"
                          placeholder="비워두면 깔끔하게 표시됩니다"
                          value={guildConfig.verification?.embedFooter ?? ""}
                          onChange={(e) =>
                            setGuildConfig({
                              ...guildConfig,
                              verification: { ...guildConfig.verification, embedFooter: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">배너 이미지 URL (선택)</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={guildConfig.verification?.embedImageUrl ?? ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, embedImageUrl: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-neutral-300 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={guildConfig.verification?.showRoleSummary === true}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            verification: { ...guildConfig.verification, showRoleSummary: e.target.checked },
                          })
                        }
                        className="rounded border-white/20 bg-[#10121a]"
                      />
                      인증 수단별 역할 목록 별도 표시
                    </label>
                  </div>

                  {/* Live Discord Embed Preview */}
                  <div className="rounded-xl border border-white/[0.06] bg-[#1e212b] p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                      Discord 미리보기
                    </div>
                    {(() => {
                      const methods: string[] = guildConfig.verification?.methods?.length ? guildConfig.verification.methods : ["phone", "email"];
                      const firstRoleId = methods.map((m) => guildConfig.verification?.roleMappings?.[m]).find(Boolean);
                      const matchedRole = guildRoles.find((r) => r.id === firstRoleId);
                      const roleLabel = matchedRole ? `@${matchedRole.name}` : firstRoleId ? `@${firstRoleId}` : "@유저";
                      const serverName = guilds.find((g) => g.id === selectedGuildId)?.name || "KCS - Koharu Coding Server";
                      const title = (guildConfig.verification?.embedTitle || "{server} 서버 공식 멤버 인증").replace(/{server}/g, serverName);
                      const desc = (
                        guildConfig.verification?.embedDescription ||
                        "서버의 원활한 이용과 보안을 위해 인증을 완료해 주세요.\n아래 인증 수단 중 하나를 선택하여 진행하시면 인증 역할({role})이 자동 부여됩니다."
                      )
                        .replace(/{server}/g, serverName)
                        .replace(/{role}/g, roleLabel);

                      return (
                        <div
                          className="rounded-lg bg-[#2b2d31] p-4 space-y-3 border-l-4"
                          style={{ borderLeftColor: guildConfig.verification?.embedColor || "#5865F2" }}
                        >
                          <div className="flex items-center gap-2 text-base font-bold text-white">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/30 text-[11px] text-indigo-200">✦</span>
                            <span>{title}</span>
                          </div>
                          <div className="text-xs text-neutral-200 whitespace-pre-wrap leading-relaxed">{desc}</div>
                          {guildConfig.verification?.showRoleSummary === true && (
                            <div className="text-xs text-neutral-300 space-y-1">
                              {methods.map((m: string) => (
                                <div key={m}>
                                  • <strong className="text-white">{m}</strong> →{" "}
                                  <span className="rounded bg-[#5865F2]/25 px-1.5 py-0.5 text-[#c9cdfb]">
                                    @{guildConfig.verification?.roleMappings?.[m] || "역할 미지정"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                          {guildConfig.verification?.embedImageUrl && (
                            <img
                              src={guildConfig.verification.embedImageUrl}
                              alt="Embed Banner"
                              className="w-full max-h-40 object-cover rounded-md border border-white/10"
                            />
                          )}
                          {guildConfig.verification?.embedFooter && (
                            <div className="border-l-2 border-neutral-500 pl-2 text-[11px] text-neutral-400">
                              {guildConfig.verification.embedFooter}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                            {methods.map((m: string) => (
                              <span key={m} className="inline-flex items-center gap-1.5 rounded bg-[#383a40] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-100">
                                {m === "phone" ? "📱 휴대폰 인증 (Sendwich)" : m === "email" ? "✉️ 이메일 인증" : m === "captcha" ? "🔐 캡챠 인증" : "✅ 간편 인증"}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Anti-Raid */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">안티레이드 & 유해 차단</h2>
                  <button
                    onClick={() =>
                      setGuildConfig({
                        ...guildConfig,
                        antiRaid: { ...guildConfig.antiRaid, enabled: !guildConfig.antiRaid?.enabled },
                      })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      guildConfig.antiRaid?.enabled ? "bg-red-500/20 text-red-300" : "bg-white/[0.06] text-neutral-400"
                    }`}
                  >
                    {guildConfig.antiRaid?.enabled ? "안티레이드 ON" : "안티레이드 OFF"}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">계정 최소 생성일 (일)</label>
                    <input
                      type="number"
                      value={guildConfig.antiRaid?.minAccountAgeDays ?? 7}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          antiRaid: { ...guildConfig.antiRaid, minAccountAgeDays: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">동시 입장 임계치</label>
                    <input
                      type="number"
                      value={guildConfig.antiRaid?.raidJoinThreshold ?? 5}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          antiRaid: { ...guildConfig.antiRaid, raidJoinThreshold: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">감지 시간 창 (초)</label>
                    <input
                      type="number"
                      value={guildConfig.antiRaid?.raidWindowSeconds ?? 10}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          antiRaid: { ...guildConfig.antiRaid, raidWindowSeconds: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">격리 역할 ID</label>
                    <input
                      type="text"
                      value={guildConfig.antiRaid?.quarantineRoleId || ""}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          antiRaid: { ...guildConfig.antiRaid, quarantineRoleId: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs pt-1">
                  {[
                    { key: "blockShortUrls", label: "단축URL/피싱 차단" },
                    { key: "blockInvites", label: "외부 초대링크 차단" },
                    { key: "profanityFilter", label: "변형 욕설 필터" },
                    { key: "ghostPingLog", label: "고스트 핑 로깅" },
                  ].map((f) => {
                    const on = Boolean(guildConfig.antiRaid?.[f.key]);
                    return (
                      <button
                        key={f.key}
                        onClick={() =>
                          setGuildConfig({
                            ...guildConfig,
                            antiRaid: { ...guildConfig.antiRaid, [f.key]: !on },
                          })
                        }
                        className={`rounded-lg border px-3 py-1.5 font-semibold ${
                          on ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-white/[0.08] bg-[#161923] text-neutral-400"
                        }`}
                      >
                        {f.label}: {on ? "ON" : "OFF"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Banned Words & Regex CRUD */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">금지어 목록 ({guildConfig.bannedWords?.length || 0}개)</h3>
                    <select
                      value={guildConfig.bannedWordAction || "delete"}
                      onChange={(e) => setGuildConfig({ ...guildConfig, bannedWordAction: e.target.value })}
                      className="rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1 text-xs text-white"
                    >
                      <option value="delete">삭제만</option>
                      <option value="warn">삭제 + 경고</option>
                      <option value="timeout">삭제 + 5분 타임아웃</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="추가할 금지어..."
                      value={newBannedWord}
                      onChange={(e) => setNewBannedWord(e.target.value)}
                      className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                    />
                    <button
                      onClick={() => {
                        if (!newBannedWord.trim()) return;
                        const list = Array.from(new Set([...(guildConfig.bannedWords || []), newBannedWord.trim().toLowerCase()]));
                        setGuildConfig({ ...guildConfig, bannedWords: list });
                        setNewBannedWord("");
                      }}
                      className="rounded-lg bg-[#5865F2] px-3 py-2 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(guildConfig.bannedWords || []).map((w: string) => (
                      <span key={w} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1 text-xs">
                        {w}
                        <button
                          onClick={() =>
                            setGuildConfig({
                              ...guildConfig,
                              bannedWords: guildConfig.bannedWords.filter((x: string) => x !== w),
                            })
                          }
                          className="text-red-400 hover:text-red-300"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <h3 className="text-sm font-bold text-white">정규식 블랙리스트 ({guildConfig.antiRaid?.regexBlacklist?.length || 0}개)</h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="정규식 패턴 (예: free.*nitro)"
                      value={newRegex}
                      onChange={(e) => setNewRegex(e.target.value)}
                      className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                    />
                    <button
                      onClick={() => {
                        if (!newRegex.trim()) return;
                        const list = [...(guildConfig.antiRaid?.regexBlacklist || []), newRegex.trim()];
                        setGuildConfig({ ...guildConfig, antiRaid: { ...guildConfig.antiRaid, regexBlacklist: list } });
                        setNewRegex("");
                      }}
                      className="rounded-lg bg-[#5865F2] px-3 py-2 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(guildConfig.antiRaid?.regexBlacklist || []).map((r: string, i: number) => (
                      <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161923] px-2.5 py-1 text-xs font-mono">
                        {r}
                        <button
                          onClick={() =>
                            setGuildConfig({
                              ...guildConfig,
                              antiRaid: {
                                ...guildConfig.antiRaid,
                                regexBlacklist: guildConfig.antiRaid.regexBlacklist.filter((_: any, idx: number) => idx !== i),
                              },
                            })
                          }
                          className="text-red-400"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WELCOME / GOODBYE / AUTOROLES / AUTOMESSAGES / AUTORESPONDERS */}
          {user && guildConfig && activeTab === "greet" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">가입 환영 안내</h2>
                    <button
                      onClick={() => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, enabled: !guildConfig.welcome?.enabled } })}
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${guildConfig.welcome?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"}`}
                    >
                      {guildConfig.welcome?.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="환영 채널 ID"
                    value={guildConfig.welcome?.channelId || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, channelId: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="임베드 제목 (예: 환영합니다!)"
                      value={guildConfig.welcome?.embedTitle ?? ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, embedTitle: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={guildConfig.welcome?.embedColor || "#57F287"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, embedColor: e.target.value } })}
                        className="h-8 w-10 rounded border border-white/[0.08] bg-[#10121a] cursor-pointer"
                      />
                      <input
                        type="text"
                        placeholder="#57F287"
                        value={guildConfig.welcome?.embedColor || "#57F287"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, embedColor: e.target.value } })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="배너 이미지 URL (선택)"
                    value={guildConfig.welcome?.embedImageUrl ?? ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, embedImageUrl: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="메시지 템플릿 ({user}, {server}, {count})"
                    value={guildConfig.welcome?.messageTemplate || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, messageTemplate: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">퇴장 안내</h2>
                    <button
                      onClick={() => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, enabled: !guildConfig.goodbye?.enabled } })}
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${guildConfig.goodbye?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"}`}
                    >
                      {guildConfig.goodbye?.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="퇴장 채널 ID"
                    value={guildConfig.goodbye?.channelId || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, channelId: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="임베드 제목 (예: 퇴장 안내)"
                      value={guildConfig.goodbye?.embedTitle ?? ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, embedTitle: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={guildConfig.goodbye?.embedColor || "#747F8D"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, embedColor: e.target.value } })}
                        className="h-8 w-10 rounded border border-white/[0.08] bg-[#10121a] cursor-pointer"
                      />
                      <input
                        type="text"
                        placeholder="#747F8D"
                        value={guildConfig.goodbye?.embedColor || "#747F8D"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, embedColor: e.target.value } })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="배너 이미지 URL (선택)"
                    value={guildConfig.goodbye?.embedImageUrl ?? ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, embedImageUrl: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="메시지 템플릿 ({user}, {server}, {count})"
                    value={guildConfig.goodbye?.messageTemplate || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, messageTemplate: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {/* Auto-Roles CRUD */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <h2 className="text-base font-bold text-white">자동 역할 관리 ({guildConfig.autoRoles?.length || 0}개)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="역할 ID"
                    value={newAutoRole.roleId}
                    onChange={(e) => setNewAutoRole({ ...newAutoRole, roleId: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="표시 이름"
                    value={newAutoRole.roleName}
                    onChange={(e) => setNewAutoRole({ ...newAutoRole, roleName: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <select
                    value={newAutoRole.target}
                    onChange={(e) => setNewAutoRole({ ...newAutoRole, target: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  >
                    <option value="human">일반 멤버 (human)</option>
                    <option value="bot">봇 (bot)</option>
                    <option value="all">모두 (all)</option>
                  </select>
                  <button
                    onClick={() => {
                      if (!newAutoRole.roleId.trim()) return;
                      const next = [
                        ...(guildConfig.autoRoles || []),
                        {
                          id: `ar_${Date.now()}`,
                          roleId: newAutoRole.roleId.trim(),
                          roleName: newAutoRole.roleName.trim() || newAutoRole.roleId.trim(),
                          target: newAutoRole.target,
                          createdAt: new Date().toISOString(),
                        },
                      ];
                      setGuildConfig({ ...guildConfig, autoRoles: next });
                      setNewAutoRole({ roleId: "", roleName: "", target: "human" });
                    }}
                    className="rounded-lg bg-[#5865F2] px-3 py-2 font-bold text-white flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> 추가
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {(guildConfig.autoRoles || []).map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161923] px-4 py-2.5">
                      <div>
                        <span className="font-bold text-white">{r.roleName}</span>{" "}
                        <span className="text-neutral-400">({r.roleId}) · 대상: {r.target}</span>
                      </div>
                      <button
                        onClick={() => setGuildConfig({ ...guildConfig, autoRoles: guildConfig.autoRoles.filter((x: any) => x.id !== r.id) })}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Auto-Responders & Auto-Messages */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <h3 className="text-sm font-bold text-white">키워드 자동응답 ({guildConfig.autoResponders?.length || 0}개)</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="키워드"
                        value={newAutoResp.keyword}
                        onChange={(e) => setNewAutoResp({ ...newAutoResp, keyword: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                      <select
                        value={newAutoResp.matchType}
                        onChange={(e) => setNewAutoResp({ ...newAutoResp, matchType: e.target.value })}
                        className="rounded-lg border border-white/[0.08] bg-[#10121a] px-2 py-2 text-white"
                      >
                        <option value="contains">포함</option>
                        <option value="exact">일치</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="자동 답변 내용"
                        value={newAutoResp.response}
                        onChange={(e) => setNewAutoResp({ ...newAutoResp, response: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                      <button
                        onClick={() => {
                          if (!newAutoResp.keyword.trim() || !newAutoResp.response.trim()) return;
                          const next = [...(guildConfig.autoResponders || []), { id: `arsp_${Date.now()}`, ...newAutoResp, enabled: true }];
                          setGuildConfig({ ...guildConfig, autoResponders: next });
                          setNewAutoResp({ keyword: "", matchType: "contains", response: "" });
                        }}
                        className="rounded-lg bg-[#5865F2] px-3 py-2 font-bold text-white"
                      >
                        추가
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {(guildConfig.autoResponders || []).map((ar: any) => (
                      <div key={ar.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#161923] px-3 py-2">
                        <span className="truncate"><strong className="text-indigo-400">{ar.keyword}</strong> → {ar.response}</span>
                        <button
                          onClick={() => setGuildConfig({ ...guildConfig, autoResponders: guildConfig.autoResponders.filter((x: any) => x.id !== ar.id) })}
                          className="text-red-400 ml-2"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3">
                  <h3 className="text-sm font-bold text-white">정기 자동 메시지 ({guildConfig.autoMessages?.length || 0}개)</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="채널 ID"
                        value={newAutoMsg.channelId}
                        onChange={(e) => setNewAutoMsg({ ...newAutoMsg, channelId: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                      <input
                        type="number"
                        min={10}
                        placeholder="분"
                        value={newAutoMsg.intervalMinutes}
                        onChange={(e) => setNewAutoMsg({ ...newAutoMsg, intervalMinutes: Number(e.target.value) })}
                        className="w-20 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="정기 발송 본문"
                        value={newAutoMsg.content}
                        onChange={(e) => setNewAutoMsg({ ...newAutoMsg, content: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                      <button
                        onClick={() => {
                          if (!newAutoMsg.channelId.trim() || !newAutoMsg.content.trim()) return;
                          const next = [...(guildConfig.autoMessages || []), { id: `am_${Date.now()}`, ...newAutoMsg, enabled: true }];
                          setGuildConfig({ ...guildConfig, autoMessages: next });
                          setNewAutoMsg({ channelId: "", intervalMinutes: 60, content: "" });
                        }}
                        className="rounded-lg bg-[#5865F2] px-3 py-2 font-bold text-white"
                      >
                        추가
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {(guildConfig.autoMessages || []).map((am: any) => (
                      <div key={am.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#161923] px-3 py-2">
                        <span className="truncate">{am.intervalMinutes}분 · #{am.channelId} — {am.content}</span>
                        <button
                          onClick={() => setGuildConfig({ ...guildConfig, autoMessages: guildConfig.autoMessages.filter((x: any) => x.id !== am.id) })}
                          className="text-red-400 ml-2"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TICKETS + CATEGORIES */}
          {user && guildConfig && activeTab === "tickets" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <h2 className="text-base font-bold text-white">1:1 고객지원 티켓 세부 설정</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">담당 역할 ID</label>
                    <input
                      type="text"
                      value={guildConfig.tickets?.supportRoleId || ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, supportRoleId: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">티켓 카테고리 ID</label>
                    <input
                      type="text"
                      value={guildConfig.tickets?.categoryId || ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, categoryId: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">트랜스크립트 로그 채널 ID</label>
                    <input
                      type="text"
                      value={guildConfig.tickets?.logChannelId || ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, logChannelId: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">유저당 동시 제한</label>
                    <input
                      type="number"
                      value={guildConfig.tickets?.maxOpenPerUser ?? 2}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, maxOpenPerUser: Number(e.target.value) } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  placeholder="티켓 개설 인사말"
                  value={guildConfig.tickets?.welcomeMessage || ""}
                  onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, welcomeMessage: e.target.value } })}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
              </div>

              {/* Ticket Panel Embed Customizer */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">티켓 패널 임베드 수정</h2>
                    <p className="text-xs text-neutral-400">티켓 패널 채널 ID와 임베드 제목/설명/색상/이미지를 수정하고 바로 전송할 수 있습니다.</p>
                  </div>
                  <button
                    onClick={() => handlePublishPanel("tickets")}
                    disabled={saving}
                    className="rounded-xl bg-[#5865F2] hover:bg-[#4752c4] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50"
                  >
                    저장 + 채널에 티켓 임베드 전송
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">티켓 패널 채널 ID</label>
                    <input
                      type="text"
                      placeholder="채널 ID"
                      value={guildConfig.tickets?.channelId || ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, channelId: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">기존 티켓 메시지 ID (수정 시)</label>
                    <input
                      type="text"
                      placeholder="비우면 새로 전송"
                      value={guildConfig.tickets?.messageId ?? ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, messageId: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">임베드 제목</label>
                    <input
                      type="text"
                      placeholder="{server} 1:1 고객지원 센터"
                      value={guildConfig.tickets?.embedTitle ?? ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedTitle: e.target.value } })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">강조 색상 (HEX)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={guildConfig.tickets?.embedColor || "#5865F2"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedColor: e.target.value } })}
                        className="h-9 w-11 rounded border border-white/[0.08] bg-[#10121a] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={guildConfig.tickets?.embedColor || "#5865F2"}
                        onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedColor: e.target.value } })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
                <textarea
                  rows={2}
                  placeholder="티켓 패널 임베드 본문 설명"
                  value={guildConfig.tickets?.embedDescription ?? ""}
                  onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedDescription: e.target.value } })}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="하단 안내 문구 (Footer)"
                    value={guildConfig.tickets?.embedFooter ?? ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedFooter: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="배너 이미지 URL (선택)"
                    value={guildConfig.tickets?.embedImageUrl ?? ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, embedImageUrl: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <h3 className="text-sm font-bold text-white">문의 유형 커스텀 카테고리</h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="영문 ID (예: bug)"
                    value={newTicketCat.id}
                    onChange={(e) => setNewTicketCat({ ...newTicketCat, id: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="표시 이름"
                    value={newTicketCat.label}
                    onChange={(e) => setNewTicketCat({ ...newTicketCat, label: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="설명"
                    value={newTicketCat.description}
                    onChange={(e) => setNewTicketCat({ ...newTicketCat, description: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="전용 담당 역할 ID (선택)"
                    value={newTicketCat.mentionRoleId}
                    onChange={(e) => setNewTicketCat({ ...newTicketCat, mentionRoleId: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <button
                    onClick={() => {
                      if (!newTicketCat.id.trim() || !newTicketCat.label.trim()) return;
                      const next = [...(guildConfig.tickets?.categories || []), newTicketCat];
                      setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, categories: next } });
                      setNewTicketCat({ id: "", label: "", description: "", mentionRoleId: "" });
                    }}
                    className="rounded-lg bg-[#5865F2] px-3 py-2 font-bold text-white"
                  >
                    유형 추가
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {(guildConfig.tickets?.categories || []).map((c: any) => (
                    <div key={c.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161923] px-4 py-2.5">
                      <div>
                        <strong className="text-white">{c.label}</strong> <span className="font-mono text-indigo-400">({c.id})</span> — {c.description}
                      </div>
                      <button
                        onClick={() =>
                          setGuildConfig({
                            ...guildConfig,
                            tickets: { ...guildConfig.tickets, categories: guildConfig.tickets.categories.filter((x: any) => x.id !== c.id) },
                          })
                        }
                        className="text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LOGGING (18 CHANNELS + BATCH) */}
          {user && guildConfig && activeTab === "logging" && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">개별 이벤트 로그 채널 (18종)</h2>
                  <p className="text-xs text-neutral-400 mt-0.5">각 이벤트별로 기록을 전송할 Discord 채널 ID를 지정하세요.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="일괄 적용할 채널 ID"
                    value={batchLogChannelId}
                    onChange={(e) => setBatchLogChannelId(e.target.value)}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    onClick={() => {
                      if (!batchLogChannelId.trim()) return;
                      const mapped: Record<string, string> = {};
                      for (const ev of LOG_EVENTS) mapped[ev.key] = batchLogChannelId.trim();
                      setGuildConfig({ ...guildConfig, logging: { enabled: true, channels: mapped } });
                    }}
                    className="rounded-lg bg-[#5865F2] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    전체 일괄 적용
                  </button>
                  <button
                    onClick={() =>
                      setGuildConfig({ ...guildConfig, logging: { ...guildConfig.logging, enabled: !guildConfig.logging?.enabled } })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      guildConfig.logging?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                    }`}
                  >
                    {guildConfig.logging?.enabled ? "로깅 활성" : "로깅 비활성"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {LOG_EVENTS.map((ev) => (
                  <div key={ev.key} className="rounded-xl border border-white/[0.06] bg-[#161923] p-3 space-y-1.5">
                    <label className="block font-semibold text-white">{ev.label}</label>
                    <input
                      type="text"
                      placeholder="채널 ID"
                      value={guildConfig.logging?.channels?.[ev.key] || ""}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          logging: {
                            ...guildConfig.logging,
                            channels: { ...(guildConfig.logging?.channels || {}), [ev.key]: e.target.value },
                          },
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: LEVELING + ROLE REWARDS + SHOP CRUD */}
          {user && guildConfig && activeTab === "leveling" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">레벨링 & 경험치 설정</h2>
                    <button
                      onClick={() => setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, enabled: !guildConfig.leveling?.enabled } })}
                      className={`rounded-lg px-3 py-1 font-bold ${guildConfig.leveling?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"}`}
                    >
                      {guildConfig.leveling?.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="레벨업 축하 알림 채널 ID"
                    value={guildConfig.leveling?.announcementChannelId || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, announcementChannelId: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-neutral-400 mb-1">부스터 배율</label>
                      <input
                        type="number"
                        step="0.1"
                        value={guildConfig.leveling?.boosterMultiplier ?? 1.5}
                        onChange={(e) => setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, boosterMultiplier: Number(e.target.value) } })}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">쿨다운 (초)</label>
                      <input
                        type="number"
                        value={guildConfig.leveling?.cooldownSeconds ?? 30}
                        onChange={(e) => setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, cooldownSeconds: Number(e.target.value) } })}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/[0.06] space-y-2">
                    <div className="font-bold text-white">레벨 달성 역할 보상</div>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="레벨"
                        value={newLvlReward.level}
                        onChange={(e) => setNewLvlReward({ ...newLvlReward, level: Number(e.target.value) })}
                        className="w-20 rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        placeholder="역할 ID"
                        value={newLvlReward.roleId}
                        onChange={(e) => setNewLvlReward({ ...newLvlReward, roleId: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                      />
                      <button
                        onClick={() => {
                          if (!newLvlReward.roleId.trim()) return;
                          const next = [...(guildConfig.leveling?.roleRewards || []), { level: newLvlReward.level, roleId: newLvlReward.roleId.trim() }];
                          setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, roleRewards: next } });
                          setNewLvlReward({ level: 5, roleId: "" });
                        }}
                        className="rounded-lg bg-[#5865F2] px-3 py-1.5 font-bold text-white"
                      >
                        추가
                      </button>
                    </div>
                    {(guildConfig.leveling?.roleRewards || []).map((rr: any, idx: number) => (
                      <div key={idx} className="flex justify-between rounded-lg bg-[#161923] px-3 py-1.5">
                        <span>Lv.{rr.level} → {rr.roleId}</span>
                        <button
                          onClick={() =>
                            setGuildConfig({
                              ...guildConfig,
                              leveling: { ...guildConfig.leveling, roleRewards: guildConfig.leveling.roleRewards.filter((_: any, i: number) => i !== idx) },
                            })
                          }
                          className="text-red-400"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3 text-xs">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Coins className="h-4 w-4 text-amber-400" />
                    경제 화폐 & 포인트 상점 관리
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="화폐 이름"
                      value={guildConfig.economy?.coinName || "포인트"}
                      onChange={(e) => setGuildConfig({ ...guildConfig, economy: { ...guildConfig.economy, coinName: e.target.value } })}
                      className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                    <input
                      type="text"
                      placeholder="기호 (P)"
                      value={guildConfig.economy?.coinSymbol || "P"}
                      onChange={(e) => setGuildConfig({ ...guildConfig, economy: { ...guildConfig.economy, coinSymbol: e.target.value } })}
                      className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="pt-2 border-t border-white/[0.06] space-y-2">
                    <div className="font-bold text-white">상점 아이템 추가 (/상점)</div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="아이템 이름"
                        value={newShopItem.name}
                        onChange={(e) => setNewShopItem({ ...newShopItem, name: e.target.value })}
                        className="rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="number"
                        placeholder="가격"
                        value={newShopItem.price}
                        onChange={(e) => setNewShopItem({ ...newShopItem, price: Number(e.target.value) })}
                        className="rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="설명"
                        value={newShopItem.description}
                        onChange={(e) => setNewShopItem({ ...newShopItem, description: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-2.5 py-1.5 text-white"
                      />
                      <button
                        onClick={() => {
                          if (!newShopItem.name.trim()) return;
                          const next = [...(guildConfig.shopItems || []), { id: `item_${Date.now()}`, guildId: selectedGuildId, ...newShopItem }];
                          setGuildConfig({ ...guildConfig, shopItems: next });
                          setNewShopItem({ name: "", price: 500, description: "", roleId: "" });
                        }}
                        className="rounded-lg bg-[#5865F2] px-3 py-1.5 font-bold text-white"
                      >
                        등록
                      </button>
                    </div>
                    {(guildConfig.shopItems || []).map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center rounded-lg bg-[#161923] px-3 py-2">
                        <span><strong>{item.name}</strong> ({item.price.toLocaleString()}P)</span>
                        <button
                          onClick={() => setGuildConfig({ ...guildConfig, shopItems: guildConfig.shopItems.filter((x: any) => x.id !== item.id) })}
                          className="text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: COMMUNITY / VOICE HUB / WIKI CRUD / BACKUPS */}
          {user && guildConfig && activeTab === "community" && (
            <div className="space-y-6">
              {/* Notion Docs Launcher + Custom Embed Builder */}
              <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-[#12141c] p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">Sora Notion 스타일 독스 워크스페이스</h2>
                  <p className="text-xs text-neutral-300 mt-1">
                    계층형 하위 페이지, / 블록 에디터, 체크리스트, 백링크, 버전 히스토리 복원, 공개 공유 링크, Discord 채널 전송까지 지원합니다.
                  </p>
                </div>
                <Link
                  href={`/docs?guild=${selectedGuildId}`}
                  className="rounded-xl bg-[#5865F2] hover:bg-[#4752c4] px-4 py-2.5 text-xs font-bold text-white transition"
                >
                  Notion 독스 워크스페이스 열기 →
                </Link>
              </div>

              {/* Custom Embed Builder & Instant Sender */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">커스텀 공지 임베드 빌더 (즉시 전송)</h2>
                    <p className="text-xs text-neutral-400">원하는 채널에 자유롭게 공지/안내 임베드를 작성해서 바로 보냅니다.</p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!customEmbed.channelId.trim()) {
                        setSaveMsg({ ok: false, text: "전송할 채널을 선택하거나 ID를 입력하세요." });
                        return;
                      }
                      setSaving(true);
                      try {
                        const res = await fetch(`/api/guilds/${selectedGuildId}/publish-doc`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ channelId: customEmbed.channelId.trim(), customEmbed }),
                        });
                        const json = await res.json();
                        setSaveMsg({ ok: Boolean(json.success), text: json.message || json.error });
                      } catch (e: any) {
                        setSaveMsg({ ok: false, text: e.message });
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="rounded-xl bg-[#5865F2] hover:bg-[#4752c4] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    채널에 커스텀 임베드 전송
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">대상 채널</label>
                    {guildChannels.length > 0 ? (
                      <select
                        value={customEmbed.channelId}
                        onChange={(e) => setCustomEmbed({ ...customEmbed, channelId: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      >
                        <option value="">채널 선택...</option>
                        {guildChannels.map((c) => (
                          <option key={c.id} value={c.id}>#{c.name}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        placeholder="채널 ID"
                        value={customEmbed.channelId}
                        onChange={(e) => setCustomEmbed({ ...customEmbed, channelId: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">임베드 제목</label>
                    <input
                      type="text"
                      value={customEmbed.title}
                      onChange={(e) => setCustomEmbed({ ...customEmbed, title: e.target.value })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">강조 색상</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customEmbed.color}
                        onChange={(e) => setCustomEmbed({ ...customEmbed, color: e.target.value })}
                        className="h-9 w-11 rounded border border-white/[0.08] bg-[#10121a] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={customEmbed.color}
                        onChange={(e) => setCustomEmbed({ ...customEmbed, color: e.target.value })}
                        className="flex-1 rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
                <textarea
                  rows={3}
                  placeholder="임베드 본문 (Markdown 지원)"
                  value={customEmbed.description}
                  onChange={(e) => setCustomEmbed({ ...customEmbed, description: e.target.value })}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="하단 안내 문구 (선택)"
                    value={customEmbed.footer}
                    onChange={(e) => setCustomEmbed({ ...customEmbed, footer: e.target.value })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="배너 이미지 URL (선택)"
                    value={customEmbed.imageUrl}
                    onChange={(e) => setCustomEmbed({ ...customEmbed, imageUrl: e.target.value })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">임시 음성방 (Voice Hub)</h2>
                    <button
                      onClick={() =>
                        setGuildConfig({ ...guildConfig, voiceHub: { ...guildConfig.voiceHub, enabled: !guildConfig.voiceHub?.enabled } })
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        guildConfig.voiceHub?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                      }`}
                    >
                      {guildConfig.voiceHub?.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="방 만들기 로비 음성 채널 ID"
                    value={guildConfig.voiceHub?.lobbyChannelId || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, voiceHub: { ...guildConfig.voiceHub, lobbyChannelId: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="방 이름 템플릿 ({user}의 음성방)"
                    value={guildConfig.voiceHub?.nameTemplate || "{user}의 음성방"}
                    onChange={(e) => setGuildConfig({ ...guildConfig, voiceHub: { ...guildConfig.voiceHub, nameTemplate: e.target.value } })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3 text-xs">
                  <h2 className="text-base font-bold text-white">익명 대나무숲 & 서버 백업</h2>
                  <input
                    type="text"
                    placeholder="익명 대나무숲 채널 ID"
                    value={guildConfig.confessionChannelId || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, confessionChannelId: e.target.value })}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <div className="pt-2 font-bold text-white">서버 백업 스냅샷 ({guildConfig.backups?.length || 0}개)</div>
                  {(guildConfig.backups || []).slice(0, 3).map((b: any) => (
                    <div key={b.id} className="rounded-lg bg-[#161923] px-3 py-2 flex justify-between">
                      <span className="font-mono text-indigo-400">{b.id}</span>
                      <span className="text-neutral-400">채널 {b.channelCount} / 역할 {b.roleCount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wiki Manager */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4 text-xs">
                <h2 className="text-base font-bold text-white">위키 문서 관리 ({guildConfig.wikiDocuments?.length || 0}개)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="슬러그 (예: rules)"
                    value={newWiki.slug}
                    onChange={(e) => setNewWiki({ ...newWiki, slug: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="문서 제목"
                    value={newWiki.title}
                    onChange={(e) => setNewWiki({ ...newWiki, title: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="분류"
                    value={newWiki.category}
                    onChange={(e) => setNewWiki({ ...newWiki, category: e.target.value })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <button
                    onClick={() => {
                      if (!newWiki.slug.trim() || !newWiki.title.trim() || !newWiki.content.trim()) return;
                      const now = new Date().toISOString();
                      const doc = {
                        id: `wiki_${Date.now()}`,
                        guildId: selectedGuildId,
                        slug: newWiki.slug.trim().toLowerCase(),
                        title: newWiki.title.trim(),
                        content: newWiki.content.trim(),
                        category: newWiki.category.trim() || "일반",
                        tags: [],
                        version: 1,
                        authorId: user?.id || "web",
                        createdAt: now,
                        updatedAt: now,
                        links: [],
                        backlinks: [],
                        history: [{ version: 1, editorId: user?.id || "web", updatedAt: now, summary: "웹 대시보드 생성" }],
                      };
                      setGuildConfig({ ...guildConfig, wikiDocuments: [...(guildConfig.wikiDocuments || []), doc] });
                      setNewWiki({ slug: "", title: "", category: "일반", content: "" });
                    }}
                    className="rounded-lg bg-[#5865F2] px-3 py-2 font-bold text-white"
                  >
                    위키 문서 추가
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="위키 본문 (Markdown)"
                  value={newWiki.content}
                  onChange={(e) => setNewWiki({ ...newWiki, content: e.target.value })}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                />
                <div className="space-y-2">
                  {(guildConfig.wikiDocuments || []).map((d: any) => (
                    <div key={d.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161923] px-4 py-2.5">
                      <div>
                        <strong className="text-white">{d.title}</strong> <span className="font-mono text-indigo-400">({d.slug})</span> · v{d.version} · {d.category}
                      </div>
                      <button
                        onClick={() => setGuildConfig({ ...guildConfig, wikiDocuments: guildConfig.wikiDocuments.filter((x: any) => x.id !== d.id) })}
                        className="text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: HELP CONFIG + WARNINGS + AUDIT LOGS */}
          {user && guildConfig && activeTab === "audit" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-3 text-xs">
                <h2 className="text-base font-bold text-white">/도움말 명령어 안내 설정</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="도움말 제목"
                    value={guildConfig.helpConfig?.title || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, helpConfig: { ...guildConfig.helpConfig, title: e.target.value } })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="서포트 서버 URL"
                    value={guildConfig.helpConfig?.supportUrl || ""}
                    onChange={(e) => setGuildConfig({ ...guildConfig, helpConfig: { ...guildConfig.helpConfig, supportUrl: e.target.value } })}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="도움말 설명"
                  value={guildConfig.helpConfig?.description || ""}
                  onChange={(e) => setGuildConfig({ ...guildConfig, helpConfig: { ...guildConfig.helpConfig, description: e.target.value } })}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                />
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-white">최근 제재 및 운영 감사 이력</h2>
                  <input
                    type="text"
                    placeholder="유저 ID 또는 유형 필터..."
                    value={auditFilter}
                    onChange={(e) => setAuditFilter(e.target.value)}
                    className="rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2 text-xs">
                  {(guildConfig.moderationAudit || [])
                    .filter((m: any) => !auditFilter || m.type?.includes(auditFilter) || m.targetId?.includes(auditFilter))
                    .slice(0, 30)
                    .map((m: any) => (
                      <div key={m.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161923] px-4 py-3">
                        <div>
                          <span className="font-mono text-indigo-400 mr-2">[{m.type}]</span>
                          <span className="text-white">대상: {m.targetId}</span>
                          {m.reason && <span className="text-neutral-400 ml-2">— {m.reason}</span>}
                        </div>
                        <span className="text-neutral-500">{new Date(m.createdAt).toLocaleString("ko-KR")}</span>
                      </div>
                    ))}
                  {(!guildConfig.moderationAudit || guildConfig.moderationAudit.length === 0) && (
                    <div className="text-neutral-500 py-4 text-center">기록된 감사 이력이 없습니다.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
