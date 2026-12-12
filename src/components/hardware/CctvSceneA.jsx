import React, { useEffect, useRef } from 'react';
import GlassSwitch from './GlassSwitch';
import { CCTV_MEDIA, cctvScenesReady } from '../../config/hardwareMedia';
import { CCTV_SCENE_REGISTER } from '../../data/cctvSceneRegister';
import { HARDWARE_PAGE } from '../../data/hardwareData';

// FEAT-008 treatment A (ADR-011 Decision 1, technical-design HW-6 and HW-7): the same entrance with and without a
// visible camera. Renders nothing unless the register is complete (D-17), so the page ships without a scene, without
// a comparison switch and without any empty frame. A failed image removes the whole figure; the text stays.
const SCENES = [
  { slot: 'shop-with', premises: 'business', view: 'with' },
  { slot: 'shop-without', premises: 'business', view: 'without' },
  { slot: 'home-with', premises: 'home', view: 'with' },
  { slot: 'home-without', premises: 'home', view: 'without' },
];

const sceneSources = (slot) => {
  const files = [...slot.files].sort((a, b) => a.width - b.width);
  const url = (file) => `${CCTV_MEDIA.urlBase}/${file.name}`;
  return {
    src: url(files[files.length - 1]),
    srcSet: files.map((file) => `${url(file)} ${file.width}w`).join(', '),
  };
};

const CctvSceneA = () => {
  const frameRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const images = [...frame.querySelectorAll('img')];
    const fail = () => frame.setAttribute('data-media', 'failed');
    // An image that failed before hydration never fires `error` again (homepage DEF-V1-01 pattern).
    if (images.some((image) => image.complete && image.naturalWidth === 0 && image.getAttribute('src'))) fail();
    images.forEach((image) => image.addEventListener('error', fail));
    return () => images.forEach((image) => image.removeEventListener('error', fail));
  }, []);

  if (!cctvScenesReady(CCTV_SCENE_REGISTER)) return null;
  const { cctv } = HARDWARE_PAGE;

  return (
    <figure className="hw-scene" ref={frameRef}>
      {SCENES.map(({ slot: slotId, premises, view }) => {
        const slot = CCTV_SCENE_REGISTER.slots[slotId];
        const { src, srcSet } = sceneSources(slot);
        const isDefault = premises === 'business' && view === 'with';
        return (
          <img
            key={slotId}
            className={`hw-scene__img hw-scene__img--${premises}-${view}`}
            src={src}
            srcSet={srcSet}
            sizes="(min-width: 1280px) 1216px, 100vw"
            width={slot.width}
            height={slot.height}
            alt={slot.alt}
            decoding="async"
            loading={isDefault ? 'eager' : 'lazy'}
          />
        );
      })}
      <p className="hw-scene__tag">{cctv.sceneTag}</p>
      <GlassSwitch name="hw-view" legend={cctv.viewLegend} options={cctv.viewOptions} defaultValue="with" variant="view" />
    </figure>
  );
};

export default CctvSceneA;
