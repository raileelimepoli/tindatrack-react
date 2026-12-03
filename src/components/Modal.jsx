import { useEffect, useId, useRef } from 'react';
import Icon from './Icon.jsx';
// A native dialog handles modal focus and prevents background interaction.
export default function Modal({ title, children, onClose, requireExplicitDismissal = false, fallbackFocusRef }) {
    const ref = useRef(null);
    const headingId = useId();
    const startedOnBackdrop = useRef(false);
    useEffect(() => {
        const dialog = ref.current;
        const trigger = document.activeElement;
        const fallback = fallbackFocusRef?.current;
        if (!dialog.open) dialog.showModal();
        return () => {
            if (dialog.open)
                dialog.close();
            // Checkout clears the cart, disabling the original submit button.
            if (trigger instanceof HTMLElement && trigger.isConnected &&
                trigger !== document.body && !trigger.matches(':disabled')) {
                trigger.focus();
            }
            if (document.activeElement !== trigger || trigger === document.body ||
                !(trigger instanceof HTMLElement) || trigger.matches(':disabled')) {
                if (fallback?.isConnected) fallback.focus();
            }
        };
    }, [fallbackFocusRef]);
    // A backdrop click starts and ends outside the dialog's visible rectangle.
    const isBackdrop = event => {
        if (event.target !== ref.current) return false;
        const { left, right, top, bottom } = ref.current.getBoundingClientRect();
        return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    };
    // A rapid second checkout click can also hit an action inside the new receipt.
    const guardRepeatedClick = event => {
        if (requireExplicitDismissal && event.detail > 1) {
            event.preventDefault();
            event.stopPropagation();
        }
    };
    return <dialog ref={ref} onClickCapture={guardRepeatedClick} aria-labelledby={headingId} onPointerDown={event => { startedOnBackdrop.current = isBackdrop(event); }} onClick={event => { if (!requireExplicitDismissal && startedOnBackdrop.current && isBackdrop(event)) onClose(); startedOnBackdrop.current = false; }} onCancel={event => { event.preventDefault(); onClose(); }} className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-panel border border-app-border bg-app-surface text-app-text shadow-xl backdrop:bg-black/50 dark:border-night-border dark:bg-night-surface dark:text-night-text">
    <div className="flex items-center justify-between gap-3 border-b border-app-border p-4 dark:border-night-border">
        <h2 id={headingId} className="text-lg font-extrabold">
          {title}
        </h2>
        <button type="button" aria-label="Close dialog" onClick={onClose} className="grid min-h-11 min-w-11 place-items-center rounded-control hover:bg-app-background dark:hover:bg-night-input">
          <Icon name="close"/>
        </button>
      </div>
    <div className="p-4 sm:p-5">
        {children}
      </div>
  </dialog>;
}
