"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import SkillMatcherModal from "@/components/marketing/SkillMatcherModal";
import "@/styles/home-internship-popup.css";
import "@/styles/skill-matcher-modal.css";

const LEGACY_POSTER_DISMISSED_KEY = "briticana_poster_dismissed";
const MATCHER_CLOSE_MS = 380;
const CARD_CLOSE_TO_SPOTLIGHT_MS = 280;
const SPOTLIGHT_HOLD_MS = 3200;
const SPOTLIGHT_EXIT_MS = 450;
const CTA_REVEAL_DELAY_MS = 1550;
const COUNT_UP_DELAY_MS = 750;
const COUNT_UP_DURATION_MS = 650;
const AUTO_CLOSE_AFTER_READ_MS = 5000;
const WHATSAPP_SPOTLIGHT_EVENT = "briti:whatsapp-spotlight";

type BritiWindow = Window & { __britiIntroPlayed?: boolean };
type StagePhase =
  | "poster"
  | "closing-matcher"
  | "closing-to-spotlight"
  | "spotlight"
  | "spotlight-exiting"
  | "done";

function hasIntroPlayedInDocument(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as BritiWindow).__britiIntroPlayed);
}

function markIntroPlayedInDocument(): void {
  if (typeof window === "undefined") return;
  (window as BritiWindow).__britiIntroPlayed = true;
}

function dispatchWhatsAppSpotlight(active: boolean): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(WHATSAPP_SPOTLIGHT_EVENT, { detail: { active } }));
}

export default function HomeInternshipPopup() {
  const [phase, setPhase] = useState<StagePhase>("poster");
  const [isOpened, setIsOpened] = useState(false);
  const [isCtaFocusable, setIsCtaFocusable] = useState(false);
  const [isMatcherOpen, setIsMatcherOpen] = useState(false);
  const [domainCount, setDomainCount] = useState(0);
  const actionLockRef = useRef(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearScheduledTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const finishSpotlightToHome = useCallback(() => {
    clearScheduledTimers();
    dispatchWhatsAppSpotlight(false);
    setPhase("spotlight-exiting");
    scheduleTimer(() => {
      setPhase("done");
      setIsOpened(false);
    }, SPOTLIGHT_EXIT_MS);
  }, [clearScheduledTimers, scheduleTimer]);

  const handleClose = useCallback(
    (e?: React.MouseEvent) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      markIntroPlayedInDocument();
      clearScheduledTimers();
      setIsCtaFocusable(false);
      setPhase("closing-to-spotlight");

      scheduleTimer(() => {
        setPhase("spotlight");
        setIsOpened(false);
        dispatchWhatsAppSpotlight(true);

        scheduleTimer(() => {
          finishSpotlightToHome();
        }, SPOTLIGHT_HOLD_MS);
      }, CARD_CLOSE_TO_SPOTLIGHT_MS);
    },
    [clearScheduledTimers, finishSpotlightToHome, scheduleTimer]
  );

  const handleOpenMatcher = useCallback(
    (e?: React.MouseEvent) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      if (!isCtaFocusable || actionLockRef.current) return;
      actionLockRef.current = true;
      markIntroPlayedInDocument();
      clearScheduledTimers();
      dispatchWhatsAppSpotlight(false);
      setPhase("closing-matcher");
      setIsMatcherOpen(true);

      scheduleTimer(() => {
        setPhase("done");
        setIsOpened(false);
      }, MATCHER_CLOSE_MS);
    },
    [clearScheduledTimers, isCtaFocusable, scheduleTimer]
  );

  useEffect(() => {
    actionLockRef.current = false;

    try {
      window.localStorage.removeItem(LEGACY_POSTER_DISMISSED_KEY);
      document.documentElement.classList.remove("briti-poster-dismissed");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    if (hasIntroPlayedInDocument()) {
      setPhase("done");
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsOpened(true);
      setDomainCount(39);
      setIsCtaFocusable(true);
      return;
    }

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setIsOpened(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      clearScheduledTimers();
      dispatchWhatsAppSpotlight(false);
    };
  }, [clearScheduledTimers]);

  // Smooth count-up from 0 to 39 starting at 750ms
  useEffect(() => {
    if (!isOpened) {
      setDomainCount(0);
      setIsCtaFocusable(false);
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setDomainCount(39);
      setIsCtaFocusable(true);
      const reducedAutoCloseTimer = setTimeout(() => {
        handleClose();
      }, AUTO_CLOSE_AFTER_READ_MS);
      return () => clearTimeout(reducedAutoCloseTimer);
    }

    const ctaTimer = setTimeout(() => {
      setIsCtaFocusable(true);
    }, CTA_REVEAL_DELAY_MS);

    let animId = 0;
    const countTimer = setTimeout(() => {
      const target = 39;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / COUNT_UP_DURATION_MS, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        setDomainCount(Math.round(easeOut * target));

        if (progress < 1) {
          animId = requestAnimationFrame(tick);
        }
      };

      animId = requestAnimationFrame(tick);
    }, COUNT_UP_DELAY_MS);

    const autoCloseTimer = setTimeout(() => {
      handleClose();
    }, AUTO_CLOSE_AFTER_READ_MS);

    return () => {
      clearTimeout(ctaTimer);
      clearTimeout(countTimer);
      clearTimeout(autoCloseTimer);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [handleClose, isOpened]);

  // Prevent background scrolling while popup or blurred WhatsApp spotlight is active
  useEffect(() => {
    if (phase === "poster" || phase === "closing-to-spotlight" || phase === "spotlight") {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [phase]);

  const showStage = phase !== "done";
  const showCard =
    phase === "poster" || phase === "closing-matcher" || phase === "closing-to-spotlight";
  const showSpotlightPrompt = phase === "spotlight" || phase === "spotlight-exiting";

  const stageClassName = [
    "briti-cinematic-stage",
    phase === "closing-matcher" ? "is-closing" : "",
    phase === "closing-to-spotlight" ? "is-blur-handoff" : "",
    phase === "spotlight" ? "is-spotlight" : "",
    phase === "spotlight-exiting" ? "is-spotlight is-spotlight-exiting" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const cardClassName = [
    "briti-launch-card",
    phase === "closing-matcher" || phase === "closing-to-spotlight"
      ? "is-closing"
      : isOpened
        ? "is-open"
        : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {showStage ? (
        <div
          className={stageClassName}
          aria-label="Briticana Skill Match — Discover Your Ideal Internship Domain"
          onClick={phase === "spotlight" ? finishSpotlightToHome : undefined}
        >
          {showCard ? (
            <div
              className={cardClassName}
              role="dialog"
              aria-modal="true"
              aria-labelledby="briti-launch-heading"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button is immediately visible and functional as soon as container appears */}
              <button
                type="button"
                className="briti-launch-close"
                id="close"
                onClick={handleClose}
                aria-label="Close"
              >
                ✕
              </button>

              <div className="briti-launch-content">
                {/* 450ms: Briticana logo */}
                <div className="briti-launch-logo" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logo-white.webp"
                    alt="Briticana Logo"
                    width={44}
                    height={44}
                  />
                </div>

                {/* 600ms: BRITICANA SKILL MATCH label */}
                <div className="briti-launch-tag">BRITICANA SKILL MATCH</div>

                {/* 750ms: 39 count-up with subtle cyan glow */}
                <div className="briti-launch-big" aria-label="39">
                  <span className="briti-launch-big__glow" aria-hidden="true" />
                  <span className="briti-launch-big__num">{domainCount}</span>
                </div>

                {/* 950ms: DOMAINS text */}
                <div className="briti-launch-dom">DOMAINS</div>

                {/* 1100ms: Heading */}
                <h1 id="briti-launch-heading" className="briti-launch-title">
                  Discover Your Ideal <span>Internship Domain</span>
                </h1>

                {/* 1250ms: Supporting description */}
                <p className="briti-launch-desc">
                  Explore skills across 39 domains and find where your strengths fit.
                </p>

                {/* 1400ms: Stats badge */}
                <div className="briti-launch-pill">39 Domains · 100+ Skills</div>

                {/* 1550ms: CTA button with single soft light sweep */}
                <button
                  type="button"
                  className="briti-launch-cta"
                  onClick={handleOpenMatcher}
                  tabIndex={isCtaFocusable ? 0 : -1}
                  aria-hidden={!isCtaFocusable}
                >
                  <span>Find My Internship Domain</span>
                  <i aria-hidden="true">→</i>
                </button>

                {/* 1700ms: Free skill-based matching note */}
                <div className="briti-launch-free">✓ Free skill-based matching</div>
              </div>
            </div>
          ) : null}

          {showSpotlightPrompt ? (
            <div
              className={`briti-wa-prompt${phase === "spotlight-exiting" ? " is-exiting" : ""}`}
              role="status"
              aria-live="polite"
              onClick={(e) => {
                e.stopPropagation();
                finishSpotlightToHome();
              }}
            >
              <p className="briti-wa-prompt__question">
                Have questions about your internship?
              </p>
              <div className="briti-wa-prompt__cta">
                <span className="briti-wa-prompt__dot" aria-hidden="true" />
                <span>Chat with us on WhatsApp</span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <SkillMatcherModal isOpen={isMatcherOpen} onClose={() => setIsMatcherOpen(false)} />
    </>
  );
}
