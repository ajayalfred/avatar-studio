import { useEffect, useRef, useState } from 'react';

export function PageMenu({ pages, value, onChange }) {
  const [open, setOpen] = useState(false);
  const host = useRef(null);
  const trigger = useRef(null);
  const items = useRef([]);
  const focusRequest = useRef(null);
  const selected = pages.find(page => page.id === value);

  useEffect(() => {
    if (!open) return;
    if (focusRequest.current !== null) {
      items.current[focusRequest.current]?.focus();
      focusRequest.current = null;
    }
    const outside = event => { if (!host.current.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function focusItem(index) {
    if (open) items.current[index]?.focus();
    else { focusRequest.current = index; setOpen(true); }
  }
  function close() {
    setOpen(false);
    trigger.current.focus();
  }
  function menuKey(event, index) {
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % pages.length;
    else if (event.key === 'ArrowUp') next = (index + pages.length - 1) % pages.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = pages.length - 1;
    else return;
    event.preventDefault();
    focusItem(next);
  }

  return (
    <div className="studio-page-picker" data-open={open} ref={host}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setOpen(true); }}
      onPointerLeave={() => { if (!host.current.querySelector('[role="menu"]').contains(document.activeElement)) setOpen(false); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); } }}>
      <button className="studio-page-trigger" type="button" ref={trigger} id="studio-page-trigger"
        aria-haspopup="menu" aria-expanded={open} aria-controls="studio-page-menu"
        onClick={() => setOpen(previous => !previous)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault(); focusItem(event.key === 'ArrowDown' ? 0 : pages.length - 1);
          }
        }}>
        <span>{selected.label}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
      </button>
      <div className="studio-page-menu" id="studio-page-menu" role="menu" aria-label="Studio pages" hidden={!open}>
        {pages.map((page, index) => <button key={page.id} type="button" id={`tab-${page.id}`}
          ref={element => { items.current[index] = element; }} role="menuitemradio" aria-checked={value === page.id}
          aria-controls={`panel-${page.id}`} tabIndex={-1}
          onClick={() => { onChange(page.id); close(); }} onKeyDown={event => menuKey(event, index)}>{page.label}</button>)}
      </div>
    </div>
  );
}
