import React, { useEffect, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowLeftRight,
  ArrowUpCircle,
  Building2,
  Calendar,
  ChevronDown,
  FileSpreadsheet,
  ContactRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  PanelLeft,
  Palette,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Check,
  Users,
  WalletCards,
  X
} from 'lucide-react';
import type { Sucursal } from '../types';

type DropdownKey = 'movimientos' | 'gestion';
type IconType = React.ComponentType<{ className?: string }>;

interface NavItem {
  label: string;
  route: string;
  icon: IconType;
  permiso?: string;
  permisosAlternativos?: string[];
}

interface TopNavigationProps {
  id?: string;
  rutaActual: string;
  onNavigate: (tab: string) => void;
  homeRoute?: string;
  usuarioActivo?: { username: string; nombre_completo: string } | null;
  onLogout?: () => void;
  esSuperAdmin?: boolean;
  puede?: (permiso: string) => boolean;
  tieneEmpresa?: boolean;
  configuracionLocal?: boolean;
  sucursales?: Sucursal[];
  sucursalActivaId?: number | null;
  onSucursalChange?: (id: number) => void;
  iconRailVisible?: boolean;
  onIconRailChange?: (visible: boolean) => void;
}

const mainItems: NavItem[] = [
  { label: 'Inicio', route: 'dashboard', icon: LayoutDashboard },
  { label: 'Inventario', route: 'inventario', icon: Package, permiso: 'productos.ver' },
  { label: 'Catálogo', route: 'catalogo', icon: ShoppingBag, permiso: 'catalogo.usar' },
];

const movementsItems: NavItem[] = [
  { label: 'Entradas', route: 'entradas', icon: ArrowDownCircle, permiso: 'entradas.ver' },
  { label: 'Salidas', route: 'salidas', icon: ArrowUpCircle, permiso: 'salidas.ver' },
  { label: 'Cotizaciones', route: 'cotizaciones', icon: FileSpreadsheet, permiso: 'cotizaciones.ver' },
  { label: 'Facturas', route: 'facturas', icon: Receipt, permiso: 'facturas.ver' },
  { label: 'Caja', route: 'caja', icon: WalletCards, permisosAlternativos: ['caja.ver', 'caja.abrir', 'caja.cerrar', 'caja.aportes', 'caja.retiros'] },
  { label: 'Citas', route: 'citas', icon: Calendar, permiso: 'citas.ver' },
];

const managementItems: NavItem[] = [
  {
    label: 'Sucursales',
    route: 'sucursales',
    icon: Building2,
    permisosAlternativos: ['productos.ver', 'transferencias.solicitar', 'transferencias.gestionar', 'miembros.gestionar', 'empresa.editar'],
  },
  { label: 'Clientes', route: 'clientes', icon: Users, permiso: 'clientes.ver' },
  { label: 'Proveedores', route: 'proveedores', icon: Building2, permiso: 'proveedores.ver' },
  { label: 'Reportes', route: 'reportes', icon: FileSpreadsheet, permiso: 'reportes.ver' },
];

function navButtonClass(isActive: boolean) {
  return `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${
    isActive ? 'bg-primary text-white' : 'text-txt-primary hover:bg-gray-50'
  }`;
}

function railButtonClass(isActive: boolean) {
  return `flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
    isActive ? 'bg-primary text-white' : 'text-txt-secondary hover:bg-gray-100 hover:text-txt-primary'
  }`;
}

function SelectorSucursal({
  sucursales,
  activaId,
  onChange,
  mobile = false,
}: {
  sucursales: Sucursal[];
  activaId?: number | null;
  onChange: (id: number) => void;
  mobile?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const contenedorRef = React.useRef<HTMLDivElement | null>(null);
  const activa = sucursales.find((s) => s.id === activaId) ?? sucursales[0];
  const termino = busqueda.trim().toLocaleLowerCase('es');
  const sucursalesFiltradas = termino
    ? sucursales.filter((s) => `${s.nombre} ${s.codigo} ${s.direccion || ''}`.toLocaleLowerCase('es').includes(termino))
    : sucursales;

  useEffect(() => {
    if (!abierto) return;
    const cerrarFuera = (event: PointerEvent) => {
      if (!contenedorRef.current?.contains(event.target as Node)) setAbierto(false);
    };
    const cerrarEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAbierto(false);
    };
    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, [abierto]);

  if (!activa) return null;

  return (
    <div ref={contenedorRef} className={`relative ${mobile ? 'mb-3 w-full' : 'mr-1'}`}>
      <button
        type="button"
        onClick={() => setAbierto((actual) => !actual)}
        className={`flex w-full items-center gap-2.5 border text-left transition-all hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 ${
          mobile ? 'rounded-2xl border-gray-200 bg-gray-50 px-3 py-3' : 'h-11 min-w-52 rounded-2xl border-gray-200 bg-white px-3 shadow-sm'
        }`}
        aria-haspopup="listbox"
        aria-expanded={abierto}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Building2 className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-txt-secondary">Sucursal activa</span>
          <span className="block truncate text-xs font-bold text-txt-primary">{activa.nombre}</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-txt-secondary transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div
          className={`${mobile ? 'relative mt-2 w-full' : 'absolute right-0 top-full z-50 mt-2 w-80'} overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_50px_rgba(55,35,65,0.18)]`}
          role="listbox"
          aria-label="Seleccionar sucursal"
        >
          <div className="border-b border-gray-100 bg-gray-50/80 px-4 py-3">
            <p className="text-xs font-extrabold text-txt-primary">Cambiar lugar de trabajo</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-txt-secondary">Inventario, ventas y documentos se cargarán para el local elegido.</p>
            <label className="mt-3 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm">
              <Search className="h-3.5 w-3.5 shrink-0 text-txt-secondary" />
              <input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar sucursal…" aria-label="Buscar sucursal" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400" />
              {busqueda && <button type="button" onClick={() => setBusqueda('')} className="rounded p-0.5 text-txt-secondary hover:bg-gray-100" aria-label="Limpiar búsqueda"><X className="h-3.5 w-3.5" /></button>}
            </label>
          </div>
          <div className="max-h-72 space-y-1 overflow-y-auto p-2">
            {sucursalesFiltradas.length === 0 && <p className="px-3 py-7 text-center text-xs text-txt-secondary">No encontramos esa sucursal.</p>}
            {sucursalesFiltradas.map((sucursal) => {
              const seleccionada = sucursal.id === activa.id;
              return (
                <button
                  key={sucursal.id}
                  type="button"
                  role="option"
                  aria-selected={seleccionada}
                  onClick={() => {
                    if (!seleccionada) onChange(sucursal.id);
                    setAbierto(false);
                    setBusqueda('');
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${seleccionada ? 'bg-primary/10' : 'hover:bg-gray-50'}`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${seleccionada ? 'bg-primary text-white' : 'bg-gray-100 text-txt-secondary'}`}>
                    {seleccionada ? <Check className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-txt-primary">{sucursal.nombre}</span>
                      {sucursal.es_principal && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase text-amber-700">Principal</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-txt-secondary">{sucursal.direccion || `Código ${sucursal.codigo}`}</span>
                  </span>
                  {seleccionada && <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" aria-label="Activa" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TopNavigation({
  id,
  rutaActual,
  onNavigate,
  homeRoute = 'dashboard',
  onLogout,
  esSuperAdmin,
  puede,
  tieneEmpresa = true,
  configuracionLocal = false,
  sucursales = [],
  sucursalActivaId,
  onSucursalChange,
  iconRailVisible = false,
  onIconRailChange,
}: TopNavigationProps) {
  const mostrarEquipo = tieneEmpresa && (puede ? puede('miembros.ver') : false);
  const mostrarEmpresa = (tieneEmpresa || configuracionLocal) && (puede ? puede('empresa.editar') : false);
  const superAdminPuro = Boolean(esSuperAdmin) && !tieneEmpresa;

  const [masAbierto, setMasAbierto] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<DropdownKey>>(
    () => new Set<DropdownKey>(['movimientos', 'gestion'])
  );

  const toggleMenu = (key: DropdownKey) => {
    setExpandedMenus(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const itemVisible = (item: NavItem) =>
    !puede
    || (!item.permiso && !item.permisosAlternativos)
    || Boolean(item.permiso && puede(item.permiso))
    || Boolean(item.permisosAlternativos?.some((p) => puede(p)));

  const principalesVisibles = mainItems.filter(itemVisible);
  const movimientosVisibles = movementsItems.filter(itemVisible);
  const gestionVisible = managementItems.filter(itemVisible);

  // Mobile bottom bar
  const bottomBarCandidates: NavItem[] = superAdminPuro
    ? []
    : [
        ...principalesVisibles.filter(i => i.route === 'dashboard'),
        ...principalesVisibles.filter(i => i.route === 'inventario'),
        ...movimientosVisibles.filter(i => i.route === 'cotizaciones'),
      ].slice(0, 3);
  const bottomBarRoutes = new Set(bottomBarCandidates.map(t => t.route));
  const rutaEnBottomBar = superAdminPuro ? rutaActual === 'super' : bottomBarRoutes.has(rutaActual);
  const masItemsPrincipales = principalesVisibles.filter(i => !bottomBarRoutes.has(i.route));
  const masItemsMovimientos = movimientosVisibles.filter(i => !bottomBarRoutes.has(i.route));

  // Close mobile bottom sheet on route change
  useEffect(() => {
    setMasAbierto(false);
  }, [rutaActual]);

  // Escape closes mobile bottom sheet
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMasAbierto(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll lock only for mobile bottom sheet
  useEffect(() => {
    document.body.style.overflow = masAbierto ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [masAbierto]);

  const navigateTo = (tab: string) => {
    setMasAbierto(false);
    onNavigate(tab);
  };

  const expanded = iconRailVisible;

  return (
    <>
      {/* ===== HEADER ===== */}
      <header
        id={id || 'app-top-navigation'}
        className="relative z-40 border-b border-gray-200 bg-white/95 backdrop-blur"
      >
        <div className="flex h-16 w-full items-center">
          {/* Columna alineada con el sidebar — solo desktop */}
          {onIconRailChange && (
            <div
              className={`hidden lg:flex h-full shrink-0 items-center border-r border-gray-200 transition-[width] duration-300 ease-in-out ${
                expanded ? 'w-64 justify-start px-3' : 'w-14 justify-center'
              }`}
            >
              <button
                type="button"
                onClick={() => onIconRailChange(!iconRailVisible)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary"
                aria-label={expanded ? 'Colapsar barra lateral' : 'Expandir barra lateral'}
                title={expanded ? 'Colapsar barra lateral' : 'Expandir barra lateral'}
              >
                <PanelLeft className="h-5 w-5" />
              </button>
            </div>
          )}

          <div className="flex flex-1 min-w-0 items-center justify-between gap-4 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => navigateTo(homeRoute)}
              className="flex min-w-0 items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              aria-label="Ir al inicio"
              title="Ir al inicio"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                <Package className="h-6 w-6" />
              </span>
              <span className="text-lg font-bold tracking-tight text-txt-primary">Pymex</span>
            </button>

            {!superAdminPuro && sucursales.length > 0 && onSucursalChange && (
              <div className="hidden lg:flex">
                <SelectorSucursal sucursales={sucursales} activaId={sucursalActivaId} onChange={onSucursalChange} />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ===== EXPANDING SIDEBAR — desktop only, always in DOM ===== */}
      <aside
        aria-label="Navegación"
        className={`fixed left-0 top-16 bottom-0 z-30 hidden lg:flex flex-col border-r border-gray-200 bg-white overflow-hidden transition-[width] duration-300 ease-in-out ${
          expanded ? 'w-64' : 'w-14'
        }`}
      >
        {/* Scrollable nav */}
        <div className={`flex flex-1 flex-col overflow-y-auto py-3 gap-1 ${expanded ? 'px-3' : 'px-2 items-center'}`}>

          {/* Main items */}
          {!superAdminPuro && principalesVisibles.map(item => {
            const Icon = item.icon;
            const isActive = rutaActual === item.route;
            return expanded ? (
              <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                className={navButtonClass(isActive)} aria-current={isActive ? 'page' : undefined}>
                <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
              </button>
            ) : (
              <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                title={item.label} aria-label={item.label} aria-current={isActive ? 'page' : undefined}
                className={railButtonClass(isActive)}>
                <Icon className="h-5 w-5" />
              </button>
            );
          })}

          {/* Movimientos */}
          {!superAdminPuro && movimientosVisibles.length > 0 && (
            expanded ? (
              <div className="w-full">
                <button type="button" onClick={() => toggleMenu('movimientos')}
                  className={navButtonClass(false)} aria-expanded={expandedMenus.has('movimientos')} aria-controls="sidebar-movimientos-panel">
                  <ArrowLeftRight className="h-4 w-4 shrink-0" />
                  <span className="flex-1">Movimientos</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${expandedMenus.has('movimientos') ? 'rotate-180' : ''}`} />
                </button>
                {expandedMenus.has('movimientos') && (
                  <div id="sidebar-movimientos-panel" className="mt-1 space-y-1 pl-4">
                    {movimientosVisibles.map(item => {
                      const Icon = item.icon;
                      const isActive = rutaActual === item.route;
                      return (
                        <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                          className={navButtonClass(isActive)} aria-current={isActive ? 'page' : undefined}>
                          <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              movimientosVisibles.map(item => {
                const Icon = item.icon;
                const isActive = rutaActual === item.route;
                return (
                  <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                    title={item.label} aria-label={item.label} aria-current={isActive ? 'page' : undefined}
                    className={railButtonClass(isActive)}>
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })
            )
          )}

          {/* Gestión */}
          {!superAdminPuro && gestionVisible.length > 0 && (
            expanded ? (
              <div className="w-full">
                <button type="button" onClick={() => toggleMenu('gestion')}
                  className={navButtonClass(false)} aria-expanded={expandedMenus.has('gestion')} aria-controls="sidebar-gestion-panel">
                  <ContactRound className="h-4 w-4 shrink-0" />
                  <span className="flex-1">Gestión</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${expandedMenus.has('gestion') ? 'rotate-180' : ''}`} />
                </button>
                {expandedMenus.has('gestion') && (
                  <div id="sidebar-gestion-panel" className="mt-1 space-y-1 pl-4">
                    {gestionVisible.map(item => {
                      const Icon = item.icon;
                      const isActive = rutaActual === item.route;
                      return (
                        <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                          className={navButtonClass(isActive)} aria-current={isActive ? 'page' : undefined}>
                          <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              gestionVisible.map(item => {
                const Icon = item.icon;
                const isActive = rutaActual === item.route;
                return (
                  <button key={item.route} type="button" onClick={() => navigateTo(item.route)}
                    title={item.label} aria-label={item.label} aria-current={isActive ? 'page' : undefined}
                    className={railButtonClass(isActive)}>
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })
            )
          )}
        </div>

        {/* Bottom section: config, team, super, logout */}
        <div className={`flex flex-col border-t border-gray-100 pt-2 pb-3 gap-1 ${expanded ? 'px-3' : 'px-2 items-center'}`}>
          {mostrarEmpresa && (
            expanded ? (
              <button type="button" onClick={() => navigateTo('empresa')} className={navButtonClass(rutaActual === 'empresa')} aria-current={rutaActual === 'empresa' ? 'page' : undefined}>
                <Palette className="h-4 w-4 shrink-0" /><span>Configuración</span>
              </button>
            ) : (
              <button type="button" onClick={() => navigateTo('empresa')} title="Configuración" aria-label="Configuración" aria-current={rutaActual === 'empresa' ? 'page' : undefined} className={railButtonClass(rutaActual === 'empresa')}>
                <Palette className="h-5 w-5" />
              </button>
            )
          )}
          {mostrarEquipo && (
            expanded ? (
              <button type="button" onClick={() => navigateTo('miembros')} className={navButtonClass(rutaActual === 'miembros')} aria-current={rutaActual === 'miembros' ? 'page' : undefined}>
                <Users className="h-4 w-4 shrink-0" /><span>Equipo</span>
              </button>
            ) : (
              <button type="button" onClick={() => navigateTo('miembros')} title="Equipo" aria-label="Equipo" aria-current={rutaActual === 'miembros' ? 'page' : undefined} className={railButtonClass(rutaActual === 'miembros')}>
                <Users className="h-5 w-5" />
              </button>
            )
          )}
          {esSuperAdmin && (
            expanded ? (
              <button type="button" onClick={() => navigateTo('super')} className={navButtonClass(rutaActual === 'super')} aria-current={rutaActual === 'super' ? 'page' : undefined}>
                <Settings className="h-4 w-4 shrink-0" /><span>Super Admin</span>
              </button>
            ) : (
              <button type="button" onClick={() => navigateTo('super')} title="Super Admin" aria-label="Super Admin" aria-current={rutaActual === 'super' ? 'page' : undefined} className={railButtonClass(rutaActual === 'super')}>
                <Settings className="h-5 w-5" />
              </button>
            )
          )}
          {onLogout && (
            expanded ? (
              <button type="button" onClick={() => onLogout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50">
                <LogOut className="h-4 w-4 shrink-0" /><span>Cerrar sesión</span>
              </button>
            ) : (
              <button type="button" onClick={() => onLogout()} title="Cerrar sesión" aria-label="Cerrar sesión" className="flex h-10 w-10 items-center justify-center rounded-xl text-rose-500 transition-colors hover:bg-rose-50">
                <LogOut className="h-5 w-5" />
              </button>
            )
          )}
        </div>
      </aside>

      {/* ===== MÓVIL: overlay del bottom sheet ===== */}
      {masAbierto && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-xs lg:hidden" onClick={() => setMasAbierto(false)} aria-hidden="true" />
      )}

      {/* ===== MÓVIL: bottom sheet "Más" ===== */}
      {masAbierto && (
        <div
          className="fixed left-0 right-0 z-[110] overflow-y-auto rounded-t-3xl bg-white shadow-2xl lg:hidden"
          style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))', maxHeight: 'calc(100dvh - 8rem - env(safe-area-inset-bottom))' }}
          role="navigation"
          aria-label="Menú completo"
        >
          <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white/95 px-5 py-3.5 backdrop-blur">
            <span className="text-sm font-bold text-txt-primary">Menú</span>
            <button type="button" onClick={() => setMasAbierto(false)} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-100" aria-label="Cerrar menú">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1 p-3">
            {!superAdminPuro && sucursales.length > 0 && onSucursalChange && (
              <div className="mb-3">
                <SelectorSucursal sucursales={sucursales} activaId={sucursalActivaId} onChange={onSucursalChange} mobile />
              </div>
            )}
            {!superAdminPuro && masItemsPrincipales.map(item => {
              const Icon = item.icon;
              return (
                <button key={item.route} type="button" onClick={() => navigateTo(item.route)} className={navButtonClass(rutaActual === item.route)} aria-current={rutaActual === item.route ? 'page' : undefined}>
                  <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
                </button>
              );
            })}
            {!superAdminPuro && masItemsMovimientos.length > 0 && (
              <div className="mt-2 space-y-1 border-t border-gray-100 pt-2">
                {masItemsMovimientos.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.route} type="button" onClick={() => navigateTo(item.route)} className={navButtonClass(rutaActual === item.route)} aria-current={rutaActual === item.route ? 'page' : undefined}>
                      <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {!superAdminPuro && gestionVisible.length > 0 && (
              <div className="mt-2 space-y-1 border-t border-gray-100 pt-2">
                {gestionVisible.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.route} type="button" onClick={() => navigateTo(item.route)} className={navButtonClass(rutaActual === item.route)} aria-current={rutaActual === item.route ? 'page' : undefined}>
                      <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {(mostrarEmpresa || mostrarEquipo || (esSuperAdmin && !superAdminPuro)) && (
              <div className="mt-2 space-y-1 border-t border-gray-100 pt-2">
                {mostrarEmpresa && (
                  <button type="button" onClick={() => navigateTo('empresa')} className={navButtonClass(rutaActual === 'empresa')} aria-current={rutaActual === 'empresa' ? 'page' : undefined}>
                    <Palette className="h-4 w-4 shrink-0" /><span>Configuración</span>
                  </button>
                )}
                {mostrarEquipo && (
                  <button type="button" onClick={() => navigateTo('miembros')} className={navButtonClass(rutaActual === 'miembros')} aria-current={rutaActual === 'miembros' ? 'page' : undefined}>
                    <Users className="h-4 w-4 shrink-0" /><span>Equipo</span>
                  </button>
                )}
                {esSuperAdmin && !superAdminPuro && (
                  <button type="button" onClick={() => navigateTo('super')} className={navButtonClass(rutaActual === 'super')} aria-current={rutaActual === 'super' ? 'page' : undefined}>
                    <Settings className="h-4 w-4 shrink-0" /><span>Super Admin</span>
                  </button>
                )}
              </div>
            )}
            {onLogout && (
              <div className="mt-2 border-t border-gray-100 pb-2 pt-2">
                <button type="button" onClick={() => { setMasAbierto(false); onLogout(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50">
                  <LogOut className="h-4 w-4 shrink-0" /><span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== MÓVIL: bottom navigation bar ===== */}
      <nav className="fixed bottom-0 left-0 right-0 z-[90] flex h-[calc(4rem+env(safe-area-inset-bottom))] items-stretch border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Navegación principal">
        {superAdminPuro ? (
          <button type="button" onClick={() => navigateTo('super')} aria-current={rutaActual === 'super' ? 'page' : undefined} className={`flex flex-1 flex-col items-center justify-center gap-0.5 px-1 transition-colors ${rutaActual === 'super' ? 'text-primary' : 'text-txt-secondary'}`}>
            <Settings className="h-5 w-5" />
            <span className="text-[11px] font-semibold">Admin</span>
          </button>
        ) : (
          bottomBarCandidates.map(item => {
            const Icon = item.icon;
            const isActive = rutaActual === item.route;
            return (
              <button key={item.route} type="button" onClick={() => navigateTo(item.route)} aria-current={isActive ? 'page' : undefined} className={`flex flex-1 flex-col items-center justify-center gap-0.5 px-1 transition-colors ${isActive ? 'text-primary' : 'text-txt-secondary hover:text-txt-primary'}`}>
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })
        )}
        <button type="button" onClick={() => setMasAbierto(v => !v)} aria-expanded={masAbierto} className={`flex flex-1 flex-col items-center justify-center gap-0.5 px-1 transition-colors ${masAbierto || !rutaEnBottomBar ? 'text-primary' : 'text-txt-secondary hover:text-txt-primary'}`}>
          {masAbierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="text-[11px] font-semibold">Más</span>
        </button>
      </nav>
    </>
  );
}
