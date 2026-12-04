import { Pause, Play } from 'lucide-react';
import { CLOSING_MEDIA } from '../config/homepageMedia';
import { HOMEPAGE_LOWER_CLOSING_VIDEO } from '../data/homepageLowerContent';
import { CLOSING_VIDEO_MP4_TYPE, CLOSING_VIDEO_WEBM_TYPE } from '../hooks/closingVideoPolicy';

// FEAT-006 Amendment V1: the S-6 media layer and its pause control (technical-design LH-V1-4, design.md V1-2 and V1-8).
// Presentational only: state comes from useClosingVideo(). The media layer is decorative and hidden from assistive
// technology; the server HTML holds only the lazy poster and the overlay, never a video element.
function mediaUrl(name) {
  return `${CLOSING_MEDIA.urlBase}/${name}`;
}

export function ClosingBackdrop({ video }) {
  const { webm, mp4, posterWebp, posterJpg, width, height } = CLOSING_MEDIA;
  return (
    <div
      className="closing-media"
      aria-hidden="true"
      data-closing-media
      data-state={video.started ? 'started' : undefined}
      ref={video.mediaRef}
    >
      <picture>
        <source type="image/webp" srcSet={mediaUrl(posterWebp)} />
        <img
          className="closing-media__poster"
          src={mediaUrl(posterJpg)}
          alt=""
          data-load={video.posterFailed ? 'failed' : undefined}
          ref={video.posterRef}
          onError={video.onPosterError}
          onLoad={video.onPosterLoad}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
      </picture>
      {video.attached && (
        <video
          className="closing-media__video"
          ref={video.videoRef}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          onPlaying={video.onPlaying}
          onError={video.onError}
        >
          <source src={mediaUrl(webm)} type={CLOSING_VIDEO_WEBM_TYPE} onError={video.onSourceError} />
          <source src={mediaUrl(mp4)} type={CLOSING_VIDEO_MP4_TYPE} onError={video.onSourceError} />
        </video>
      )}
      <span className="closing-media__overlay" />
    </div>
  );
}

// A native button, so Enter and Space work. The name stays fixed; aria-pressed carries the paused state (VQ-5 A).
export function ClosingVideoToggle({ video }) {
  const Icon = video.pressed ? Play : Pause;
  return (
    <button
      type="button"
      className="closing-video-toggle"
      aria-pressed={video.pressed}
      data-nudge-avoid
      onClick={video.toggle}
    >
      <Icon size={15} aria-hidden="true" />
      {HOMEPAGE_LOWER_CLOSING_VIDEO.pauseLabel}
    </button>
  );
}
