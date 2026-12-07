import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guildId = params.id;
  const token = process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN;
  if (!token) {
    return NextResponse.json({ channels: [], roles: [], available: false });
  }

  try {
    const [chRes, roleRes] = await Promise.all([
      fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
        headers: { Authorization: `Bot ${token}` },
        cache: "no-store",
      }),
      fetch(`https://discord.com/api/v10/guilds/${guildId}/roles`, {
        headers: { Authorization: `Bot ${token}` },
        cache: "no-store",
      }),
    ]);

    const rawChannels = chRes.ok ? await chRes.json() : [];
    const rawRoles = roleRes.ok ? await roleRes.json() : [];

    const channels = Array.isArray(rawChannels)
      ? rawChannels
          .filter((c: any) => c.type === 0 || c.type === 5) // GUILD_TEXT or GUILD_ANNOUNCEMENT
          .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
          .map((c: any) => ({ id: c.id, name: c.name }))
      : [];

    const roles = Array.isArray(rawRoles)
      ? rawRoles
          .filter((r: any) => r.id !== guildId && !r.managed)
          .sort((a: any, b: any) => (b.position ?? 0) - (a.position ?? 0))
          .map((r: any) => ({ id: r.id, name: r.name, color: r.color }))
      : [];

    return NextResponse.json({ channels, roles, available: true });
  } catch {
    return NextResponse.json({ channels: [], roles: [], available: false });
  }
}
