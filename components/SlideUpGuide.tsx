"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./SlideUpGuide.module.css";

export type SlideUpGuideFaq = {
  question: string;
  answer: string;
};

type SlideUpGuideProps = {
  kicker: string;
  titleLead: string;
  titleAccent: string;
  teaserText: string;
  sheetIntro: string;
  openLabel: string;
  closeLabel: string;
  faqs: ReadonlyArray<SlideUpGuideFaq>;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function GuideArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

export default function SlideUpGuide({
  kicker,
  titleLead,
  titleAccent,
  teaserText,
  sheetIntro,
  openLabel,
  closeLabel,
  faqs,
}: SlideUpGuideProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const teaserTitleId = useId();
  const dialogId = useId();
  const dialogTitleId = useId();

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable =
        sheetRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <section className={styles.guideTeaser} aria-labelledby={teaserTitleId}>
        <div className={styles.guideTeaserInner}>
          <div className={styles.guideTeaserCopy}>
            <p className={styles.sectionKicker}>{kicker}</p>
            <h2 id={teaserTitleId} className={styles.guideTeaserTitle}>
              {titleLead} <span>{titleAccent}</span>
            </h2>
            <p className={styles.guideTeaserText}>{teaserText}</p>
          </div>
          <button
            ref={triggerRef}
            type="button"
            className={styles.guideOpenButton}
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
          >
            {openLabel}
            <GuideArrow />
          </button>
        </div>
      </section>

      {open
        ? createPortal(
            <div
              className={`${styles.guidePortal} ${styles.guideOverlay}`}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                ref={sheetRef}
                id={dialogId}
                className={styles.guideSheet}
                role="dialog"
                aria-modal="true"
                aria-labelledby={dialogTitleId}
              >
                <div className={styles.guideHandleWrap} aria-hidden="true">
                  <span className={styles.guideHandle} />
                </div>
                <div className={styles.guideSheetHeader}>
                  <div>
                    <p className={styles.sectionKicker}>{kicker}</p>
                    <h2 id={dialogTitleId} className={styles.guideSheetTitle}>
                      {titleLead} <span>{titleAccent}</span>
                    </h2>
                    <p className={styles.guideSheetIntro}>{sheetIntro}</p>
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    className={styles.guideCloseButton}
                    onClick={() => setOpen(false)}
                    aria-label={closeLabel}
                  >
                    <CloseIcon />
                  </button>
                </div>
                <div className={styles.guideBody}>
                  <div className={styles.faqGrid}>
                    {faqs.map((faq, index) => (
                      <article key={faq.question} className={styles.faqItem}>
                        <span className={styles.faqNumber} aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3>{faq.question}</h3>
                          <p>{faq.answer}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
