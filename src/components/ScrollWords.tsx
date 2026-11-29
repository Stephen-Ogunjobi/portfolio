import { useEffect, useRef } from "react";

const DIM = 0.18;

/**
 * A statement whose words light up from dim to white as it scrolls through
 * the viewport. Phones and reduced-motion users just get the full text.
 */
export default function ScrollWords({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"));
    const still = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 767px)",
    );

    let frame = 0;
    const paint = () => {
      frame = 0;
      if (still.matches) {
        spans.forEach((s) => (s.style.color = ""));
        return;
      }
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      // 0 when the line enters the lower part of the screen, 1 when it nears the top third
      const start = vh * 0.85;
      const end = vh * 0.3;
      const progress = Math.min(
        1,
        Math.max(0, (start - rect.top) / (start - end + rect.height * 0.5)),
      );
      const lit = progress * spans.length;
      spans.forEach((s, i) => {
        const t = Math.min(1, Math.max(0, lit - i));
        s.style.color = `rgb(255 255 255 / ${DIM + (1 - DIM) * t})`;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    still.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      still.removeEventListener("change", schedule);
    };
  }, [text]);

  return (
    <p ref={ref} className={`text-white ${className}`}>
      {words.map((word, i) => (
        <span key={i}>
          <span data-word className="transition-colors duration-150">
            {word}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </p>
  );
}
