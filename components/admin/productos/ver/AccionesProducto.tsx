import { Button } from '@/components/ui/Button';

interface Props {
  onEditar: () => void;
  onAgregarVariante: () => void;
}

export default function AccionesProducto({ onEditar, onAgregarVariante }: Props) {
  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="outline" onClick={onEditar}>
        Editar
      </Button>
      <Button size="sm" variant="default" onClick={onAgregarVariante}>
        Agregar Variante
      </Button>
    </div>
  );
}
