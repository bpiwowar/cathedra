// Widgets of the engine itself (registered in main.tsx next to `todo-note`),
// used by functions of lib/slides.typ.
import React from "react";
import { createPortal } from "react-dom";
import { t } from "./i18n";

// `#svg-object(path("x.svg"))`: the SVG as a document of its own (slide-app's
// `<object>`), so that its links, hover styles and scripts work. The PDF
// shows it as a picture (the widget's fallback).
export function SvgObject({ svg }: { svg: string }) {
  const url = React.useMemo(() => URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), [svg]);
  React.useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <object type="image/svg+xml" data={url} style={{ width: "100%", height: "100%", display: "block" }} />;
}

// The ⓒ of a page with sources (`sources-mark()` in the template's footer:
// `#source(…)`, `#img(…, origin:)`): a click lists them, with their links.
type Source = { title?: string | null; author?: string | null; year?: string | null; url?: string | null;
  date?: string | null; archive?: string | null };
// The mark itself is drawn on the page: this is a clickable area over it.
export function Sources({ sources }: { sources: Source[] }) {
  const [open, setOpen] = React.useState(false);
  const button = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    if (!open) return;
    // a key (Esc: Reveal does not see it; another one: the talk goes on)
    // or a click elsewhere closes it
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); }
      setOpen(false);
    };
    const click = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest(".cathedra-sources") && el !== button.current) setOpen(false);
    };
    window.addEventListener("keydown", key, true);
    window.addEventListener("mousedown", click, true);
    return () => { window.removeEventListener("keydown", key, true); window.removeEventListener("mousedown", click, true); };
  }, [open]);
  const at = button.current?.getBoundingClientRect();
  return (
    <>
      {/* not a <button>: the browser's own button look would cover the mark */}
      <span
        ref={button}
        role="button"
        tabIndex={-1}
        title={t("sources.button")}
        aria-label={t("sources.title")}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        style={{ display: "block", width: "100%", height: "100%", cursor: "pointer", boxSizing: "border-box",
          background: "transparent", borderRadius: "50%",
          boxShadow: open ? "0 0 0 1.5px rgba(42, 118, 221, 0.8)" : "none" }} />
      {open && at && createPortal(
        <div className="cathedra-sources"
          // below the mark when it is in the top half of the window (the header),
          // else above it
          style={{ position: "fixed", right: Math.max(8, window.innerWidth - at.right),
            ...(at.top < window.innerHeight / 2 ? { top: at.bottom + 6 } : { bottom: window.innerHeight - at.top + 6 }),
            zIndex: 2000, maxWidth: "min(36em, 90vw)", maxHeight: "60vh", overflow: "auto", background: "white",
            border: "1px solid #ccc", borderRadius: 6, boxShadow: "0 4px 16px rgba(0,0,0,.2)", padding: "8px 12px",
            font: "14px/1.4 system-ui, sans-serif", color: "#222", textAlign: "left" }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{t("sources.title")}</div>
          <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
            {sources.map((s, i) => (
              <li key={i} style={{ margin: "3px 0" }}>
                {s.title && <i>{s.title}</i>}
                {[s.author, s.year].filter(Boolean).map((x) => (s.title ? ", " : "") + x).join("")}
                {s.url && <> <a href={s.url} target="_blank" rel="noopener" style={{ color: "#2a76dd", wordBreak: "break-all" }}>
                  {s.url.replace(/^https?:\/\/(www\.)?/, "")}</a></>}
                {(s.date || s.archive) && <span style={{ color: "#787878" }}> (
                  {s.date && t("sources.accessed", { date: s.date })}
                  {s.date && s.archive && ", "}
                  {s.archive && <a href={s.archive} target="_blank" rel="noopener" style={{ color: "#2a76dd" }}>{t("sources.archive")}</a>})
                </span>}
              </li>
            ))}
          </ul>
        </div>,
        document.body,
      )}
    </>
  );
}
