// An iPhone's browser colours the area round its address bar after what is fixed at
// the bottom edge of the screen. Under an open sheet that was the dark backdrop. This
// strip, in the sheet's own colour, is there for the browser to take the colour from.
// For that it is solid from the first moment (no fading), it can be touched (no
// `pointer-events-none`), and it is not inside the sheet's full-screen layer (the
// backdrop also stops short of it: `max-sm:bottom-3`). When the sheet closes it
// stays while the sheet slides down, and fades out with the dark backdrop. A phone's
// sheet only.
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
      className={`fixed inset-x-0 bottom-0 z-[111] h-3 sm:hidden ${className} ${
        closing ? "animate-sheet-backdrop-out" : ""
      }`}
    />
  );
}
