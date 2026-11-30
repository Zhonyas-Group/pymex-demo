import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Search, User } from 'lucide-react';
import { Cliente } from '../types';

interface ClientAutocompleteProps {
  value: string;
  clients: Cliente[];
  onChange: (value: string) => void;
  onSelect: (client: Cliente) => void;
  id?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

const normalize = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es')
  .trim();

export default function ClientAutocomplete({
  value,
  clients,
  onChange,
  onSelect,
  id,
  placeholder = 'Escribe o busca un cliente…',
  autoFocus = false,
}: ClientAutocompleteProps) {
  const generatedListId = useId();
  const listId = `${id || generatedListId}-clientes`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(() => {
    const query = normalize(value);
    const ordered = [...clients].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    if (!query) return ordered.slice(0, 8);
    return ordered.filter(client => normalize(
      `${client.nombre} ${client.telefono} ${client.correo ?? ''}`
    ).includes(query)).slice(0, 8);
  }, [clients, value]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const select = (client: Cliente) => {
    onSelect(client);
    setOpen(false);
    setActiveIndex(0);
  };

  return (
    <div ref={containerRef} className="relative mt-1">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-secondary" />
        <input
          id={id}
          type="text"
          autoFocus={autoFocus}
          value={value}
          onFocus={() => setActiveIndex(0)}
          onClick={() => { setOpen(true); setActiveIndex(0); }}
          onChange={(event) => { onChange(event.target.value); setOpen(true); setActiveIndex(0); }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex(current => Math.min(Math.max(matches.length - 1, 0), current + 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex(current => Math.max(0, current - 1));
            } else if (event.key === 'Enter' && open && matches[activeIndex]) {
              event.preventDefault();
              select(matches[activeIndex]);
            } else if (event.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && matches[activeIndex] ? `${listId}-${matches[activeIndex].id}` : undefined}
          className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm text-txt-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {open && (
        <div className="absolute z-[90] mt-1 w-full min-w-[260px] rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
          <div id={listId} role="listbox" aria-label="Clientes registrados" className="max-h-72 overflow-y-auto">
            {matches.map((client, index) => (
              <button
                key={client.id}
                id={`${listId}-${client.id}`}
                type="button"
                role="option"
                aria-selected={client.nombre === value}
                onMouseDown={event => event.preventDefault()}
                onClick={() => select(client)}
                className={`flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left ${index === activeIndex ? 'bg-primary/5' : 'hover:bg-primary/5'}`}
              >
                <User className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-txt-primary">{client.nombre}</span>
                  <span className="block truncate text-[11px] text-txt-secondary">{client.telefono}{client.correo ? ` · ${client.correo}` : ''}</span>
                </span>
                {client.nombre === value && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
              </button>
            ))}
            {matches.length === 0 && (
              <p className="px-3 py-4 text-center text-xs text-txt-secondary">
                No hay clientes registrados con esa búsqueda. Puedes continuar escribiendo un cliente nuevo.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
