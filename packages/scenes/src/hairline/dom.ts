/*
 * Per-frame DOM writes that skip values already in place. Writing an
 * attribute's current value still makes the browser re-parse it and
 * invalidate style and layout (an SVG `d` rebuilds its shape), and rewriting a
 * custom property restyles every descendant, which under an avatar is
 * hundreds of nodes.
 */

/** setAttribute, skipped when the attribute already holds `value`. */
export function setAttr(el: Element, name: string, value: string): void {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/** removeAttribute, skipped when the attribute is already absent. */
export function removeAttr(el: Element, name: string): void {
  if (el.hasAttribute(name)) el.removeAttribute(name);
}

/** style.setProperty (custom properties included), skipped when the inline value is unchanged. */
export function setStyle(el: ElementCSSInlineStyle, name: string, value: string): void {
  if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
}

function setAttributeIfChanged(this: Element, name: string, value: string): void {
  if (this.getAttribute(name) !== String(value)) Element.prototype.setAttribute.call(this, name, value);
}

/**
 * Makes `setAttribute` on every element under `root` skip unchanged values.
 * Omnitar's runtime rewrites each part's attributes on every frame, and about
 * nine in ten of those writes repeat the current value. Pattern tiles are
 * never written, so they are left alone.
 */
export function skipUnchangedAttributeWrites(root: Element): void {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (node) => ((node as Element).localName === 'pattern' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let node: Node | null = walker.currentNode;
  while (node) {
    (node as Element).setAttribute = setAttributeIfChanged;
    node = walker.nextNode();
  }
}
