import Link from "next/link";
import { dbPool } from "@/lib/db";
import NotionMarkdown from "@/components/NotionMarkdown";

export const dynamic = "force-dynamic";

export default async function SharedDocPage({
  params,
}: {
  params: { guildId: string; slug: string };
}) {
  const { guildId, slug } = params;
  let doc: any = null;

  try {
    const res = await dbPool.query("SELECT data FROM guild_configs WHERE guild_id = $1", [guildId]);
    if (res.rows.length > 0) {
      const raw = res.rows[0].data;
      const cfg = typeof raw === "string" ? JSON.parse(raw) : raw;
      const list = Array.isArray(cfg?.wikiDocuments) ? cfg.wikiDocuments : [];
      doc = list.find((d: any) => d.slug === slug && !d.archived && d.isPublic);
    }
  } catch {}

  if (!doc) {
    return (
      <div className="min-h-screen bg-[#0b0d14] text-neutral-300 flex flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-2xl font-bold text-white">비공개이거나 존재하지 않는 문서입니다</h1>
        <p className="text-xs text-neutral-400">문서 소유자가 Notion 워크스페이스에서 공개 공유를 켜야 열람할 수 있습니다.</p>
        <Link href="/docs" className="rounded-lg bg-[#5865F2] px-4 py-2 text-xs font-bold text-white">
          Sora Notion 독스로 이동
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0f17] text-neutral-100">
      <div className={`h-32 w-full bg-gradient-to-r ${doc.coverColor || "from-indigo-600/40 via-purple-600/30 to-slate-900"}`} />
      <main className="max-w-3xl mx-auto px-6 -mt-8 pb-20 space-y-6">
        <div className="h-16 w-16 rounded-2xl bg-[#161923] border border-white/10 flex items-center justify-center text-4xl shadow-lg">
          {doc.icon || "📄"}
        </div>
        <div className="space-y-2 border-b border-white/[0.08] pb-5">
          <h1 className="text-3xl font-extrabold text-white">{doc.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
            <span>분류: {doc.category}</span>
            <span>v{doc.version}</span>
            <span>최종 수정: {new Date(doc.updatedAt).toLocaleString("ko-KR")}</span>
          </div>
        </div>
        <NotionMarkdown content={doc.content} />
      </main>
    </div>
  );
}
