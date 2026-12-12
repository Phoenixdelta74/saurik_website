import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

// FEAT-008 (technical-design HW-2.3, D-16, G-9): every answer is in the HTML; collapsed ones carry `hidden`. The shared
// FAQAccordion used by /software and /ai-chatbot stays untouched. The first answer is open on both server and client.
const HardwareFaq = ({ items }) => {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className="hw-faq__list">
      {items.map((item, index) => {
        const open = openIndex === index;
        const questionId = `hw-faq-q-${index}`;
        const answerId = `hw-faq-a-${index}`;
        return (
          <div key={item.q} className="hw-faq__item">
            <h3>
              <button
                type="button"
                className="hw-faq__q"
                id={questionId}
                aria-expanded={open}
                aria-controls={answerId}
                onClick={() => setOpenIndex(open ? null : index)}
              >
                <span>{item.q}</span>
                <span className="hw-faq__chev"><ChevronDown size={16} aria-hidden="true" /></span>
              </button>
            </h3>
            <div className="hw-faq__a" id={answerId} role="region" aria-labelledby={questionId} hidden={!open}>
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HardwareFaq;
