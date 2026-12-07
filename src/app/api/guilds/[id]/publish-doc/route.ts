import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { channelId, doc, customEmbed } = await req.json();
    const token = process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN;

    if (!token) {
      return NextResponse.json({
        success: false,
        error: "서버에 DISCORD_BOT_TOKEN이 설정되어 있지 않습니다.",
      }, { status: 400 });
    }

    const ch = String(channelId || "").trim();
    if (!ch) {
      return NextResponse.json({ success: false, error: "전송할 텍스트 채널 ID를 입력하세요." }, { status: 400 });
    }

    let payload: any;
    if (customEmbed) {
      const hex = String(customEmbed.color || "#5865F2").replace("#", "").trim();
      const accentColor = parseInt(hex, 16) || 0x5865f2;
      const children: any[] = [
        {
          type: 10,
          content: `# ${customEmbed.title || "공지"}\n${customEmbed.description || ""}${customEmbed.footer ? `\n\n> ${customEmbed.footer}` : ""}`,
        },
      ];
      if (customEmbed.imageUrl) {
        children.push({ type: 12, items: [{ media: { url: customEmbed.imageUrl } }] });
      }
      payload = {
        flags: 1 << 15,
        components: [{ type: 17, accent_color: accentColor, components: children }],
      };
    } else if (doc) {
      const preview = String(doc.content || "").slice(0, 3200);
      const tags = Array.isArray(doc.tags) && doc.tags.length > 0 ? `\n\n> 태그: ${doc.tags.map((t: string) => `#${t}`).join(" ")}` : "";
      payload = {
        flags: 1 << 15,
        components: [
          {
            type: 17,
            accent_color: 0x5865f2,
            components: [
              {
                type: 10,
                content: `# ${doc.icon || "📄"} ${doc.title}\n${preview}${tags}`,
              },
            ],
          },
        ],
      };
    } else {
      return NextResponse.json({ success: false, error: "전송할 데이터가 없습니다." }, { status: 400 });
    }

    const res = await fetch(`https://discord.com/api/v10/channels/${ch}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ success: false, error: `Discord 전송 실패 (${res.status}): ${errText}` }, { status: 400 });
    }

    const msg = await res.json();
    return NextResponse.json({ success: true, messageId: msg.id, message: `Discord 채널에 전송되었습니다! (ID: ${msg.id})` });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
