import { useState } from 'react';
import { Copy, Check, ArrowUpRight, Terminal } from 'lucide-react';
import {
  BIBTEX_CITATION,
  ORFS_PATCHES,
  QUICKSTART_COMMANDS,
  REPO_META,
} from '../data/sattvaData';

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors"
      style={{
        borderColor: 'rgba(255,255,255,0.2)',
        color: '#E2E8F0',
      }}
    >
      {copied ? (
        <Check className="w-3 h-3 text-[#34D399]" />
      ) : (
        <Copy className="w-3 h-3" />
      )}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function DocsQuickstartPage() {
  const [copiedBib, setCopiedBib] = useState(false);

  const copyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX_CITATION);
      setCopiedBib(true);
      setTimeout(() => setCopiedBib(false), 1600);
    } catch {
      setCopiedBib(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-14">
      <div
        className="border-b pb-5 space-y-2"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span
          className="font-mono text-xs"
          style={{ color: 'var(--accent-copper)' }}
        >
          05 / Docs &amp; Quickstart
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          Setup, Pinned Collateral &amp; Citation
        </h1>
        <p
          className="text-sm max-w-[54ch]"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Offline tests run with zero credentials. Full PnR requires ORFS
          commit <code>{REPO_META.orfsShort}</code> with two local patches.
        </p>
      </div>

      {/* Quickstart Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {QUICKSTART_COMMANDS.map((q) => (
          <div key={q.step} className="cad-frame overflow-hidden flex flex-col">
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between gap-2"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-xs font-semibold"
                  style={{ color: 'var(--accent-copper)' }}
                >
                  {q.step}
                </span>
                <span className="font-display font-semibold text-sm">
                  {q.title}
                </span>
              </div>
              <Terminal
                className="w-3.5 h-3.5"
                style={{ color: 'var(--ink-muted)' }}
              />
            </div>

            <div
              className="p-4 flex-1 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-code)',
                color: 'var(--ink-code)',
              }}
            >
              <pre className="text-[11.5px] font-mono leading-relaxed overflow-x-auto m-0">
                {q.command}
              </pre>
              <div className="flex justify-end">
                <CopyButton text={q.command} />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Pinned ORFS Patches */}
      <section className="cad-frame overflow-x-auto">
        <div
          className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          <h2 className="font-display font-bold text-base">
            Pinned ORFS {REPO_META.orfsShort} Local Patches
          </h2>
          <span
            className="font-mono text-[11px]"
            style={{ color: 'var(--ink-muted)' }}
          >
            Checked by setup_preflight.py
          </span>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr
              className="border-b font-mono text-[11px]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-inset)',
                color: 'var(--ink-muted)',
              }}
            >
              <th className="py-2.5 px-4">Target</th>
              <th className="py-2.5 px-3">Reason</th>
              <th className="py-2.5 px-4">SHA-256</th>
            </tr>
          </thead>
          <tbody>
            {ORFS_PATCHES.map((patch) => (
              <tr
                key={patch.file}
                className="border-b last:border-b-0 align-top"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <td className="py-3 px-4 font-mono text-[11px]">
                  {patch.target}
                </td>
                <td
                  className="py-3 px-3 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {patch.reason}
                </td>
                <td
                  className="py-3 px-4 font-mono text-[11px]"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {patch.sha256.slice(0, 16)}…
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Docs Index + BibTeX */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cad-frame p-5 space-y-4">
          <h2 className="font-display font-bold text-base">
            Repository Documentation
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              'docs/DOCUMENTATION_INDEX.md',
              'docs/product/PRODUCT.md',
              'docs/architecture/RECOVERY.md',
              'docs/reference/CAPABILITIES.md',
              'docs/REPRODUCIBILITY.md',
              'docs/security/THREAT_MODEL.md',
            ].map((docPath) => (
              <a
                key={docPath}
                href={`${REPO_META.repoUrl}/blob/main/${docPath}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-[8px] border text-[11px] font-mono flex items-center justify-between gap-1 hover:bg-[var(--bg-inset)] transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              >
                <span className="truncate">{docPath.replace('docs/', '')}</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 cad-frame p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base">
              Citation (CITATION.cff)
            </h2>
            <button
              type="button"
              onClick={copyBibtex}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer hover:bg-[var(--bg-inset)]"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              {copiedBib ? (
                <Check
                  className="w-3 h-3"
                  style={{ color: 'var(--status-pass)' }}
                />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedBib ? 'Copied' : 'Copy BibTeX'}</span>
            </button>
          </div>
          <pre
            className="p-3 rounded-[8px] text-[11px] font-mono leading-relaxed overflow-x-auto m-0"
            style={{
              backgroundColor: 'var(--bg-code)',
              color: 'var(--ink-code)',
            }}
          >
            {BIBTEX_CITATION}
          </pre>
        </div>
      </section>
    </div>
  );
}
