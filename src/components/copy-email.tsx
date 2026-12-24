"use client";

import { useRef, useState } from "react";
import { copyText } from "@/lib/copy-text";
import { Icon } from "./icons";

export function CopyEmail({ email, className = "button quiet" }: { email: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);

  const copy = async () => {
    setState((await copyText(email)) ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{state === "copied" ? "Email copied" : state === "failed" ? "Couldn’t copy, select it instead" : "Copy my email"}</span>
      <Icon name={state === "copied" ? "check" : "copy"} />
    </button>
  );
}
