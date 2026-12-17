"use client";

import { useEffect, useState } from "react";

// An iPhone's browser colours the area round its address bar after what is fixed at
// the bottom edge of the screen. Under an open sheet that was the dark backdrop. This
// strip, in the sheet's own colour, is there for the browser to take the colour from.
// For that it is solid from the first moment (no fading), it can be touched (no
// `pointer-events-none`), and it is not inside the sheet's full-screen layer (the
// backdrop also stops short of it: `max-sm:bottom-3`). When the sheet closes it
// stays while the sheet slides down, and fades out with the dark backdrop. A phone's
// sheet only.
// The same at the top edge, for the sheets that cover the header: the status bar takes
// their colour. It comes once the sheet has got up there, and goes as it starts down.
export function SheetTopBar({ closing, className }: { closing: boolean; className: string }) {
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setArrived(true), 420);
    return () => window.clearTimeout(timer);
  }, []);
  if (!arrived || closing) return null;
  return (
    <div aria-hidden="true" className={`fixed inset-x-0 top-0 z-[2147483647] h-3 sm:hidden ${className}`} />
  );
}

export default function SheetBottomBar({
  closing,
  className,
}: {
  closing: boolean;
  // The sheet's background colour, as a class.
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-x-0 bottom-0 z-[2147483647] h-3 sm:hidden ${className} ${
        closing ? "animate-sheet-backdrop-out" : ""
      }`}
    />
  );
}
