"use client";

import { useEffect } from "react";

// One line of editable text that stands for a text `<input>`. A phone's browser puts
// its bar of saved passwords, cards and addresses (the key, card and pin above the
// keyboard) over the keyboard for every text input, whatever `autocomplete` says, and
// it has nothing to offer for a box that is not a form field. It is typed in, pasted
// into, and tapped like an input, and it is only ever one line of plain text.
// (The placeholder is drawn by CSS from `data-placeholder`, see globals.css.)

// An editable box writes a space at its end as a non-breaking one.
const plain = (text: string) => text.replace(/\u00a0/g, " ");

export function moveCaretToEnd(field: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(field);
  range.collapse(false);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

export default function EditableLine({
  fieldRef,
  value,
  onChange,
  onEnter,
  onFocusChange,
  label,
  placeholder,
  maxLength,
  role = "textbox",
  inputMode,
  enterKeyHint,
  autoCorrect,
  autoCapitalize,
  className,
}: {
  fieldRef: React.RefObject<HTMLDivElement | null>;
  value: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  onFocusChange: (focused: boolean) => void;
  label: string;
  placeholder: string;
  maxLength?: number;
  role?: "textbox" | "searchbox";
  inputMode?: "text" | "search";
  enterKeyHint: "done" | "search";
  autoCorrect?: "off";
  autoCapitalize?: "none" | "sentences";
  className: string;
}) {
  // What is shown follows `value` when it is changed from outside (a brand was
  // chosen, the field was cleared); what is typed is already in the box.
  useEffect(() => {
    const field = fieldRef.current;
    if (!field || plain(field.textContent ?? "") === plain(value)) return;
    field.textContent = value;
    if (document.activeElement === field) moveCaretToEnd(field);
  }, [fieldRef, value]);

  // How much can still go in (what is selected is typed over).
  const room = (field: HTMLElement) =>
    (maxLength ?? Infinity) -
    ((field.textContent ?? "").length - (window.getSelection()?.toString().length ?? 0));

  // The Enter key of a phone's keyboard does not always come as a key press, but
  // always as a new line being typed (which is stopped: it is one line).
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") {
        e.preventDefault();
        onEnter();
      } else if (e.inputType === "insertFromDrop") {
        e.preventDefault();
      } else if (maxLength && e.inputType.startsWith("insert")) {
        const added = e.data ?? e.dataTransfer?.getData("text/plain") ?? "";
        const selected = window.getSelection()?.toString().length ?? 0;
        if ((field.textContent ?? "").length - selected + added.length > maxLength) {
          e.preventDefault();
        }
      }
    };
    field.addEventListener("beforeinput", onBeforeInput);
    return () => field.removeEventListener("beforeinput", onBeforeInput);
  }, [fieldRef, onEnter, maxLength]);

  return (
    <div
      ref={fieldRef}
      role={role}
      aria-label={label}
      aria-multiline="false"
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      inputMode={inputMode}
      enterKeyHint={enterKeyHint}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={false}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      onInput={(e) => {
        const field = e.currentTarget;
        // Some keyboards' words cannot be stopped before they are in.
        if (maxLength && (field.textContent ?? "").length > maxLength) {
          field.textContent = (field.textContent ?? "").slice(0, maxLength);
          moveCaretToEnd(field);
        }
        // An emptied box can keep a stray line break, which would hide the
        // placeholder.
        if (!field.textContent) field.innerHTML = "";
        onChange(plain(field.textContent ?? ""));
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter();
        }
      }}
      onPaste={(e) => {
        // Only the text of what is pasted, on one line, as much of it as fits.
        e.preventDefault();
        let pasted = e.clipboardData.getData("text/plain").replace(/\s+/g, " ");
        if (maxLength) pasted = pasted.slice(0, Math.max(0, room(e.currentTarget)));
        if (pasted) document.execCommand("insertText", false, pasted);
      }}
      // 16px, not smaller: an iPhone zooms the whole page in when a field under
      // 16px gets focus, and does not always zoom back out.
      style={{ fontSize: 16 }}
      className={className}
    />
  );
}
