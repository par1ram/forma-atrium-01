"use client";

import { useEffect } from "react";

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

function isPlainPrimaryClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey
  );
}

function getHashAnchor(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return null;
  }

  const anchor = target.closest<HTMLAnchorElement>("a[href^='#']");

  if (!anchor || (anchor.target && anchor.target !== "_self")) {
    return null;
  }

  return anchor;
}

function focusTarget(target: HTMLElement) {
  const hadTabIndex = target.hasAttribute("tabindex");

  if (!hadTabIndex) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus({ preventScroll: true });

  if (!hadTabIndex) {
    target.addEventListener(
      "blur",
      () => target.removeAttribute("tabindex"),
      { once: true },
    );
  }
}

function getTargetTop(target: HTMLElement) {
  const marginTop = Number.parseFloat(
    window.getComputedStyle(target).scrollMarginTop,
  );

  return (
    target.getBoundingClientRect().top +
    window.scrollY -
    (Number.isFinite(marginTop) ? marginTop : 0)
  );
}

export function SmoothAnchorScroll() {
  useEffect(() => {
    let frame = 0;
    let initialHashFrame = 0;
    let initialHashAttempts = 0;
    let initialHashHandled = false;
    let removeInterruptListeners = () => undefined;

    const cancelScroll = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      removeInterruptListeners();
      removeInterruptListeners = () => undefined;
      document.documentElement.classList.remove("is-anchor-scrolling");
    };

    const animateScroll = ({
      duration,
      target,
      targetTop,
      shouldFocus,
    }: {
      duration: number;
      target: HTMLElement;
      targetTop: number;
      shouldFocus: boolean;
    }) => {
      cancelScroll();

      const start = window.scrollY;
      const distance = targetTop - start;
      const startedAt = performance.now();
      let renderedProgress = 0;

      document.documentElement.classList.add("is-anchor-scrolling");

      const tick = (now: number) => {
        const elapsedProgress = Math.min(
          1,
          (now - startedAt) / duration,
        );
        const progress = Math.min(
          easeOutCubic(elapsedProgress),
          renderedProgress + 0.12,
        );
        const nextY = start + distance * progress;

        renderedProgress = progress;

        window.scrollTo({ behavior: "auto", top: nextY });

        if (progress < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }

        frame = 0;
        removeInterruptListeners();
        removeInterruptListeners = () => undefined;
        document.documentElement.classList.remove("is-anchor-scrolling");

        if (shouldFocus) {
          focusTarget(target);
        }
      };

      const handleInterrupt = (event: Event) => {
        if (
          event instanceof KeyboardEvent &&
          ![
            "ArrowDown",
            "ArrowUp",
            "End",
            "Home",
            "PageDown",
            "PageUp",
            " ",
          ].includes(event.key)
        ) {
          return;
        }

        cancelScroll();
      };

      const listenerOptions = { passive: true } as const;
      window.addEventListener("wheel", handleInterrupt, listenerOptions);
      window.addEventListener("touchstart", handleInterrupt, listenerOptions);
      window.addEventListener("pointerdown", handleInterrupt, listenerOptions);
      window.addEventListener("keydown", handleInterrupt);
      removeInterruptListeners = () => {
        window.removeEventListener("wheel", handleInterrupt);
        window.removeEventListener("touchstart", handleInterrupt);
        window.removeEventListener("pointerdown", handleInterrupt);
        window.removeEventListener("keydown", handleInterrupt);
      };

      frame = requestAnimationFrame(tick);
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !isPlainPrimaryClick(event)) {
        return;
      }

      const anchor = getHashAnchor(event.target);
      const hash = anchor?.hash;

      if (!anchor || !hash || hash === "#") {
        return;
      }

      const targetId = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(targetId);

      if (!target) {
        return;
      }

      initialHashHandled = true;
      cancelAnimationFrame(initialHashFrame);
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const targetTop = getTargetTop(target);
      const distance = Math.abs(targetTop - window.scrollY);
      event.preventDefault();
      window.history.pushState(null, "", hash);

      animateScroll({
        duration: reducedMotion
          ? Math.min(640, Math.max(480, distance * 0.1))
          : Math.min(1800, Math.max(720, distance * 0.34)),
        shouldFocus: event.detail === 0,
        target,
        targetTop,
      });
    };

    document.addEventListener("click", handleClick);

    const alignInitialHash = () => {
      initialHashFrame = 0;

      if (initialHashHandled || !window.location.hash) {
        return;
      }

      const targetId = decodeURIComponent(window.location.hash.slice(1));
      const target = document.getElementById(targetId);

      if (!target && initialHashAttempts < 60) {
        initialHashAttempts += 1;
        initialHashFrame = requestAnimationFrame(alignInitialHash);
        return;
      }

      if (!target) {
        return;
      }

      initialHashHandled = true;
      window.scrollTo({ behavior: "auto", top: getTargetTop(target) });
    };

    initialHashFrame = requestAnimationFrame(alignInitialHash);

    return () => {
      cancelScroll();
      cancelAnimationFrame(initialHashFrame);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  return null;
}
