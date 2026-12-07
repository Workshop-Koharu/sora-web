import { NextRequest, NextResponse } from "next/server";
import { dbPool } from "@/lib/db";

export const dynamic = "force-dynamic";

function getDefaultConfig(guildId: string) {
  return {
    guildId,
    verification: {
      enabled: false,
      channelId: "",
      messageId: "",
      methods: [],
      roleMappings: {},
      embedTitle: "{server} 서버 공식 멤버 인증",
      embedDescription: "서버의 원활한 이용과 보안을 위해 인증을 완료해 주세요.\n아래 인증 수단 중 하나를 선택하여 진행하시면 인증 역할({role})이 자동 부여됩니다.",
      embedColor: "#5865F2",
      embedFooter: "",
      embedImageUrl: "",
      embedThumbnailUrl: "",
      showRoleSummary: false,
      updatedAt: new Date().toISOString(),
    },
    welcome: {
      enabled: false,
      channelId: "",
      embedTitle: "환영합니다!",
      embedColor: "#57F287",
      embedImageUrl: "",
      messageTemplate: "환영합니다, {user}님! {server}에 오신 것을 환영해요.",
    },
    goodbye: {
      enabled: false,
      channelId: "",
      embedTitle: "퇴장 안내",
      embedColor: "#747F8D",
      embedImageUrl: "",
      messageTemplate: "{user}님이 서버를 떠나셨습니다.",
    },
    autoRoles: [],
    autoMessages: [],
    tickets: {
      enabled: false,
      channelId: "",
      categoryId: "",
      supportRoleId: "",
      logChannelId: "",
      maxOpenPerUser: 2,
      autoCloseHours: 24,
      welcomeMessage: "문의가 접수되었습니다. 담당 운영진이 곧 확인하여 답변해 드립니다.",
      preOpenModal: true,
      confirmClose: true,
      allowReopen: true,
      embedTitle: "{server} 1:1 고객지원 센터",
      embedDescription: "운영진과의 비공개 문의가 필요하신 경우 아래 메뉴에서 문의 유형을 선택해 주세요.",
      embedColor: "#5865F2",
      embedFooter: "",
      embedImageUrl: "",
      categories: [
        { id: "general", label: "일반 문의", description: "서버 이용 관련 일반 질문" },
        { id: "report", label: "신고 접수", description: "규칙 위반 신고" },
      ],
    },
    ticketSessions: [],
    warnings: [],
    moderationAudit: [],
    wikiDocuments: [],
    wikiCategories: [{ name: "일반" }, { name: "공지" }, { name: "가이드" }],
    points: {},
    shopItems: [
      { id: "vip_role", guildId, name: "VIP 역할", price: 1000, description: "서버 VIP 전용 역할 부여" },
    ],
    verificationSessions: [],
    logging: {
      enabled: true,
      channels: {},
    },
    leveling: {
      enabled: true,
      announcementChannelId: "",
      boosterMultiplier: 1.5,
      cooldownSeconds: 30,
      roleRewards: [],
      channelMultipliers: {},
    },
    antiRaid: {
      enabled: false,
      minAccountAgeDays: 7,
      raidJoinThreshold: 5,
      raidWindowSeconds: 10,
      blockShortUrls: true,
      blockInvites: false,
      profanityFilter: false,
      regexBlacklist: [],
      ghostPingLog: true,
    },
    economy: {
      coinName: "포인트",
      coinSymbol: "P",
      dailyReward: 100,
      workCooldownMinutes: 60,
    },
    helpConfig: {
      title: "Sora 봇 안내 및 명령어 도움말",
      description: "Discord Components V2 기반 서버 관리·보안·커뮤니티 올인원 봇입니다.",
      supportUrl: "https://sora.koharu.live/server",
    },
    operationalHistory: [],
    voiceHub: {
      enabled: false,
      lobbyChannelId: "",
      nameTemplate: "{user}의 음성방",
    },
    confessionChannelId: "",
    rolePanels: [],
    backups: [],
    autoResponders: [],
    scheduledAnnouncements: [],
    bannedWords: [],
    bannedWordAction: "delete",
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guildId = params.id;
  try {
    const res = await dbPool.query("SELECT data FROM guild_configs WHERE guild_id = $1", [guildId]);
    if (res.rows.length > 0) {
      const rowData = res.rows[0].data;
      const data = typeof rowData === "string" ? JSON.parse(rowData) : rowData;
      return NextResponse.json({ ...getDefaultConfig(guildId), ...data });
    }
  } catch (err: any) {
    console.error("GET /api/guilds/[id] Supabase query warning:", err.message);
  }
  return NextResponse.json(getDefaultConfig(guildId));
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guildId = params.id;
  try {
    const updates = await req.json();
    let current = getDefaultConfig(guildId);

    try {
      const curRes = await dbPool.query("SELECT data FROM guild_configs WHERE guild_id = $1", [guildId]);
      if (curRes.rows.length > 0) {
        const rowData = curRes.rows[0].data;
        const d = typeof rowData === "string" ? JSON.parse(rowData) : rowData;
        current = { ...current, ...d };
      }
    } catch {}

    const merged = { ...current, ...updates, guildId };

    await dbPool.query(
      `
      INSERT INTO guild_configs (guild_id, data, updated_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (guild_id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();
    `,
      [guildId, JSON.stringify(merged)]
    );

    return NextResponse.json({ success: true, data: merged });
  } catch (err: any) {
    console.error("POST /api/guilds/[id] Supabase write error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
