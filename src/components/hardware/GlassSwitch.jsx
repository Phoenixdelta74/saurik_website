import React from 'react';

// FEAT-008 (ADR-011 Decision 3): a two-option glass switch built as a native radio group. There is no React state and
// no measuring script: the browser keeps the checked radio, and Hardware.css draws the pill and shows the matching
// content through :has(). It works without JavaScript and adds no history entries.
const GlassSwitch = ({ name, legend, options, defaultValue, variant }) => (
  <fieldset className={`hw-switch-group hw-switch-group--${variant}`}>
    <legend className="hw-sr-only">{legend}</legend>
    <div className={`hw-switch hw-switch--${variant}`}>
      {options.map(({ value, label, Icon }) => (
        <label key={value} className="hw-switch__option">
          <input className="hw-switch__input" type="radio" name={name} value={value} defaultChecked={value === defaultValue} />
          {Icon ? <Icon size={16} aria-hidden="true" /> : null}
          <span>{label}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default GlassSwitch;
