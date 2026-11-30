import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface SearchSelectOption {
  value: string;
  label: string;
  description?: string;
  searchText?: string;
  disabled?: boolean;
}

interface SearchSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchSelectOption[];
  placeholder?: string;
  emptyLabel?: string;
  noResultsLabel?: string;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  keepOpenOnSelect?: boolean;
  hideDisabledOptions?: boolean;
}

const normalizar = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

export default function SearchSelect({
  value,
  onChange,
  options,
  placeholder = 'Buscar…',
  emptyLabel,
  noResultsLabel = 'No se encontraron coincidencias.',
  disabled = false,
  className = '',
  ariaLabel,
  autoFocus = false,
  keepOpenOnSelect = false,
  hideDisabledOptions = false,
}: SearchSelectProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const selected = options.find(option => option.value === value);

  const results = useMemo(() => {
    const term = normalizar(query);
    const available = hideDisabledOptions ? options.filter(option => !option.disabled) : options;
    if (!term) return available.slice(0, 8);
    return available
      .filter(option => normalizar(`${option.label} ${option.description ?? ''} ${option.searchText ?? ''}`).includes(term))
      .slice(0, 8);
  }, [hideDisabledOptions, options, query]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const abrir = () => {
    if (disabled) return;
    if (open) return;
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  };

  const seleccionar = (option: SearchSelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    setQuery('');
    setActiveIndex(0);
    if (keepOpenOnSelect) {
      setOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(current => results.length === 0 ? 0 : Math.min(results.length - 1, current + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(current => Math.max(0, current - 1));
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      seleccionar(results[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setQuery('');
      setOpen(false);
      inputRef.current?.blur();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-secondary" />
        <input
        ref={inputRef}
        type="text"
        autoFocus={autoFocus}
        value={open ? query : selected?.label ?? ''}
        onFocus={abrir}
        onClick={abrir}
        onChange={(event) => {
          if (!open) setOpen(true);
          setQuery(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleInputKeyDown}
        disabled={disabled}
        placeholder={open ? placeholder : emptyLabel ?? placeholder}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel ?? selected?.label ?? placeholder}
        aria-activedescendant={open && results[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
        className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-9 text-sm text-txt-primary outline-none transition-colors placeholder:text-txt-secondary focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <ChevronDown className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-secondary transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>

      {open && (
        <div className="absolute z-[80] mt-1 w-full min-w-[240px] rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
          <div id={listboxId} className="max-h-72 overflow-y-auto" role="listbox" aria-label={ariaLabel ?? placeholder}>
            {emptyLabel && (
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => { onChange(''); setQuery(''); setOpen(false); inputRef.current?.blur(); }}
                className="flex w-full rounded-lg px-3 py-2 text-left text-sm text-txt-secondary hover:bg-gray-50"
              >
                {emptyLabel}
              </button>
            )}
            {results.map((option, index) => (
              <button
                key={option.value}
                id={`${listboxId}-${index}`}
                type="button"
                disabled={option.disabled}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => seleccionar(option)}
                className={`flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left disabled:cursor-not-allowed disabled:opacity-45 ${index === activeIndex ? 'bg-primary/5' : 'hover:bg-primary/5'}`}
                role="option"
                aria-selected={option.value === value}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-txt-primary">{option.label}</span>
                  {option.description && <span className="block truncate text-[11px] text-txt-secondary">{option.description}</span>}
                </span>
                {option.value === value && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
              </button>
            ))}
            {results.length === 0 && <p className="px-3 py-4 text-center text-xs text-txt-secondary">{noResultsLabel}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
