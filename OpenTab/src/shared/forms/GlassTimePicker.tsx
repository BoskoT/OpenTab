import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type GlassTimePickerProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  stepMinutes?: number;
  className?: string;
};

function createTimeOptions(stepMinutes: number) {
  const options: string[] = [];

  for (let minutes = 0; minutes < 24 * 60; minutes += stepMinutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    options.push(`${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`);
  }

  return options;
}

export function GlassTimePicker({
  label,
  value,
  onChange,
  stepMinutes = 30,
  className = "",
}: GlassTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  const options = useMemo(() => createTimeOptions(stepMinutes), [stepMinutes]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();

      if (!rect) {
        return;
      }

      setPosition({
        top: rect.bottom + 10,
        left: rect.left,
        width: rect.width,
      });
    };

    updatePosition();

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (triggerRef.current?.contains(target)) {
        return;
      }

      if (popupRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={`glass-time-picker ${className}`.trim()}>
      <label>{label}</label>

      <button
        ref={triggerRef}
        type="button"
        className={`glass-time-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((currentValue) => !currentValue)}
      >
        <span>{value || "Izaberi vreme"}</span>
        <span className="glass-time-chevron">⌵</span>
      </button>

      {open
        ? createPortal(
            <div
              ref={popupRef}
              className="glass-time-popup custom-scrollbar"
              style={{
                top: position.top,
                left: position.left,
                width: position.width,
              }}
            >
              {options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`glass-time-option ${option === value ? "active" : ""}`}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  {option}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}