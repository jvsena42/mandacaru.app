export function initCopy(doc: Document = document): void {
  const status = doc.querySelector<HTMLElement>('[data-copy-status]');
  doc.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const original = btn.textContent ?? '';
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy ?? '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Clipboard API blocked: select the text so the user can copy manually.
        const target = btn.previousElementSibling;
        if (target) window.getSelection()?.selectAllChildren(target);
        return;
      }
      const done = btn.dataset.copiedLabel ?? original;
      btn.textContent = done;
      btn.classList.add('is-copied');
      if (status) status.textContent = done;
      window.setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
        if (status) status.textContent = '';
      }, 2000);
    });
  });
}
