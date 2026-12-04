import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BACKGROUND_KEY, readKey, removeKey, writeKey } from './assistantNudgePolicy';
import {
  CLOSING_VIDEO_ATTACH_MARGIN,
  CLOSING_VIDEO_KEY,
  canPlayClosingVideo,
  hasPlayableSource,
  isOwnMediaError,
  laterSourceRemains,
  posterBroken,
  startsPaused,
} from './closingVideoPolicy';

// FEAT-006 Amendment V1: loader and playback for the S-6 background video (technical-design LH-V1-6).
// Stages: idle (server and first client render) -> off | armed -> ready | attached -> failed | off.
// No timers, animation frames, scroll listeners, network calls or analytics; the browser drives decoding.
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const FORCED_COLORS_QUERY = '(forced-colors: active)';

function playableHere() {
  const probe = document.createElement('video');
  return hasPlayableSource(typeof probe.canPlayType === 'function' ? (type) => probe.canPlayType(type) : undefined);
}

// Stops any download in progress before the element is dropped (item 9).
function releaseVideo(video) {
  try {
    video.pause();
    video.querySelectorAll('source').forEach((source) => source.remove());
    video.removeAttribute('src');
    video.load();
  } catch {
    // A detached element that refuses load() needs no further cleanup.
  }
}

export default function useClosingVideo(enabled) {
  const mediaRef = useRef(null);
  const videoElement = useRef(null);
  const playAfterPress = useRef(false);
  const [stage, setStage] = useState('idle');
  const [paused, setPaused] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [started, setStarted] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const live = stage === 'armed' || stage === 'ready' || stage === 'attached';

  // 1. Eligibility after hydration. 'off' is permanent for the page view: no video and no control.
  useEffect(() => {
    if (!enabled || !canPlayClosingVideo(window) || !playableHere()) {
      setStage('off');
      return;
    }
    setPaused(startsPaused(readKey, BACKGROUND_KEY));
    setStage('armed');
  }, [enabled]);

  // 2. Attach trigger: the band's top is within one viewport height below the viewport.
  useEffect(() => {
    const media = mediaRef.current;
    if (stage !== 'armed' || !media) return undefined;
    const observer = new window.IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (!canPlayClosingVideo(window)) setStage('off');
      else setStage(paused ? 'ready' : 'attached'); // GV-3: a remembered pause requests no video until Play
    }, { rootMargin: CLOSING_VIDEO_ATTACH_MARGIN, threshold: 0 });
    observer.observe(media);
    return () => observer.disconnect();
  }, [stage, paused]);

  // 3. In view and tab visibility. Pausing happens here, in the callback, so it is immediate (AC-V1-13).
  // 7. Reduced motion or forced colours switched on: stop and unmount in the same task (AC-V1-06).
  useEffect(() => {
    const media = mediaRef.current;
    if (!live || !media) return undefined;
    const pauseNow = () => videoElement.current?.pause();
    const observer = new window.IntersectionObserver((entries) => {
      const shown = entries[entries.length - 1].isIntersecting;
      if (!shown) pauseNow();
      setInView(shown);
    }, { threshold: 0 });
    observer.observe(media);
    const onVisibility = () => {
      const shown = document.visibilityState !== 'hidden';
      if (!shown) pauseNow();
      setTabVisible(shown);
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    const queries = [window.matchMedia(REDUCED_MOTION_QUERY), window.matchMedia(FORCED_COLORS_QUERY)];
    const onPreference = (event) => {
      if (!event.matches) return; // Motion is not restarted if the setting is turned off again.
      pauseNow();
      flushSync(() => setStage('off'));
    };
    queries.forEach((query) => query.addEventListener('change', onPreference));
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      queries.forEach((query) => query.removeEventListener('change', onPreference));
    };
  }, [live]);

  // A rejected play(): blocked (pressed control, nothing stored), or failed when it followed a Play press.
  const requestPlay = useCallback((video) => {
    video.play().then(() => {
      playAfterPress.current = false;
    }, (error) => {
      if (videoElement.current !== video || error?.name === 'AbortError') return; // Interrupted by pause() or unmount.
      if (playAfterPress.current) {
        playAfterPress.current = false;
        setStage('failed');
      } else {
        setBlocked(true);
      }
    });
  }, []);

  // 4. Playback follows the visitor's choice, autoplay permission, visibility and the tab state.
  useEffect(() => {
    const video = videoElement.current;
    if (stage !== 'attached' || !video) return;
    const shouldPlay = !paused && !blocked && inView && tabVisible;
    if (shouldPlay && video.paused) requestPlay(video);
    else if (!shouldPlay && !video.paused) video.pause();
  }, [stage, paused, blocked, inView, tabVisible, requestPlay]);

  // 5. The control. aria-pressed is paused || blocked; storage failures are silent (AC-V1-12).
  const toggle = useCallback(() => {
    if (paused || blocked) {
      setPaused(false);
      setBlocked(false);
      removeKey(CLOSING_VIDEO_KEY);
      playAfterPress.current = true;
      const video = videoElement.current;
      if (stage === 'ready') setStage('attached');
      else if (video && video.paused && inView && tabVisible) requestPlay(video); // Inside the gesture.
    } else {
      setPaused(true);
      writeKey(CLOSING_VIDEO_KEY, 'paused');
      videoElement.current?.pause();
    }
  }, [paused, blocked, stage, inView, tabVisible, requestPlay]);

  // The muted state must be on the element before any play() (LH-V1-4 rule 2). Unmounting releases the download
  // and resets `started`, so a later attach stays hidden until its own first 'playing' (item 8).
  const videoRef = useCallback((video) => {
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      videoElement.current = video;
      return;
    }
    if (videoElement.current) releaseVideo(videoElement.current);
    videoElement.current = null;
    setStarted(false);
  }, []);

  // 8. The first 'playing' makes the video visible; it stays visible on its frame whenever it is paused (DQ-V1-1 A).
  const onPlaying = useCallback(() => setStarted(true), []);
  // 6. Every source exhausted, or a media error: the poster stays and the control goes. Nothing is thrown.
  const fail = useCallback(() => setStage((current) => (current === 'attached' ? 'failed' : current)), []);
  // DEF-V1-02: only the element's own error, or the last playable <source> failing, fails the video.
  const onError = useCallback((event) => {
    if (isOwnMediaError(event)) fail();
  }, [fail]);
  const onSourceError = useCallback((event) => {
    if (!laterSourceRemains(event.currentTarget)) fail();
  }, [fail]);

  // DEF-V1-01: a poster that fails to load is concealed, so the band shows the overlay only (design.md V1-7).
  // A later load shows it again.
  const posterRef = useCallback((img) => {
    if (posterBroken(img)) setPosterFailed(true);
  }, []);
  const onPosterError = useCallback(() => setPosterFailed(true), []);
  const onPosterLoad = useCallback(() => setPosterFailed(false), []);

  return {
    mediaRef,
    videoRef,
    attached: stage === 'attached',
    showControl: stage === 'ready' || stage === 'attached',
    started: stage === 'attached' && started,
    pressed: paused || blocked,
    toggle,
    onPlaying,
    onError,
    onSourceError,
    posterFailed,
    posterRef,
    onPosterError,
    onPosterLoad,
  };
}
