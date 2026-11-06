"use client";
import { useEffect, useRef } from "react";

/**
 * Şablonun "nice-select" açılır menüsü (DropdownSelect) — kontrollü sürüm.
 * options: [{ value, label }]
 */
export default function DropdownSelect({ options, value, onChange, placeholder, addtionalParentClass = "" }) {
  const selectRef = useRef(null);
  useEffect(() => {
    const close = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) selectRef.current.classList.remove("open");
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const current = options.find((o) => String(o.value) === String(value ?? ""));
  return (
    <div className={`nice-select ${addtionalParentClass}`} ref={selectRef}>
      <span onClick={() => selectRef.current?.classList.toggle("open")} className="current">
        {current && current.value !== "" ? current.label : placeholder || options[0]?.label}
      </span>
      <ul className="list">
        {options.map((o) => (
          <li
            key={String(o.value)}
            onClick={() => {
              onChange(o.value);
              selectRef.current?.classList.remove("open");
            }}
            className={`option ${String(value ?? "") === String(o.value) ? "selected" : ""} text text-1`}>
            {o.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
