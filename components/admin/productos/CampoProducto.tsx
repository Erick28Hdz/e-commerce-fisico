interface CampoProductoProps {
  titulo: string;
  children: React.ReactNode;
}

export function CampoProducto({ titulo, children }: CampoProductoProps) {
  return (
    <div className="text-sm">
      <p className="mb-1 font-medium text-gray-700">
        <strong>{titulo}:</strong>
      </p>
      <div>{children}</div>
    </div>
  );
}
