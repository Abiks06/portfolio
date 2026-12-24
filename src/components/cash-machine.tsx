"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./icons";

const PIN = "1234";
const TRIES = 3;
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

type State = { typed: string; misses: number; open: boolean };
const START: State = { typed: "", misses: 0, open: false };

/**
 * A cut-down version of the PIN check in the ATM simulator: three wrong PINs and the card is kept.
 * The screen gives the PIN away, and entering it hands over the CV. It's a demo, so the PIN is in
 * the page; the simulator does the check on the bank's side.
 */
export function CashMachine({ simulator }: { simulator?: string }) {
  const [{ typed, misses, open }, setState] = useState(START);
  const kept = misses >= TRIES;
  const left = TRIES - misses;

  const press = (digit: string) =>
    setState((s) => (s.open || s.misses >= TRIES || s.typed.length >= PIN.length ? s : { ...s, typed: s.typed + digit }));
  const clear = () => setState((s) => ({ ...s, typed: "" }));
  const cancel = () => setState(START);
  /** The button that starts again disappears, so the focus moves to the keypad. */
  const restart = (e: React.MouseEvent) => {
    e.currentTarget.closest(".atm")?.querySelector<HTMLElement>("[data-key]")?.focus();
    cancel();
  };
  const enter = () =>
    setState((s) => {
      if (s.open || s.typed.length < PIN.length) return s;
      return s.typed === PIN ? { ...s, typed: "", open: true } : { ...s, typed: "", misses: s.misses + 1 };
    });

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === "Backspace") setState((s) => ({ ...s, typed: s.typed.slice(0, -1) }));
    else if (e.key === "Escape") cancel();
    // With a full PIN, Enter submits it whichever key has the focus. Otherwise it presses that key.
    else if (e.key === "Enter" && typed.length === PIN.length) enter();
    else return;
    e.preventDefault();
  };

  const [title, detail] = open
    ? ["PIN accepted", "Please take my CV."]
    : kept
      ? ["Card kept", "Three wrong PINs, so the machine isn’t giving it back."]
      : typed.length === PIN.length
        ? ["Press Enter", "Or Clear to start the PIN again."]
        : misses
          ? ["Wrong PIN", `${left} ${left === 1 ? "try" : "tries"} left. The PIN is ${PIN}.`]
          : ["Enter the PIN", `It’s ${PIN}. Please don’t use that one at your bank.`];

  return (
    <section className="atm" data-ink="teal" aria-label="Cash machine demo" onKeyDown={onKeyDown}>
      <div className="atm-screen">
        <div role="status">
          <p className="atm-title">{title}</p>
          <p>{detail}</p>
        </div>
        {open ? (
          <Link href="/cv" className="text-link">
            Read my CV <Icon name="arrow" />
          </Link>
        ) : kept ? (
          <button type="button" className="text-link" onClick={restart}>
            Try another card
          </button>
        ) : (
          <p className="atm-dots">
            <span className="sr-only">
              {typed.length} of {PIN.length} digits entered
            </span>
            {Array.from(PIN, (_, i) => (
              <i key={i} data-on={i < typed.length || undefined} />
            ))}
          </p>
        )}
      </div>
      <div className="atm-keys">
        {DIGITS.map((d) => (
          <button key={d} type="button" data-key={d} onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <button type="button" data-key="cancel" onClick={cancel}>
          Cancel
        </button>
        <button type="button" data-key="clear" onClick={clear}>
          Clear
        </button>
        <button type="button" data-key="enter" onClick={enter}>
          Enter
        </button>
      </div>
      <p className="atm-note">
        A small piece of {simulator ? <Link href={simulator}>my ATM simulator</Link> : "my ATM simulator"}. Nothing you type is saved.
      </p>
    </section>
  );
}
