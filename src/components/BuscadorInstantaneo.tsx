import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface BuscadorInstantaneoProps {
  id?: string;
  placeholder: string;
  onSearch: (value: string) => void;
  valorActual: string;
}

export default function BuscadorInstantaneo({
  id,
  placeholder,
  onSearch,
  valorActual
}: BuscadorInstantaneoProps) {
  const [interno, setInterno] = useState(valorActual);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setInterno(valorActual);
  }, [valorActual]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInterno(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(val), 300);
  };

  const handleClear = () => {
    setInterno('');
    clearTimeout(timerRef.current);
    onSearch('');
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-4 w-4 text-txt-secondary" />
      </div>
      <input
        id={id || 'instant-search-input'}
        type="text"
        className="block w-full pl-10 pr-10 py-2 border border-gray-200 rounded-lg text-sm bg-white placeholder-txt-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        placeholder={placeholder}
        value={interno}
        onChange={handleInputChange}
        aria-label={placeholder}
        autoComplete="off"
      />
      {interno && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-txt-secondary hover:text-txt-primary transition-colors"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
