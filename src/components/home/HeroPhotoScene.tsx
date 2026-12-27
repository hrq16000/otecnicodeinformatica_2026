import { useEffect, useRef, useState } from "react";
import { ChevronRight, Pause, Play } from "lucide-react";
import {
  HOME_HERO_DESKTOP_SIZES,
  HOME_HERO_DESKTOP_SRCSET,
  HOME_HERO_MOBILE_MEDIA,
  HOME_PHOTOGRAPHY,
} from "./homePhotography";
import "./hero-photo-scene.css";

/** The initial SSR/LCP photograph and the existing licensed catalogue only. */
const PHOTOS = [
  HOME_PHOTOGRAPHY.hero,
  HOME_PHOTOGRAPHY.diagnostico,
  HOME_PHOTOGRAPHY.montagem,
  HOME_PHOTOGRAPHY.computadores,
  HOME_PHOTOGRAPHY.redes,
] as const;

export const HERO_PHOTO_HOLD_MS = 9000;
export const HERO_PHOTO_FADE_MS = 1250;
const LOAD_TIMEOUT_MS = 10000;

function nextPhoto(current: number, failed: readonly number[]) {
  for (let i = 1; i < PHOTOS.length; i++) {
    const candidate = (current + i) % PHOTOS.length;
    if (!failed.includes(candidate)) return candidate;
  }
  return null;
}

/**
 * The first picture remains in the DOM (including without JS). Subsequent
 * pictures are mounted one at a time, at low priority, and only revealed once
 * loaded. The old picture is retained underneath during the crossfade.
 */
export function HeroPhotoScene() {
  const photo = PHOTOS[0];
  const scene = useRef<HTMLElement>(null);
  const initial = useRef<HTMLImageElement>(null);
  const [firstReady, setFirstReady] = useState(false);
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [current, setCurrent] = useState(0);
  const [pending, setPending] = useState<number | null>(null);
  const [pendingManual, setPendingManual] = useState(false);
  const [loaded, setLoaded] = useState<number | null>(null);
  const [fading, setFading] = useState(false);
  const [failed, setFailed] = useState<number[]>([]);

  // Let the original LCP photograph paint before any carousel observers,
  // controls or state updates compete with the initial rendering work.
  useEffect(() => {
    const image = initial.current;
    if (!image) return;
    let first = 0;
    let second = 0;
    const afterPaint = () => {
      image.removeEventListener("error", recover);
      if (typeof window.requestAnimationFrame !== "function") return;
      first = window.requestAnimationFrame(() => {
        second = window.requestAnimationFrame(() => setFirstReady(true));
      });
    };
    // A picture does not retry its alternate sources after a network error.
    // Attempt one existing rendition of the very same photograph, only on error.
    // Leave the original SSR/preload path unchanged and never retry in a loop.
    const recover = () => {
      if (fallbackSrc) return;
      const requested = image.currentSrc;
      setFallbackSrc(
        requested.endsWith(photo.desktopCompact) || requested.endsWith(photo.desktop) || requested.endsWith(photo.mobile)
          ? photo.src
          : requested.endsWith(photo.src) || requested.endsWith(photo.mobileCompact)
            ? photo.mobile
            : photo.mobileCompact,
      );
    };
    if (image.complete && image.naturalWidth > 0) afterPaint();
    else if (image.complete) recover();
    else {
      image.addEventListener("load", afterPaint, { once: true });
      image.addEventListener("error", recover, { once: true });
    }
    return () => {
      image.removeEventListener("load", afterPaint);
      image.removeEventListener("error", recover);
      if (typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(first);
        window.cancelAnimationFrame(second);
      }
    };
  }, [fallbackSrc, photo]);

  useEffect(() => {
    if (!firstReady) return;
    // Static SSR image is the fallback on unsupported or reduced-motion devices.
    if (
      typeof window.matchMedia !== "function" ||
      typeof window.IntersectionObserver !== "function" ||
      typeof window.requestAnimationFrame !== "function" ||
      !scene.current
    )
      return;

    const preference = window.matchMedia(
      "(prefers-reduced-motion: no-preference)",
    );
    if (typeof preference.addEventListener !== "function") return;
    const updateMotion = () => {
      setEnabled(preference.matches);
      if (!preference.matches) {
        setCurrent(0);
        setPending(null);
        setLoaded(null);
        setFading(false);
      }
    };
    const updateVisibility = () =>
      setPageVisible(document.visibilityState === "visible");

    updateMotion();
    updateVisibility();
    preference.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(
      ([entry]) =>
        setInView(entry.isIntersecting && entry.intersectionRatio >= 0.15),
      { threshold: 0.15 },
    );
    observer.observe(scene.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [firstReady]);

  const next = nextPhoto(current, failed);
  const canRotate = enabled && firstReady && inView && pageVisible;
  const auto = canRotate && !paused && !hovered && !focused && pending === null;

  useEffect(() => {
    if (!auto || next === null) return;
    const timer = window.setTimeout(() => {
      setPendingManual(false);
      setPending(next);
    }, HERO_PHOTO_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [auto, next]);

  const mayStartFade = canRotate && (pendingManual || (!paused && !hovered && !focused));

  // A pending automatic image must not start moving after focus, pause or
  // visibility changes. Finish an already visible crossfade instead of flashing.
  useEffect(() => {
    if (pending === null || fading || mayStartFade) return;
    setPending(null);
    setLoaded(null);
  }, [pending, fading, mayStartFade]);

  // The browser has painted the hidden incoming picture before changing opacity.
  useEffect(() => {
    if (!mayStartFade || pending === null || (pending !== 0 && loaded !== pending))
      return;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => setFading(true));
    });
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [mayStartFade, pending, loaded]);

  useEffect(() => {
    if (!fading || pending === null) return;
    const timer = window.setTimeout(() => {
      setCurrent(pending);
      setPending(null);
      setLoaded(null);
      setFading(false);
    }, HERO_PHOTO_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [fading, pending]);

  // A missing or stalled asset never leaves a broken or blank scene.
  useEffect(() => {
    if (pending === null || pending === 0 || loaded === pending) return;
    const timer = window.setTimeout(() => {
      setFailed((previous) => [...previous, pending]);
      setPending(null);
      setLoaded(null);
    }, LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [pending, loaded]);

  const overlays = enabled
    ? [
        ...(current !== 0 ? [current] : []),
        ...(pending !== null && pending !== 0 ? [pending] : []),
      ]
    : [];

  return (
    <figure
      ref={scene}
      className="oti-home-premium__scene"
      data-hero-photo-rotation=""
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <picture>
        {!fallbackSrc && (
          <>
            <source
              media={HOME_HERO_MOBILE_MEDIA}
              srcSet={photo.mobileAvif}
              type="image/avif"
              width={640}
              height={264}
            />
            <source
              media={HOME_HERO_MOBILE_MEDIA}
              srcSet={photo.mobileCompact}
              type="image/webp"
              width={640}
              height={264}
            />
            <source
              media="(max-width: 1023px)"
              srcSet={photo.mobile}
              type="image/webp"
            />
            <source
              media="(min-width: 1024px)"
              srcSet={HOME_HERO_DESKTOP_SRCSET}
              sizes={HOME_HERO_DESKTOP_SIZES}
              type="image/webp"
            />
          </>
        )}
        <img
          key={fallbackSrc ?? "responsive"}
          ref={initial}
          src={fallbackSrc ?? photo.src}
          alt={photo.alt}
          width={fallbackSrc && fallbackSrc !== photo.src ? 640 : photo.width}
          height={
            fallbackSrc === photo.mobileCompact
              ? 264
              : fallbackSrc === photo.mobile
                ? 360
                : photo.height
          }
          loading="eager"
          fetchPriority="high"
          decoding="sync"
        />
      </picture>

      {overlays.map((index) => {
        const item = PHOTOS[index];
        const visible = index === current ? !(pending === 0 && fading) : fading;
        return (
          <picture
            key={index}
            className="oti-home-photo-layer"
            data-visible={visible ? "true" : "false"}
            aria-hidden="true"
          >
            <img
              src={item.src}
              width={item.width}
              height={item.height}
              alt=""
              loading="eager"
              fetchPriority="low"
              decoding="async"
              onLoad={() => {
                if (index === pending) setLoaded(index);
              }}
              onError={() => {
                if (index === pending) {
                  setFailed((previous) => [...previous, index]);
                  setPending(null);
                  setLoaded(null);
                }
              }}
            />
          </picture>
        );
      })}

      {enabled && firstReady && next !== null && (
        <div
          className="oti-home-photo-controls"
          role="group"
          aria-label="Fotografias ilustrativas"
        >
          <span aria-hidden="true">
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(PHOTOS.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label={
              paused ? "Retomar rotação de fotos" : "Pausar rotação de fotos"
            }
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? (
              <Play size={17} aria-hidden="true" />
            ) : (
              <Pause size={17} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-label="Próxima fotografia"
            aria-disabled={pending !== null}
            onClick={() => {
              if (canRotate && pending === null) {
                setPendingManual(true);
                setPending(next);
              }
            }}
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      )}
    </figure>
  );
}
