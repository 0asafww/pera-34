/**
 * Splits an element's text into word wrappers while keeping inline markup
 * (<em>, <span>) intact. Returns the inner elements so GSAP can animate them.
 * The original HTML is stored so the split can be undone.
 */
export const splitWords = (root: HTMLElement): HTMLElement[] => {
  if (root.dataset.split === 'done') {
    return Array.from(root.querySelectorAll<HTMLElement>('.kw'));
  }
  root.dataset.original = root.innerHTML;
  const inners: HTMLElement[] = [];
  const process = (node: Node, parent: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      if (!text.trim()) return;
      const words = text.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      words.forEach((word) => {
        if (!word) return;
        if (/^\s+$/.test(word)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        const wordEl = document.createElement('span');
        wordEl.className = 'kw';
        const inner = document.createElement('span');
        inner.className = 'kw__in';
        inner.textContent = word;
        wordEl.appendChild(inner);
        frag.appendChild(wordEl);
        inners.push(inner);
      });
      parent.replaceChild(frag, node);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      Array.from(el.childNodes).forEach((child) => process(child, el));
    }
  };
  Array.from(root.childNodes).forEach((child) => process(child, root));
  root.dataset.split = 'done';
  return inners;
};

export const unsplitWords = (root: HTMLElement) => {
  if (root.dataset.original !== undefined) {
    root.innerHTML = root.dataset.original;
    delete root.dataset.original;
    delete root.dataset.split;
  }
};
