import { useRef } from 'react';

export function SegmentedControl({ label, value, options, onChange, className = '', dataAttribute }) {
  const buttons = useRef([]);
  function onKeyDown(event, index) {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % options.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + options.length - 1) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    buttons.current[next]?.focus();
    onChange(options[next].value);
  }
  return (
    <div className={`segmented-control ${className}`} role="radiogroup" aria-label={label}>
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={element => { buttons.current[index] = element; }}
          type="button"
          role="radio"
          aria-label={option.label}
          aria-checked={value === option.value}
          tabIndex={value === option.value ? 0 : -1}
          title={option.label}
          {...(dataAttribute ? { [dataAttribute]: option.value } : {})}
          onClick={() => onChange(option.value)}
          onKeyDown={event => onKeyDown(event, index)}
        >
          {option.content ?? option.value}
        </button>
      ))}
    </div>
  );
}
