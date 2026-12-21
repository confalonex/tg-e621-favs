import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Deleting } from "./api";

/** Where the box can be pressed: in the large view when it is open, as it covers the rest of the page. */
const topmost = () => [...document.querySelectorAll("dialog[open]")].at(-1) ?? document.body;

/** The videos and GIFs about to leave Telegram, a line for each card with its Undo, counting down the seconds the
 * program reported. */
export default function DeletingToast({ deleting, onUndo }: { deleting?: Deleting[]; onUndo: (card: number) => void }) {
  const [passed, setPassed] = useState({ deleting, ms: 0 });
  const [host, setHost] = useState<Element>(() => document.body);
  // each answer of the program says again how long is left; the page counts down from there
  useEffect(() => {
    if (!deleting?.length) return;
    const start = Date.now();
    const tick = () => {
      setPassed({ deleting, ms: Date.now() - start });
      setHost(topmost());
    };
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [deleting]);
  if (!deleting?.length) return null;
  const gone = passed.deleting === deleting ? passed.ms : 0;
  return createPortal(
    <div className={`banner toast toast-undo${host === document.body ? "" : " toast-top"}`} role="status">
      {deleting.map(({ card, messages, left_ms }) => {
        const left = Math.max(0, Math.ceil((left_ms - gone) / 1000));
        return (
          <p key={card}>
            <span>
              Deleting {messages.map((message) => `#${message}`).join(", ")} from Telegram {left > 0 ? <>in <strong>{left} s</strong></> : "now"}
            </span>
            <button onClick={() => onUndo(card)}>Undo</button>
          </p>
        );
      })}
    </div>,
    host,
  );
}
