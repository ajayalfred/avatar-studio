import { useEffect, useId, useRef, useState } from 'react';

const visibleSizes = [32, 40, 48];
const moreSizes = [24, 64, 96, 128];

export function PixelSizeControl({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const host = useRef(null);
  const trigger = useRef(null);
  const items = useRef([]);
  const focusRequest = useRef(null);
  const extraSelected = moreSizes.includes(value);

  useEffect(() => {
    if (!open) return;
    if (focusRequest.current !== null) {
      items.current[focusRequest.current]?.focus();
      focusRequest.current = null;
    }
    const outside = event => {
      if (!host.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function focusItem(index) {
    if (open) items.current[index]?.focus();
    else {
      focusRequest.current = index;
      setOpen(true);
    }
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function menuKey(event, index) {
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % moreSizes.length;
    else if (event.key === 'ArrowUp') next = (index + moreSizes.length - 1) % moreSizes.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = moreSizes.length - 1;
    else return;
    event.preventDefault();
    focusItem(next);
  }

  return <div className="segmented-control pixel-omni-size-picker" role="group" aria-label="Pixel avatar display size" ref={host}
    onPointerLeave={() => {
      if (!items.current.some(item => item === document.activeElement)) setOpen(false);
    }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
    {visibleSizes.map(size => <button key={size} type="button" aria-label={`${size} pixels`} aria-pressed={value === size}
      onClick={() => { onChange(size); setOpen(false); }}>{size}</button>)}
    <div className="pixel-omni-size-overflow"
      onPointerEnter={event => { if (event.pointerType !== 'touch') setOpen(true); }}>
      <button type="button" ref={trigger} className="pixel-omni-size-trigger" data-selected={extraSelected}
        aria-label={`More sizes, current size ${value} pixels`} title="More sizes" aria-haspopup="menu" aria-expanded={open} aria-controls={menuId}
        onClick={() => focusItem(Math.max(0, moreSizes.indexOf(value)))}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            focusItem(event.key === 'ArrowDown' ? 0 : moreSizes.length - 1);
          }
        }}>
        {extraSelected && <span>{value}</span>}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div id={menuId} className="pixel-omni-size-menu" role="menu" aria-label="More avatar sizes" hidden={!open}>
        {moreSizes.map((size, index) => <button key={size} type="button" role="menuitemradio" aria-checked={value === size}
          ref={element => { items.current[index] = element; }} tabIndex={-1}
          onClick={() => { onChange(size); close(); }} onKeyDown={event => menuKey(event, index)}>{size} px</button>)}
      </div>
    </div>
  </div>;
}
