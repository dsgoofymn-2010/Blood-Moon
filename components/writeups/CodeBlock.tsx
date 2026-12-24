"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

const LANGUAGE_LABELS: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  jsx: "JSX",
  ts: "TypeScript",
  typescript: "TypeScript",
  tsx: "TSX",
  py: "Python",
  python: "Python",
  sh: "Shell",
  shell: "Shell",
  bash: "Bash",
  zsh: "Zsh",
  console: "Console",
  html: "HTML",
  xml: "XML",
  css: "CSS",
  scss: "SCSS",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  ini: "INI",
  sql: "SQL",
  c: "C",
  cpp: "C++",
  "c++": "C++",
  cs: "C#",
  csharp: "C#",
  java: "Java",
  kotlin: "Kotlin",
  go: "Go",
  golang: "Go",
  rust: "Rust",
  rs: "Rust",
  rb: "Ruby",
  ruby: "Ruby",
  php: "PHP",
  lua: "Lua",
  solidity: "Solidity",
  sol: "Solidity",
  txt: "Text",
  text: "Text",
  plaintext: "Text",
  md: "Markdown",
  markdown: "Markdown",
  mdx: "MDX",
  http: "HTTP",
  dockerfile: "Dockerfile",
  diff: "Diff",
  powershell: "PowerShell",
  ps1: "PowerShell",
  asm: "Assembly",
  assembly: "Assembly",
};

export function formatLanguageLabel(language: string | undefined | null): string {
  if (!language) return "Code";
  const key = language.trim().toLowerCase();
  if (!key) return "Code";
  if (LANGUAGE_LABELS[key]) return LANGUAGE_LABELS[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

interface CodeBlockProps {
  children: ReactNode;
  language?: string;
}

function extractCode(container: HTMLElement): string {
  const pre = container.querySelector("pre");
  if (!pre) return "";
  const lines = Array.from(pre.querySelectorAll<HTMLElement>("[data-line]"));
  if (lines.length > 0) {
    return lines.map((line) => line.textContent ?? "").join("\n");
  }
  return pre.textContent ?? "";
}

function legacyCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

/**
 * Wraps Shiki's highlighted <pre> output with a language label and a copy
 * control. The code itself is rendered on the server; this component only adds
 * the toolbar and clipboard interaction.
 */
export function CodeBlock({ children, language }: CodeBlockProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState(language ?? "");
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (detectedLanguage) return;
    const pre = bodyRef.current?.querySelector("pre");
    const domLanguage = pre?.getAttribute("data-language");
    if (domLanguage) setDetectedLanguage(domLanguage);
  }, [detectedLanguage]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const container = bodyRef.current;
    if (!container) return;
    const text = extractCode(container);
    if (!text) {
      setStatus("failed");
      return;
    }

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) copied = legacyCopy(text);

    setStatus(copied ? "copied" : "failed");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus("idle"), 2200);
  }

  const label = formatLanguageLabel(detectedLanguage);

  return (
    <figure className="code-frame">
      <figcaption className="code-frame__bar">
        <span className="code-frame__lang">{label}</span>
        <button
          type="button"
          className="code-frame__copy"
          onClick={handleCopy}
          aria-label={status === "copied" ? `${label} code copied to clipboard` : `Copy ${label} code to clipboard`}
        >
          {status === "copied" ? (
            <Check size={13} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Copy size={13} strokeWidth={1.7} aria-hidden="true" />
          )}
          {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
        </button>
      </figcaption>
      <div ref={bodyRef}>{children}</div>
      <span className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? "Code copied to clipboard."
          : status === "failed"
            ? "Copy failed. Select the code and copy it manually."
            : ""}
      </span>
    </figure>
  );
}
