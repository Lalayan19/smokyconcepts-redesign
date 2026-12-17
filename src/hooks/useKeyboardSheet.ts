"use client";

import { useEffect, useState } from "react";

// For a phone's sheet with a text field in it (the cigarette list and customize).

// The part of the screen that is really in view: a phone's keyboard covers the
// bottom of the page without making the page any shorter. The sheet stays the whole
// screen and only keeps what is in it inside this part: `top` is what is out of view
// above it and `bottom` what is out of view under it. `keyboard` is true while the
// part in view is much shorter than the page, which is what a keyboard does. When
// `active` turns false the last answer is kept (a closing sheet does not change).
export function useVisibleArea(active: boolean) {
  const [area, setArea] = useState<{
    top: number;
    bottom: number;
    height: number;
    keyboard: boolean;
  } | null>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    let settle: number | undefined;
    const update = () => {
      const keyboard = window.innerHeight - viewport.height > 120;
      const bottom = Math.max(0, window.innerHeight - viewport.offsetTop - viewport.height);
      setArea({ top: viewport.offsetTop, bottom, height: viewport.height, keyboard });
      // An iPhone's browser can leave the screen moved down a little after the
      // keyboard has gone (the page behind the sheet looks scrolled): the page is
      // put back (it is fixed in place while the sheet is open, so it is at the top).
      if (!keyboard && viewport.offsetTop > 0) window.scrollTo(0, 0);
    };
    // The size is reported while the keyboard is still moving, and the last report
    // is not always the final one: read it again when it has stopped.
    const onChange = () => {
      update();
      window.clearTimeout(settle);
      settle = window.setTimeout(update, 350);
    };
    update();
    viewport.addEventListener("resize", onChange);
    viewport.addEventListener("scroll", onChange);
    return () => {
      window.clearTimeout(settle);
      viewport.removeEventListener("resize", onChange);
      viewport.removeEventListener("scroll", onChange);
    };
  }, [active]);
  return area;
}

// When a sheet last let the page go (see below): the header looks at it, so as not to
// take what an iPhone reports just then for the visitor scrolling.
export const pageRelease = { at: -Infinity };

// The page behind a phone's sheet stays where it is. `overflow: hidden` on the body
// does not stop an iPhone's browser from scrolling it (or from showing it moved,
// behind the sheet, once the keyboard has come and gone), so while the sheet is
// open the body is fixed in place, at the point it was scrolled to, and let go
// (and scrolled back there) when the sheet goes.
export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { body } = document;
    const scrollY = window.scrollY;
    const saved = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    };
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    return () => {
      Object.assign(body.style, saved);
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
      pageRelease.at = performance.now();
    };
  }, [active]);
}

// An iPhone brings its keyboard up only for a field that takes the focus during the tap
// itself, and the sheet's field is not there yet at that moment. So a hidden stand-in
// takes it, and the sheet's field takes over from that once the sheet has come in (the
// keyboard stays up). Called from the buttons that open the cigarette sheet.
let standIn: HTMLDivElement | null = null;

export function primeKeyboard() {
  const tablet = window.matchMedia("(min-width: 744px) and (min-height: 500px)").matches;
  if (tablet || !window.matchMedia("(pointer: coarse)").matches) return;
  releaseStandIn();
  const box = document.createElement("div");
  box.contentEditable = "true";
  box.inputMode = "search";
  box.setAttribute("aria-hidden", "true");
  // 16px, or an iPhone zooms in on it.
  box.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
  document.body.appendChild(box);
  box.focus({ preventScroll: true });
  standIn = box;
  // Not left behind if the sheet never takes over.
  window.setTimeout(() => {
    if (standIn === box) releaseStandIn();
  }, 1500);
}

export const hasStandIn = () => standIn !== null;

export function releaseStandIn() {
  standIn?.remove();
  standIn = null;
}
