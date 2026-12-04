import { MessageCircle, X } from 'lucide-react';
import { ASSISTANT_NUDGE_COPY } from '../data/livingSiteContent';

export default function AssistantNudge({ nudge, bubbleRef, onQuestion }) {
  const visible = nudge.phase === 'visible';
  const measuring = nudge.phase === 'measuring';
  const content = visible || measuring;
  return (
    <div ref={bubbleRef} className="pv-nudge" data-state={measuring ? 'measuring' : visible ? 'visible' : 'hidden'}
      aria-hidden={measuring ? 'true' : undefined} inert={measuring ? '' : undefined}
      onPointerEnter={nudge.onPointerEnter} onPointerLeave={nudge.onPointerLeave} onFocus={nudge.onFocus} onBlur={nudge.onBlur}>
      <p className="pv-nudge__message" role="status">{visible ? ASSISTANT_NUDGE_COPY.message : ''}</p>
      {content && <>
        <span className="pv-nudge__icon" aria-hidden="true"><MessageCircle size={18} /></span>
        {measuring && <p className="pv-nudge__measurement" aria-hidden="true">{ASSISTANT_NUDGE_COPY.message}</p>}
        <button type="button" className="pv-nudge__close" aria-label={ASSISTANT_NUDGE_COPY.dismissLabel} onClick={nudge.dismiss} tabIndex={measuring ? -1 : undefined}><X size={18} aria-hidden="true" /></button>
        <ul className="pv-nudge__suggestions" aria-label={ASSISTANT_NUDGE_COPY.suggestionsLabel}>
          {ASSISTANT_NUDGE_COPY.suggestions.map((question) => <li key={question}><button type="button" tabIndex={measuring ? -1 : undefined} onClick={() => nudge.select(question, onQuestion)}>{question}</button></li>)}
        </ul>
      </>}
    </div>
  );
}
