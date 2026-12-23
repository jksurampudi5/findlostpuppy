import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./village-dog-transition.css";

export type FlowDirection = "forward" | "backward";

export interface VillageDogTransitionProps {
  direction?: FlowDirection;
  fromStep?: string;
  toStep?: string;
  durationMs?: number;
  message?: string;
  subtext?: string;
  onComplete: () => void;
}

const DEFAULT_FORWARD_DURATION_MS = 15000;
const DEFAULT_BACKWARD_DURATION_MS = 15000;

const PAW_INDICES = [0, 1, 2, 3, 4];

const PawIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="flp-paw-svg" aria-hidden="true">
    <circle cx="8.5" cy="11.5" r="2.8" />
    <circle cx="13.8" cy="7.5" r="2.8" />
    <circle cx="19.6" cy="7.8" r="2.7" />
    <circle cx="24.2" cy="12.2" r="2.6" />
    <path d="M16 14.5c-4.2 0-7.2 3.4-7.2 6.8 0 2.5 1.8 4.2 4.1 4.2 1.4 0 2.2-.7 3.1-.7s1.7.7 3.1.7c2.3 0 4.1-1.7 4.1-4.2 0-3.4-3-6.8-7.2-6.8z" />
  </svg>
);

export const VillageDogTransition: React.FC<VillageDogTransitionProps> = ({
  direction = "forward",
  fromStep = "Owner Profile",
  toStep = "Location",
  durationMs,
  message,
  onComplete,
}) => {
  const isBackward = direction === "backward";
  const effectiveDuration =
    durationMs ?? (isBackward ? DEFAULT_BACKWARD_DURATION_MS : DEFAULT_FORWARD_DURATION_MS);

  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const finishNow = () => {
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(finishNow, effectiveDuration);
    return () => window.clearTimeout(timer);
  }, [effectiveDuration]);

  const title = message || toStep;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="flp-vt-overlay"
      data-direction={direction}
      style={{ "--vt-duration": `${effectiveDuration}ms` } as React.CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={`Moving to ${toStep}`}
      onClick={finishNow}
    >
      <div
        className="flp-vt-card"
        onClick={(e) => {
          e.stopPropagation();
          finishNow();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            finishNow();
          }
        }}
      >
        {/* Continuous interactive paw-print wave */}
        <div className="flp-paw-trail" aria-hidden="true">
          {PAW_INDICES.map((idx) => (
            <span
              key={idx}
              className={`flp-paw-step ${idx % 2 === 0 ? "is-low" : "is-high"}`}
              style={{ animationDelay: `${idx * 260}ms` }}
            >
              <PawIcon />
            </span>
          ))}
        </div>

        <h3 className="flp-vt-message">{title}</h3>

        <div className="flp-vt-steps" aria-hidden="true">
          {isBackward ? (
            <>
              <span className="flp-vt-step flp-vt-step--to">{toStep}</span>
              <span className="flp-vt-arrow">←</span>
              <span className="flp-vt-step flp-vt-step--from">{fromStep}</span>
            </>
          ) : (
            <>
              <span className="flp-vt-step flp-vt-step--from">{fromStep}</span>
              <span className="flp-vt-arrow">→</span>
              <span className="flp-vt-step flp-vt-step--to">{toStep}</span>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VillageDogTransition;
