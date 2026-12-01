import { useEffect, useRef, useState } from "react";
import { absoluteUrl, type PageMeta } from "./seo";

/** Becomes true once the element scrolls into view (and stays true unless `once` is false). */
export function useInView<T extends Element>({
  rootMargin = "0px 0px -10% 0px",
  once = true,
}: { rootMargin?: string; once?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, once]);

  return [ref, inView] as const;
}

/** Tracks which section id is currently in the middle of the viewport. */
export function useActiveSection(ids: string[], resetKey?: string) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(",");

  useEffect(() => {
    const sections = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [key, resetKey]);

  return active;
}

export function usePrefersReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * True once the element with `id` has scrolled up behind the fixed header
 * (or doesn't exist on this page). `resetKey` re-checks after route changes.
 */
export function useScrolledPast(id: string, headerHeight = 64, resetKey?: string) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) {
      setPassed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) =>
        setPassed(!entry.isIntersecting && entry.boundingClientRect.top < headerHeight),
      { rootMargin: `-${headerHeight}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, headerHeight, resetKey]);

  return passed;
}

/**
 * Keeps the document head in sync with the current page during client-side
 * navigation (prerendered pages already ship these values in their HTML), and
 * restores the previous values (the homepage defaults) on unmount.
 */
export function usePageMeta(meta: PageMeta) {
  const { title, description, path, type = "website", robots = "index, follow" } = meta;
  useEffect(() => {
    const url = absoluteUrl(path);
    const targets: [Element | null, string, string][] = [
      [document.querySelector('meta[name="description"]'), "content", description],
      [document.querySelector('meta[name="robots"]'), "content", robots],
      [document.querySelector('link[rel="canonical"]'), "href", url],
      [document.querySelector('meta[property="og:url"]'), "content", url],
      [document.querySelector('meta[property="og:type"]'), "content", type],
      [document.querySelector('meta[property="og:title"]'), "content", title],
      [document.querySelector('meta[property="og:description"]'), "content", description],
      [document.querySelector('meta[name="twitter:title"]'), "content", title],
      [document.querySelector('meta[name="twitter:description"]'), "content", description],
    ];
    const previousTitle = document.title;
    const previous = targets.map(([el, attr]) => el?.getAttribute(attr) ?? null);

    document.title = title;
    targets.forEach(([el, attr, value]) => el?.setAttribute(attr, value));

    return () => {
      document.title = previousTitle;
      targets.forEach(([el, attr], i) => {
        const value = previous[i];
        if (el && value !== null) el.setAttribute(attr, value);
      });
    };
  }, [title, description, path, type, robots]);
}
