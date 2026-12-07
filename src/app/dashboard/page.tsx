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
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);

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
        setSaveMsg({ ok: true, text: "Supabase 데이터베이스에 저장되었습니다." });
      } else {
        setSaveMsg({ ok: false, text: json.error || "저장 실패" });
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

  return (
    <div className="flex min-h-screen bg-[#0c0d12] text-[#dbdee1]">
      {/* Left Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/[0.06] bg-[#10121a] p-4">
        <Link href="/" className="flex items-center gap-3 px-2 py-2 mb-4">
          <img src="/assets/logo-sora.png" alt="Sora" className="h-8 w-8 rounded-xl bg-[#181b26] p-1" />
          <span className="font-bold text-white">Sora 대시보드</span>
        </Link>

        {/* Search Guild */}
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
            { id: "overview", label: "개요", icon: Sliders },
            { id: "verify", label: "인증 · 안티레이드", icon: Shield },
            { id: "greet", label: "입장 · 퇴장 · 자동화", icon: Bell },
            { id: "tickets", label: "1:1 문의 티켓", icon: MessageSquare },
            { id: "logging", label: "개별 로그 (18종)", icon: Activity },
            { id: "leveling", label: "레벨링 · 포인트 경제", icon: Award },
            { id: "community", label: "음성방 · 대나무숲 · 백업", icon: Settings },
            { id: "audit", label: "감사 로그 & 이력", icon: FileText },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabId)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 transition ${
                activeTab === item.id
                  ? "bg-[#5865F2]/15 text-white border border-[#5865F2]/30"
                  : "text-neutral-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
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
      <main className="flex-1 flex flex-col">
        {/* Top Bar */}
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
                관리자 권한이 있는 서버의 인증, 로그 채널 18종, 티켓, 레벨링, 안티레이드 설정을 실시간으로 제어하려면 로그인해 주세요.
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

          {user && guildConfig && activeTab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6">
                <div className="text-xs font-mono text-indigo-400 mb-1">SORA CONTROL PANEL</div>
                <h1 className="text-xl font-bold text-white">서버 통합 관리 개요</h1>
                <p className="text-xs text-neutral-400 mt-1">
                  여기서 변경한 모든 설정은 Supabase PostgreSQL을 통해 디스코드 봇에 실시간 반영됩니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-white/[0.06] bg-[#12141c] p-4">
                  <div className="text-xs text-neutral-400">인증 상태</div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {guildConfig.verification?.enabled ? "활성화됨" : "비활성"}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#12141c] p-4">
                  <div className="text-xs text-neutral-400">개별 로그 채널</div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {Object.values(guildConfig.logging?.channels || {}).filter(Boolean).length} / 18개
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#12141c] p-4">
                  <div className="text-xs text-neutral-400">안티레이드</div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {guildConfig.antiRaid?.enabled ? "보호 가동 중" : "비활성"}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#12141c] p-4">
                  <div className="text-xs text-neutral-400">누적 위키 / 티켓</div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {guildConfig.wikiDocuments?.length || 0} / {guildConfig.ticketSessions?.length || 0}
                  </div>
                </div>
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "verify" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <h2 className="text-base font-bold text-white">보안 인증 수단 및 역할 매핑</h2>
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

              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">안티레이드 보호 설정</h2>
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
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
                    <label className="block text-neutral-400 mb-1">동시 입장 경보 임계치</label>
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
                    <label className="block text-neutral-400 mb-1">격리 역할 ID (선택)</label>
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
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "greet" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">가입 환영 안내</h2>
                  <button
                    onClick={() =>
                      setGuildConfig({
                        ...guildConfig,
                        welcome: { ...guildConfig.welcome, enabled: !guildConfig.welcome?.enabled },
                      })
                    }
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      guildConfig.welcome?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                    }`}
                  >
                    {guildConfig.welcome?.enabled ? "ON" : "OFF"}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="전송 채널 ID"
                  value={guildConfig.welcome?.channelId || ""}
                  onChange={(e) =>
                    setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, channelId: e.target.value } })
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={3}
                  value={guildConfig.welcome?.messageTemplate || ""}
                  onChange={(e) =>
                    setGuildConfig({ ...guildConfig, welcome: { ...guildConfig.welcome, messageTemplate: e.target.value } })
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">퇴장 안내</h2>
                  <button
                    onClick={() =>
                      setGuildConfig({
                        ...guildConfig,
                        goodbye: { ...guildConfig.goodbye, enabled: !guildConfig.goodbye?.enabled },
                      })
                    }
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      guildConfig.goodbye?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                    }`}
                  >
                    {guildConfig.goodbye?.enabled ? "ON" : "OFF"}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="전송 채널 ID"
                  value={guildConfig.goodbye?.channelId || ""}
                  onChange={(e) =>
                    setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, channelId: e.target.value } })
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={3}
                  value={guildConfig.goodbye?.messageTemplate || ""}
                  onChange={(e) =>
                    setGuildConfig({ ...guildConfig, goodbye: { ...guildConfig.goodbye, messageTemplate: e.target.value } })
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "tickets" && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
              <h2 className="text-base font-bold text-white">1:1 고객지원 티켓 세부 설정</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-neutral-400 mb-1">담당 역할 ID</label>
                  <input
                    type="text"
                    value={guildConfig.tickets?.supportRoleId || ""}
                    onChange={(e) =>
                      setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, supportRoleId: e.target.value } })
                    }
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">티켓 생성 카테고리 ID</label>
                  <input
                    type="text"
                    value={guildConfig.tickets?.categoryId || ""}
                    onChange={(e) =>
                      setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, categoryId: e.target.value } })
                    }
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">트랜스크립트 로그 채널 ID</label>
                  <input
                    type="text"
                    value={guildConfig.tickets?.logChannelId || ""}
                    onChange={(e) =>
                      setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, logChannelId: e.target.value } })
                    }
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">유저당 동시 제한 수</label>
                  <input
                    type="number"
                    value={guildConfig.tickets?.maxOpenPerUser ?? 2}
                    onChange={(e) =>
                      setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, maxOpenPerUser: Number(e.target.value) } })
                    }
                    className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="block text-neutral-400 mb-1">티켓 개설 인사말</label>
                <textarea
                  rows={2}
                  value={guildConfig.tickets?.welcomeMessage || ""}
                  onChange={(e) =>
                    setGuildConfig({ ...guildConfig, tickets: { ...guildConfig.tickets, welcomeMessage: e.target.value } })
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                />
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "logging" && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">개별 이벤트 로그 채널 (18종)</h2>
                  <p className="text-xs text-neutral-400 mt-0.5">각 이벤트별로 기록을 전송할 Discord 채널 ID를 지정하세요.</p>
                </div>
                <button
                  onClick={() =>
                    setGuildConfig({
                      ...guildConfig,
                      logging: { ...guildConfig.logging, enabled: !guildConfig.logging?.enabled },
                    })
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    guildConfig.logging?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                  }`}
                >
                  {guildConfig.logging?.enabled ? "로깅 활성" : "로깅 비활성"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {LOG_EVENTS.map((ev) => (
                  <div key={ev.key} className="rounded-xl border border-white/[0.06] bg-[#161923] p-3 space-y-1.5">
                    <label className="block font-semibold text-white">{ev.label}</label>
                    <input
                      type="text"
                      placeholder="채널 ID (비워두면 미사용)"
                      value={guildConfig.logging?.channels?.[ev.key] || ""}
                      onChange={(e) =>
                        setGuildConfig({
                          ...guildConfig,
                          logging: {
                            ...guildConfig.logging,
                            channels: {
                              ...(guildConfig.logging?.channels || {}),
                              [ev.key]: e.target.value,
                            },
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

          {user && guildConfig && activeTab === "leveling" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">레벨링 & 경험치 설정</h2>
                  <button
                    onClick={() =>
                      setGuildConfig({
                        ...guildConfig,
                        leveling: { ...guildConfig.leveling, enabled: !guildConfig.leveling?.enabled },
                      })
                    }
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      guildConfig.leveling?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                    }`}
                  >
                    {guildConfig.leveling?.enabled ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">축하 알림 채널 ID</label>
                    <input
                      type="text"
                      value={guildConfig.leveling?.announcementChannelId || ""}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, announcementChannelId: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">서버 부스터 XP 배율</label>
                    <input
                      type="number"
                      step="0.1"
                      value={guildConfig.leveling?.boosterMultiplier ?? 1.5}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, boosterMultiplier: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">XP 획득 쿨다운 (초)</label>
                    <input
                      type="number"
                      value={guildConfig.leveling?.cooldownSeconds ?? 30}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, leveling: { ...guildConfig.leveling, cooldownSeconds: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Coins className="h-4 w-4 text-amber-400" />
                  포인트 경제 커스텀
                </h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">화폐 이름</label>
                    <input
                      type="text"
                      value={guildConfig.economy?.coinName || "포인트"}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, economy: { ...guildConfig.economy, coinName: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">화폐 기호</label>
                    <input
                      type="text"
                      value={guildConfig.economy?.coinSymbol || "P"}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, economy: { ...guildConfig.economy, coinSymbol: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">아르바이트 쿨다운 (분)</label>
                    <input
                      type="number"
                      value={guildConfig.economy?.workCooldownMinutes ?? 60}
                      onChange={(e) =>
                        setGuildConfig({ ...guildConfig, economy: { ...guildConfig.economy, workCooldownMinutes: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "community" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">임시 음성방 (Voice Hub)</h2>
                    <button
                      onClick={() =>
                        setGuildConfig({
                          ...guildConfig,
                          voiceHub: { ...guildConfig.voiceHub, enabled: !guildConfig.voiceHub?.enabled },
                        })
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        guildConfig.voiceHub?.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-neutral-400"
                      }`}
                    >
                      {guildConfig.voiceHub?.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-neutral-400 mb-1">방 만들기 로비 음성 채널 ID</label>
                      <input
                        type="text"
                        value={guildConfig.voiceHub?.lobbyChannelId || ""}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            voiceHub: { ...guildConfig.voiceHub, lobbyChannelId: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">방 이름 템플릿 ({"{user}"} 치환)</label>
                      <input
                        type="text"
                        value={guildConfig.voiceHub?.nameTemplate || "{user}의 음성방"}
                        onChange={(e) =>
                          setGuildConfig({
                            ...guildConfig,
                            voiceHub: { ...guildConfig.voiceHub, nameTemplate: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
                  <h2 className="text-base font-bold text-white">익명 대나무숲 (/익명전송)</h2>
                  <div className="text-xs">
                    <label className="block text-neutral-400 mb-1">익명 메시지 전송 채널 ID</label>
                    <input
                      type="text"
                      placeholder="비워두면 명령어 실행 채널에 전송"
                      value={guildConfig.confessionChannelId || ""}
                      onChange={(e) => setGuildConfig({ ...guildConfig, confessionChannelId: e.target.value })}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#10121a] px-3 py-2 text-white"
                    />
                  </div>
                  <h3 className="text-sm font-bold text-white pt-2">서버 백업 스냅샷 ({guildConfig.backups?.length || 0}개)</h3>
                  <div className="space-y-1.5 text-xs">
                    {(guildConfig.backups || []).slice(0, 4).map((b: any) => (
                      <div key={b.id} className="rounded-lg border border-white/[0.06] bg-[#161923] px-3 py-2 flex justify-between">
                        <span className="font-mono text-indigo-400">{b.id}</span>
                        <span className="text-neutral-400">채널 {b.channelCount} / 역할 {b.roleCount}</span>
                      </div>
                    ))}
                    {(!guildConfig.backups || guildConfig.backups.length === 0) && (
                      <div className="text-neutral-500">디스코드에서 `/서버백업 생성` 을 실행하세요.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {user && guildConfig && activeTab === "audit" && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-4">
              <h2 className="text-base font-bold text-white">최근 제재 및 운영 감사 이력</h2>
              <div className="space-y-2 text-xs">
                {(guildConfig.moderationAudit || []).slice(0, 20).map((m: any) => (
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
          )}
        </div>
      </main>
    </div>
  );
}
