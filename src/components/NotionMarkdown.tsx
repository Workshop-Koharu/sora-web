"use client";

import React from "react";

interface NotionMarkdownProps {
  content: string;
  onNavigateSlug?: (slug: string) => void;
  onToggleCheckbox?: (lineIndex: number, checked: boolean) => void;
}

function renderInline(text: string, onNavigateSlug?: (slug: string) => void): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("[[") && token.endsWith("]]")) {
      const slug = token.slice(2, -2).trim();
      tokens.push(
        <button
          key={key++}
          type="button"
          onClick={() => onNavigateSlug?.(slug)}
          className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-1.5 py-0.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/30 underline decoration-indigo-400/50"
        >
          📄 {slug}
        </button>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      tokens.push(
        <code key={key++} className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.85em] text-pink-300">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={key++} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={key++} className="italic text-neutral-200">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        tokens.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 underline hover:text-indigo-300"
          >
            {m[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export default function NotionMarkdown({ content, onNavigateSlug, onToggleCheckbox }: NotionMarkdownProps) {
  const lines = (content || "").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <div key={`code_${i}`} className="my-3 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0d14]">
          {lang && (
            <div className="border-b border-white/[0.06] bg-white/[0.02] px-3 py-1 text-[11px] font-mono text-neutral-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3.5 text-xs font-mono text-neutral-200 leading-relaxed">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      i++;
      continue;
    }

    // Table
    if (line.trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const rawRow = lines[i].trim();
        if (!/^\|[\s\-:|]+\|$/.test(rawRow)) {
          tableRows.push(
            rawRow
              .slice(1, -1)
              .split("|")
              .map((c) => c.trim())
          );
        }
        i++;
      }
      if (tableRows.length > 0) {
        const [header, ...body] = tableRows;
        blocks.push(
          <div key={`tbl_${i}`} className="my-3 overflow-x-auto rounded-xl border border-white/[0.08]">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.04] text-neutral-200">
                <tr>
                  {header.map((h, idx) => (
                    <th key={idx} className="border-b border-white/[0.08] px-3 py-2 font-semibold">
                      {renderInline(h, onNavigateSlug)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-neutral-300">
                {body.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/[0.02]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2">
                        {renderInline(cell, onNavigateSlug)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Callout block (> [!NOTE], > [!TIP], > [!WARNING])
    if (line.trim().startsWith("> [!")) {
      const m = /^>\s*\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\]\s*(.*)$/i.exec(line.trim());
      const kind = (m?.[1] || "NOTE").toUpperCase();
      const bodyLines = [m?.[2] || ""];
      i++;
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        bodyLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const styles: Record<string, string> = {
        NOTE: "border-indigo-500/40 bg-indigo-500/10 text-indigo-200",
        TIP: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
        WARNING: "border-amber-500/40 bg-amber-500/10 text-amber-200",
        CAUTION: "border-red-500/40 bg-red-500/10 text-red-200",
        IMPORTANT: "border-purple-500/40 bg-purple-500/10 text-purple-200",
      };
      const icons: Record<string, string> = { NOTE: "💡", TIP: "✅", WARNING: "⚠️", CAUTION: "🚨", IMPORTANT: "📌" };
      blocks.push(
        <div key={`call_${i}`} className={`my-3 rounded-xl border p-3.5 text-xs leading-relaxed ${styles[kind] || styles.NOTE}`}>
          <div className="font-bold mb-1">{icons[kind] || "💡"} {kind}</div>
          <div className="whitespace-pre-wrap">{bodyLines.filter(Boolean).join("\n")}</div>
        </div>
      );
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3_${i}`} className="mt-5 mb-2 text-base font-bold text-white">
          {renderInline(line.slice(4), onNavigateSlug)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={`h2_${i}`} className="mt-6 mb-2 text-lg font-bold text-white border-b border-white/[0.06] pb-1.5">
          {renderInline(line.slice(3), onNavigateSlug)}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      blocks.push(
        <h1 key={`h1_${i}`} className="mt-6 mb-3 text-2xl font-extrabold text-white">
          {renderInline(line.slice(2), onNavigateSlug)}
        </h1>
      );
    } else if (line.trim() === "---" || line.trim() === "***") {
      blocks.push(<hr key={`hr_${i}`} className="my-4 border-white/[0.08]" />);
    } else if (/^-\s+\[( |x|X)\]\s+/.test(line.trim())) {
      const lineIdx = i;
      const checked = /^-\s+\[(x|X)\]/.test(line.trim());
      const label = line.trim().replace(/^-\s+\[( |x|X)\]\s+/, "");
      blocks.push(
        <label key={`todo_${i}`} className="flex items-start gap-2.5 my-1 text-sm text-neutral-200 cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={() => onToggleCheckbox?.(lineIdx, !checked)}
            className="mt-1 rounded border-white/20 bg-[#10121a] accent-[#5865F2]"
          />
          <span className={checked ? "line-through text-neutral-500" : ""}>{renderInline(label, onNavigateSlug)}</span>
        </label>
      );
    } else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      blocks.push(
        <div key={`li_${i}`} className="flex items-start gap-2 my-1 pl-2 text-sm text-neutral-300">
          <span className="text-indigo-400 mt-1">•</span>
          <span>{renderInline(line.trim().slice(2), onNavigateSlug)}</span>
        </div>
      );
    } else if (line.trim().startsWith("> ")) {
      blocks.push(
        <blockquote key={`bq_${i}`} className="my-2 border-l-2 border-indigo-400/60 pl-3 text-sm italic text-neutral-300">
          {renderInline(line.trim().slice(2), onNavigateSlug)}
        </blockquote>
      );
    } else if (line.trim() === "") {
      blocks.push(<div key={`sp_${i}`} className="h-2" />);
    } else {
      blocks.push(
        <p key={`p_${i}`} className="my-1.5 text-sm text-neutral-200 leading-relaxed">
          {renderInline(line, onNavigateSlug)}
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-0.5">{blocks}</div>;
}
