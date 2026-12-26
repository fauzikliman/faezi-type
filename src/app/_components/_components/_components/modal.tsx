import clsx from "clsx";
import { type ReactNode, useEffect } from "react";

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  width,
  height,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  footer?: ReactNode;
  width?: string;
  height?: string;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={clsx(
        { "hidden opacity-0": !isOpen },
        "fixed inset-0 z-50 flex items-center-safe justify-center overflow-y-auto bg-scrim p-4 backdrop-blur-sm transition transition-discrete starting:opacity-0",
      )}
      aria-hidden="true"
    >
      <button
        type="button"
        className="absolute inset-0"
        onClick={onClose}
        aria-label="Close modal backdrop"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`${width} ${height} z-10 flex transform flex-col rounded-md bg-modal text-modal-foreground shadow-2xl transition-all`}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <h3 id="modal-title" className="text-lg font-semibold">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-tertiary-hover"
            aria-label="Close Modal"
          >
            <svg
              aria-labelledby="modal-title"
              className="h-5 w-5 stroke-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <title id="modal-title">Modal Close Button</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-auto">
          <div className="flex flex-1 px-6 py-4 text-sm leading-relaxed">
            {children}
          </div>
          {footer && (
            <div className="flex items-center justify-end gap-3 px-6 py-4">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
