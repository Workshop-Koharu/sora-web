import { NextRequest, NextResponse } from "next/server";
import { dbPool } from "@/lib/db";

export const dynamic = "force-dynamic";

function parseHexColor(color?: string | number): number {
  if (typeof color === "number" && Number.isFinite(color)) return color;
  if (typeof color === "string") {
    const clean = color.replace("#", "").trim();
    const parsed = parseInt(clean, 16);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0x5865f2;
}

const METHOD_NAMES: Record<string, string> = {
  phone: "전화번호 인증 (Sendwich SMS)",
  email: "이메일 인증 (Resend)",
  button: "버튼 간편 인증",
  captcha: "캡챠 이미지 인증",
};

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guildId = params.id;
  try {
    const body = await req.json();
    const { type, config, guildName } = body;

    if (config) {
      await dbPool.query(
        `
        INSERT INTO guild_configs (guild_id, data, updated_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (guild_id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();
      `,
        [guildId, JSON.stringify({ ...config, guildId })]
      );
    }

    const token = process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN;
    if (!token) {
      return NextResponse.json({
        success: true,
        published: false,
        message: "설정은 Supabase에 저장되었습니다. (웹 서버에 DISCORD_BOT_TOKEN이 없어 디스코드 채널 전송은 봇에서 /인증구성 또는 /문의구성으로 진행해 주세요.)",
      });
    }

    const serverTitle = guildName || "서버";
    let channelId = "";
    let payload: any = null;

    if (type === "verification") {
      const v = config?.verification || {};
      channelId = v.channelId;
      if (!channelId) {
        return NextResponse.json({ success: false, error: "인증 패널 채널 ID를 먼저 입력해 주세요." }, { status: 400 });
      }
      const methods: string[] = Array.isArray(v.methods) && v.methods.length > 0 ? v.methods : ["button"];
      const roleMappings = v.roleMappings || {};
      const roleSummary = methods
        .map((m) => `• **${METHOD_NAMES[m] || m}** → ${roleMappings[m] ? `<@&${roleMappings[m]}>` : "미지정"}`)
        .join("\n");

      const title = (v.embedTitle || "{server} 서버 공식 멤버 인증").replace(/{server}/g, serverTitle);
      const desc = (v.embedDescription || "서버의 원활한 이용과 보안을 위해 아래 인증 수단을 진행해 주세요.").replace(/{server}/g, serverTitle);
      const footer = v.embedFooter ? `\n\n> ${v.embedFooter}` : "";
      const summaryBlock = v.showRoleSummary !== false ? `\n\n${roleSummary}` : "";

      const buttons: any[] = [];
      if (methods.includes("phone")) buttons.push({ type: 2, style: 1, label: "휴대폰 인증 (Sendwich)", custom_id: "user_verify_phone" });
      if (methods.includes("email")) buttons.push({ type: 2, style: 1, label: "이메일 인증", custom_id: "user_verify_email" });
      if (methods.includes("button")) buttons.push({ type: 2, style: 3, label: "간편 인증", custom_id: "user_verify_button" });
      if (methods.includes("captcha")) buttons.push({ type: 2, style: 2, label: "캡챠 인증", custom_id: "user_verify_captcha" });

      const children: any[] = [
        { type: 10, content: `# ${title}\n${desc}${summaryBlock}${footer}` },
      ];
      if (v.embedImageUrl) {
        children.push({
          type: 12,
          items: [{ media: { url: v.embedImageUrl } }],
        });
      }
      children.push({ type: 14, divider: true, spacing: 1 });
      children.push({ type: 1, components: buttons });

      payload = {
        flags: 1 << 15, // IS_COMPONENTS_V2
        components: [
          {
            type: 17,
            accent_color: parseHexColor(v.embedColor),
            components: children,
          },
        ],
      };
    } else if (type === "tickets") {
      const t = config?.tickets || {};
      channelId = t.channelId;
      if (!channelId) {
        return NextResponse.json({ success: false, error: "티켓 패널 채널 ID를 먼저 입력해 주세요." }, { status: 400 });
      }
      const categories = Array.isArray(t.categories) && t.categories.length > 0
        ? t.categories
        : [{ id: "general", label: "일반 문의", description: "서버 이용 관련 일반 질문" }];

      const title = (t.embedTitle || "{server} 1:1 고객지원 센터").replace(/{server}/g, serverTitle);
      const desc = (t.embedDescription || "운영진과의 비공개 문의가 필요하신 경우 아래 메뉴에서 문의 유형을 선택해 주세요.").replace(/{server}/g, serverTitle);
      const footer = t.embedFooter ? `\n\n> ${t.embedFooter}` : "";

      const children: any[] = [
        { type: 10, content: `# ${title}\n${desc}${footer}` },
      ];
      if (t.embedImageUrl) {
        children.push({
          type: 12,
          items: [{ media: { url: t.embedImageUrl } }],
        });
      }
      children.push({ type: 14, divider: true, spacing: 1 });
      children.push({
        type: 1,
        components: [
          {
            type: 3,
            custom_id: "ticket_open_select",
            placeholder: "문의 유형을 선택하세요",
            options: categories.slice(0, 25).map((c: any) => ({
              label: String(c.label || c.id).slice(0, 100),
              value: String(c.id).slice(0, 100),
              description: String(c.description || "").slice(0, 100) || undefined,
            })),
          },
        ],
      });

      payload = {
        flags: 1 << 15,
        components: [
          {
            type: 17,
            accent_color: parseHexColor(t.embedColor),
            components: children,
          },
        ],
      };
    } else {
      return NextResponse.json({ success: false, error: "지원하지 않는 패널 타입입니다." }, { status: 400 });
    }

    const discordRes = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!discordRes.ok) {
      const errText = await discordRes.text();
      return NextResponse.json({
        success: false,
        error: `Discord 전송 실패 (${discordRes.status}): ${errText}`,
      }, { status: 400 });
    }

    const msgData = await discordRes.json();
    return NextResponse.json({
      success: true,
      published: true,
      messageId: msgData.id,
      message: "Supabase 저장 및 Discord 채널 임베드 전송이 완료되었습니다!",
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
