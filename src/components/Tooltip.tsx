import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const HALF_WIDTH = 160; // max-w-xs / 2

/**
 * Bubble under `children` on hover, focus or tap. It is drawn in <body> so cards with
 * overflow-hidden can't cut it; screen readers get the text through aria-describedby.
 */
interface TooltipProps {
  text: string;
  children: ReactNode;
  /** Let keyboards reach it; leave off inside another control (a button) */
  focusable?: boolean;
  className?: string;
}

const Tooltip = ({ text, children, focusable = false, className = 'shrink-0' }: TooltipProps) => {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const show = () => setRect(ref.current?.getBoundingClientRect() ?? null);
  const hide = () => setRect(null);

  useEffect(() => {
    if (!rect) return;
    window.addEventListener('scroll', hide, { passive: true, once: true });
    return () => window.removeEventListener('scroll', hide);
  }, [rect]);

  const center = rect && Math.min(Math.max(rect.left + rect.width / 2, HALF_WIDTH + 8), window.innerWidth - HALF_WIDTH - 8);

  return (
    <span
      ref={ref}
      aria-describedby={id}
      tabIndex={focusable ? 0 : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      className={`inline-flex rounded outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${className}`}
    >
      {children}
      <span id={id} className="sr-only">
        {text}
      </span>
      {rect &&
        createPortal(
          <span
            aria-hidden
            className="pointer-events-none fixed z-[1000] w-max max-w-xs -translate-x-1/2 rounded-lg bg-gray-900 px-2.5 py-1.5 text-center text-xs font-normal font-secondary text-white shadow-lg dark:bg-gray-100 dark:text-gray-900"
            style={{ top: rect.bottom + 6, left: center! }}
          >
            {text}
          </span>,
          document.body,
        )}
    </span>
  );
};

export default Tooltip;
