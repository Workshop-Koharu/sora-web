"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Shield,
  MessageSquare,
  BookOpen,
  Coins,
  ArrowRight,
  LogIn,
  Lock,
  Smartphone,
  Mail,
  Sliders,
  ExternalLink,
  Server,
  Clock,
  Layers,
  ChevronDown,
  Terminal,
  Activity,
  Award,
  Check,
  Languages,
} from "lucide-react";

type Lang = "ko" | "en" | "ja";

const COPY = {
  ko: {
    navMap: "기능 지도",
    navProtect: "보안·로그",
    navGrow: "레벨·경제",
    navSim: "라이브 체험",
    navDash: "대시보드",
    navFaq: "자주 묻는 질문",
    loginBtn: "대시보드 로그인",
    badge: "Discord Components V2 · 글로벌 서버 매니지먼트",
    heroTitle: "하나의 봇으로 끝내는\n차세대 서버 운영, Sora",
    heroDesc:
      "Sendwich SMS 휴대폰 인증, Resend 이메일 인증, 18종 개별 이벤트 로그, 실시간 GIF 미니게임과 레벨링, 위키 지식 엔진까지. 모든 설정을 웹 대시보드와 Discord V2 UI에서 동기화합니다.",
    inviteBtn: "Sora 봇 초대하기",
    supportBtn: "공식 서포트 서버",
    simTitle: "Sora V2 인터랙션 미리보기",
    simSub: "실제 디스코드에서 동작하는 Components V2 패널을 체험해 보세요.",
    footerPolicy: "이용약관 및 개인정보처리방침",
  },
  en: {
    navMap: "Features",
    navProtect: "Security & Logs",
    navGrow: "Leveling & Economy",
    navSim: "Live Demo",
    navDash: "Dashboard",
    navFaq: "FAQ",
    loginBtn: "Open Dashboard",
    badge: "Discord Components V2 · Global Server Management",
    heroTitle: "Next-Gen Server Operations\nUnified in Sora",
    heroDesc:
      "Sendwich SMS & Resend Email verification, 18 granular event log channels, real-time animated GIF games, leveling, and server wiki engine — synced seamlessly with the web dashboard.",
    inviteBtn: "Invite Sora Bot",
    supportBtn: "Support Server",
    simTitle: "Sora V2 Interaction Preview",
    simSub: "Preview the live Discord Components V2 panels right in your browser.",
    footerPolicy: "Terms & Privacy Policy",
  },
  ja: {
    navMap: "機能マップ",
    navProtect: "セキュリティ・ログ",
    navGrow: "レベル・経済",
    navSim: "ライブ体験",
    navDash: "ダッシュボード",
    navFaq: "よくある質問",
    loginBtn: "ダッシュボード",
    badge: "Discord Components V2 · グローバルサーバー管理",
    heroTitle: "次世代のサーバー運営を\nひとつのボットで、Sora",
    heroDesc:
      "Sendwich SMS・Resendメール認証、18種の個別ログチャンネル、リアルタイムGIFミニゲーム、レベリング、サーバーWikiまで。Webダッシュボードと完全同期します。",
    inviteBtn: "Sora Bot を招待",
    supportBtn: "サポートサーバー",
    simTitle: "Sora V2 プレビュー",
    simSub: "Discord Components V2 パネルをブラウザ上で体験できます。",
    footerPolicy: "利用規約・プライバシーポリシー",
  },
};

export default function SoraHomePage() {
  const [lang, setLang] = useState<Lang>("ko");
  const [simTab, setSimTab] = useState<"verify" | "logging" | "wheel" | "ticket">("verify");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = COPY[lang];

  const faqs = [
    {
      q: "어느 서버에서나 Sora 봇을 사용할 수 있나요?",
      a: "네! 글로벌 멀티 길드 아키텍처로 설계되어 전 세계 어떤 Discord 서버에 초대하더라도 즉시 독립 데이터베이스가 생성되어 바로 사용할 수 있습니다.",
    },
    {
      q: "휴대폰 인증과 이메일 인증은 안전한가요?",
      a: "Sendwich API(SMS 점유 인증) 및 Resend(6자리 OTP)를 사용하며, 대한민국 개인정보보호법에 따른 독립 약관 모달 동의를 거친 후에만 인증이 진행됩니다.",
    },
    {
      q: "18종 로그 채널을 각각 다른 채널로 지정할 수 있나요?",
      a: "네. 디스코드 `/로그설정` 명령어 또는 웹 대시보드의 로그 탭에서 메시지 삭제, 수정, 입장, 퇴장, 음성, 제재, 티켓 등 18가지 이벤트를 원하는 채널에 개별 매핑할 수 있습니다.",
    },
    {
      q: "인증 수단마다 다른 역할을 주거나 같은 역할을 줄 수 있나요?",
      a: "`/인증구성` 마법사에서 수단별로 각각 역할을 지정할 수 있으며, 동일한 역할을 지급하는 수단이 2개 이상인 경우 중복 인증을 자동으로 방지합니다.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0d12] text-[#dbdee1] selection:bg-indigo-600 selection:text-white">
      {/* Subtle static dot grid — zero neon */}
      <div
        className="fixed inset-0 -z-10 opacity-25 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ffffff16 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0c0d12]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-xl border border-white/[0.08] bg-[#161824] p-1 flex items-center justify-center">
              <img src="/assets/logo-sora.png" alt="Sora" className="h-full w-full object-contain" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-white tracking-tight">Sora</span>
              <span className="rounded-md border border-white/[0.08] bg-[#191b26] px-1.5 py-0.5 text-[10px] font-semibold text-neutral-400">
                Components V2
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-neutral-400">
            <a href="#features" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">01</span>
              {t.navMap}
            </a>
            <a href="#security" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">02</span>
              {t.navProtect}
            </a>
            <a href="#economy" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">03</span>
              {t.navGrow}
            </a>
            <a href="#experience" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">04</span>
              {t.navSim}
            </a>
            <a href="#faq" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">05</span>
              {t.navFaq}
            </a>
            <Link href="/policy" className="hover:text-white transition flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-neutral-500">06</span>
              약관/정책
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === "ko" ? "en" : lang === "en" ? "ja" : "ko")}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#141620] px-2.5 py-1.5 text-xs font-semibold text-neutral-300 hover:bg-[#1c1f2e] transition"
            >
              <Languages className="h-3.5 w-3.5 text-indigo-400" />
              {lang === "ko" ? "한국어" : lang === "en" ? "EN" : "日本語"}
            </button>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#4752c4] transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t.loginBtn}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-6 pt-20 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#141620] px-3.5 py-1.5 text-xs font-semibold text-neutral-300">
                <Layers className="h-3.5 w-3.5 text-indigo-400" />
                {t.badge}
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white whitespace-pre-line leading-[1.18]">
                {t.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-2xl">
                {t.heroDesc}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/invite"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-5 py-3 text-sm font-bold text-white hover:bg-[#4752c4] transition"
                >
                  {t.inviteBtn}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141620] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1c1f2e] transition"
                >
                  <Sliders className="h-4 w-4 text-neutral-400" />
                  {t.navDash}
                </Link>
                <Link
                  href="/server"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141620] px-5 py-3 text-sm font-semibold text-neutral-300 hover:text-white hover:bg-[#1c1f2e] transition"
                >
                  <ExternalLink className="h-4 w-4 text-neutral-400" />
                  {t.supportBtn}
                </Link>
              </div>
            </div>

            {/* Right Clean Status Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                  <div className="flex items-center gap-3">
                    <img src="/assets/logo-sora.png" alt="Sora" className="h-10 w-10 rounded-xl bg-[#191b26] p-1" />
                    <div>
                      <div className="text-sm font-bold text-white">Sora Global Engine</div>
                      <div className="text-xs text-neutral-400">Supabase PostgreSQL + Discord V2</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    정상 가동
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/[0.06] bg-[#161923] p-3.5">
                    <div className="text-neutral-400">인증 수단</div>
                    <div className="mt-1 text-base font-bold text-white">4종 통합</div>
                    <div className="text-[11px] text-neutral-500">SMS · 이메일 · 캡챠 · 버튼</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#161923] p-3.5">
                    <div className="text-neutral-400">개별 이벤트 로그</div>
                    <div className="mt-1 text-base font-bold text-white">18종 채널 분리</div>
                    <div className="text-[11px] text-neutral-500">삭제·수정·음성·제재·인증</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#161923] p-3.5">
                    <div className="text-neutral-400">실시간 GIF 엔진</div>
                    <div className="mt-1 text-base font-bold text-white">동적 렌더링</div>
                    <div className="text-[11px] text-neutral-500">돌림판·슬롯·룰렛·레벨업</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#161923] p-3.5">
                    <div className="text-neutral-400">슬래시 명령어</div>
                    <div className="mt-1 text-base font-bold text-white">75+ 커맨드</div>
                    <div className="text-[11px] text-neutral-500">관리·위키·티켓·유틸·경제</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-14 border-t border-white/[0.06]">
          <div className="mb-10">
            <div className="text-xs font-mono text-indigo-400 mb-2">01 · CORE MODULES</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">서버 운영에 필요한 모든 시스템</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Smartphone,
                title: "4종 다중 인증 & 역할 매핑",
                desc: "Sendwich SMS, Resend 이메일, 이미지 캡챠, 버튼 인증을 원하는 조합으로 구성하고 수단별 다른 역할을 지급합니다.",
              },
              {
                icon: Activity,
                title: "18종 개별 이벤트 로그",
                desc: "메시지 삭제/수정, 멤버 입퇴장, 음성 채널 이동, 역할/채널/웹훅 변경까지 18개 채널에 세밀하게 기록합니다.",
              },
              {
                icon: Shield,
                title: "안티레이드 & 채널 권한 제어",
                desc: "신규 계정 격리, 동시 테러 감지, 피싱/정규식 차단과 함께 /채널설정에서 Discord 모든 채널 권한을 편집합니다.",
              },
              {
                icon: MessageSquare,
                title: "고도화 1:1 문의 티켓",
                desc: "사전 접수 모달, 카테고리별 담당 역할 멘션, 담당자 배정(Claim), HTML 트랜스크립트 자동 백업을 지원합니다.",
              },
              {
                icon: Coins,
                title: "실시간 GIF 미니게임 & 포인트",
                desc: "돌아가는 돌림판, 슬롯머신, 러시안룰렛, 동전던지기, 아르바이트를 실시간 생성 GIF와 함께 즐깁니다.",
              },
              {
                icon: BookOpen,
                title: "버전 관리 위키 & 유틸리티",
                desc: "충돌 감지 위키 편집, 분류 계층, 순환참조 방지 문서 연결과 17종의 생산성 유틸리티 도구를 제공합니다.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-white/[0.06] bg-[#12141c] p-6 hover:border-white/[0.14] transition"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#181b26]">
                  <item.icon className="h-5 w-5 text-indigo-400" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Economy */}
        <section id="security" className="mx-auto max-w-7xl px-6 py-14 border-t border-white/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-white/[0.06] bg-[#12141c] p-7 space-y-4">
              <div className="text-xs font-mono text-indigo-400">02 · SECURITY & LOGGING</div>
              <h3 className="text-xl font-bold text-white">빈틈없는 서버 보안과 감사 이력</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                모든 제재(/경고, /타임아웃, /킥, /밴)와 설정 변경은 서버별 운영 이력에 기록되며, 권한이 없는 사용자에게는 관리자 명령어가 노출되지 않습니다.
              </p>
              <ul className="space-y-2 text-xs text-neutral-300 pt-2">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Sendwich 무료/유료 플랜 호환 SMS 점유 인증</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> 휴대폰/이메일 개별 개인정보처리방침 선행 동의 모달</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Supabase PostgreSQL 기반 서버·유저별 데이터 완전 분리</li>
              </ul>
            </div>

            <div id="economy" className="rounded-2xl border border-white/[0.06] bg-[#12141c] p-7 space-y-4">
              <div className="text-xs font-mono text-indigo-400">03 · LEVELING & ECONOMY</div>
              <h3 className="text-xl font-bold text-white">채팅과 음성을 아우르는 성장 시스템</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                음성 채널 마이크 활성 상태 감지와 스팸 방지 쿨다운으로 공정한 경험치를 지급하며, 레벨 달성 시 애니메이션 GIF 축하 카드와 보상 역할을 자동 부여합니다.
              </p>
              <ul className="space-y-2 text-xs text-neutral-300 pt-2">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-400" /> 서버 부스터 패시브 배율 & 채널별 XP 배율 설정</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-400" /> Jimp + omggif 기반 고화질 랭크 카드 및 실시간 GIF 게임</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-400" /> 출석체크 스트릭, P2P 송금, 역할 상점 및 인벤토리</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Live Simulator */}
        <section id="experience" className="mx-auto max-w-7xl px-6 py-14 border-t border-white/[0.06]">
          <div className="mb-8">
            <div className="text-xs font-mono text-indigo-400 mb-2">04 · INTERACTIVE PREVIEW</div>
            <h2 className="text-2xl font-bold text-white">{t.simTitle}</h2>
            <p className="text-xs text-neutral-400 mt-1">{t.simSub}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#12141c] overflow-hidden">
            <div className="flex flex-wrap border-b border-white/[0.06] bg-[#151822] px-4 pt-3 gap-2">
              {[
                { id: "verify", label: "/인증구성" },
                { id: "logging", label: "/로그설정 (18종)" },
                { id: "wheel", label: "/돌림판 (GIF)" },
                { id: "ticket", label: "/문의구성" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSimTab(tab.id as any)}
                  className={`px-4 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition ${
                    simTab === tab.id
                      ? "border-indigo-500 text-white bg-[#12141c]"
                      : "border-transparent text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              <div className="rounded-xl border-l-4 border-[#5865F2] bg-[#1e1f22] p-5 space-y-3 max-w-2xl">
                {simTab === "verify" && (
                  <>
                    <div className="text-sm font-bold text-white">KCS 서버 공식 멤버 인증 (Components V2)</div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      • 전화번호 인증 (Sendwich SMS) → @인증유저<br />
                      • 이메일 인증 (Resend) → @이메일인증<br />
                      • 캡챠 이미지 인증 → @멤버
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="rounded-md bg-[#5865F2] px-3 py-1.5 text-xs font-semibold text-white">휴대폰 인증 (Sendwich)</span>
                      <span className="rounded-md bg-[#5865F2] px-3 py-1.5 text-xs font-semibold text-white">이메일 인증</span>
                      <span className="rounded-md bg-[#248046] px-3 py-1.5 text-xs font-semibold text-white">간편 인증</span>
                    </div>
                  </>
                )}
                {simTab === "logging" && (
                  <>
                    <div className="text-sm font-bold text-white">개별 이벤트 로그 채널 매핑</div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      메시지 삭제(#msg-log), 메시지 수정(#msg-log), 음성 상태(#voice-log), 제재(#mod-log), 인증(#verify-log), 티켓(#ticket-log) 등 18개 이벤트별로 채널을 독립 지정할 수 있습니다.
                    </p>
                  </>
                )}
                {simTab === "wheel" && (
                  <>
                    <div className="text-sm font-bold text-white">행운의 돌림판 — 실시간 회전 GIF</div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      26프레임 감속 회전 애니메이션이 서버에서 직접 렌더링되어 `wheel.gif` 로 첨부되며, 당첨 배율(0X ~ 5X)에 따라 포인트가 즉시 정산됩니다.
                    </p>
                  </>
                )}
                {simTab === "ticket" && (
                  <>
                    <div className="text-sm font-bold text-white">1:1 고객지원 센터 (티켓 커스텀)</div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      유저가 문의 유형을 선택하면 사전 접수 모달을 거쳐 비공개 채널이 열리고, 종료 시 HTML 트랜스크립트가 로그 채널에 보관됩니다.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-7xl px-6 py-14 border-t border-white/[0.06]">
          <div className="mb-8">
            <div className="text-xs font-mono text-indigo-400 mb-2">05 · FAQ</div>
            <h2 className="text-2xl font-bold text-white">자주 묻는 질문</h2>
          </div>

          <div className="space-y-3 max-w-3xl">
            {faqs.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-white/[0.06] bg-[#12141c]">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 text-neutral-400 transition ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-white/[0.06] px-5 py-4 text-xs text-neutral-400 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-[#0a0b0f] py-8">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-xs text-neutral-500">
          <div>© 2026 Sora Bot · KCS - Koharu Coding Server</div>
          <div className="flex items-center gap-5">
            <Link href="/policy" className="hover:text-neutral-300 transition">{t.footerPolicy}</Link>
            <Link href="/dashboard" className="hover:text-neutral-300 transition">{t.navDash}</Link>
            <Link href="/server" className="hover:text-neutral-300 transition">{t.supportBtn}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
