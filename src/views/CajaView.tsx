import CierreCajaPanel from '../components/CierreCajaPanel';
import type { PerfilUsuario } from '../types';

interface CajaViewProps {
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
}

export default function CajaView({ perfil, puede }: CajaViewProps) {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <CierreCajaPanel perfil={perfil} puede={puede} />
    </div>
  );
}
