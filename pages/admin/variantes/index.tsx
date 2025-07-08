import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import VolverAtras from '@/components/ui/VolverAtras';
import { getNombreColor } from '@/utils/colorNames';

interface VarianteTipo {
    id: string;
    tipo: string;
    valores: string[];
    categorias: {
        slug: string;
        nombre: string;
    }[];
}

interface Categoria {
    slug: string;
    nombre: string;
}

export default function VariantesGlobalesPage() {
    const [variantes, setVariantes] = useState<VarianteTipo[]>([]);
    const [nuevoTipo, setNuevoTipo] = useState('');
    const [valores, setValores] = useState<string[]>([]);
    const [valorTemporal, setValorTemporal] = useState('');
    const [modoEditar, setModoEditar] = useState(false);
    const [varianteId, setVarianteId] = useState<string | null>(null);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string[]>([]);
    const [inventario, setInventario] = useState<any[]>([]);

    const esTipoColor = nuevoTipo.toLowerCase() === 'color';

    const editar = (v: VarianteTipo) => {
        setNuevoTipo(v.tipo);
        setValores(v.valores);
        setVarianteId(v.id);
        setModoEditar(true);
        setCategoriaSeleccionada(v.categorias.map((cat) => cat.slug));
    };

    const cancelarEdicion = () => {
        setNuevoTipo('');
        setValores([]);
        setModoEditar(false);
        setVarianteId(null);
    };

    const guardarVariante = async () => {
        if (!nuevoTipo || valores.length === 0) return alert('Completa los campos');
        const payload = {
            tipo: nuevoTipo,
            valores,
            categoriaSlugs: categoriaSeleccionada, // ✅ correcto para múltiples
        };

        const res = await fetch(
            modoEditar ? `/api/admin/variantes/${varianteId}` : '/api/admin/variantes',
            {
                method: modoEditar ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }
        );

        if (res.ok) {
            cancelarEdicion();
            cargar();
        } else {
            alert('Error al guardar');
        }
    };

    const cargar = () => {
        fetch('/api/admin/variantes')
            .then((res) => res.json())
            .then(setVariantes)
            .catch(console.error);
    };

    useEffect(() => {
        cargar();

        fetch('/api/admin/categorias')
            .then((res) => res.json())
            .then(setCategorias)
            .catch(console.error);

        // Cargar inventario con combinaciones
        fetch('/api/admin/inventario')
            .then((res) => res.json())
            .then(setInventario)
            .catch(console.error);
    }, []);

    useEffect(() => {
        cargar();
        fetch('/api/admin/categorias')
            .then((res) => res.json())
            .then(setCategorias)
            .catch(console.error);
    }, []);

    const agregarValor = () => {
        if (!valorTemporal.trim()) return;
        const valorFinal = esTipoColor
            ? `${getNombreColor(valorTemporal)} (${valorTemporal})`
            : valorTemporal.trim();

        setValores((prev) => [...prev, valorFinal]);
        setValorTemporal('');
    };

    const crearVariante = async () => {
        if (!nuevoTipo || valores.length === 0) return alert('Completa los campos');

        const res = await fetch('/api/admin/variantes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tipo: nuevoTipo, valores }),
        });

        if (res.ok) {
            setNuevoTipo('');
            setValores([]);
            cargar();
        } else {
            alert('Error al crear variante');
        }
    };

    const eliminar = async (id: string) => {
        if (!confirm('¿Eliminar esta variante global?')) return;

        const res = await fetch(`/api/admin/variantes/${id}`, { method: 'DELETE' });
        if (res.ok) cargar();
        else alert('Error al eliminar');
    };

    return (
        <AdminLayout>
            <div className="max-w-2xl mx-auto mt-8 space-y-6">
                <div className="flex">
                    <VolverAtras />
                    <h2 className="text-2xl font-bold">Variantes Globales</h2>
                </div>

                <div className="border p-4 rounded space-y-2">
                    <input
                        placeholder="Tipo de variante (ej: color)"
                        value={nuevoTipo}
                        onChange={(e) => setNuevoTipo(e.target.value)}
                        className="w-full border rounded p-2"
                    />

                    <select
                        multiple
                        value={categoriaSeleccionada} // Esto lo cambiaremos a un array
                        onChange={(e) => {
                            const seleccionadas = Array.from(e.target.selectedOptions, (option) => option.value);
                            setCategoriaSeleccionada((prev) => {
                                // Evita duplicados al combinar las anteriores con las nuevas
                                const nuevas = seleccionadas.filter((slug) => !prev.includes(slug));
                                return [...prev, ...nuevas];
                            });
                        }}
                        className="w-full border rounded p-2 h-32"
                    >
                        {categorias.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                                {cat.nombre}
                            </option>
                        ))}
                    </select>
                    {categoriaSeleccionada.length > 0 && (
                        <div className="text-sm text-gray-500">
                            Categorías seleccionadas: {categoriaSeleccionada.map((slug) => {
                                const categoria = categorias.find((cat) => cat.slug === slug);
                                return categoria?.nombre ?? slug;
                            }).join(', ')}
                        </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                        {categoriaSeleccionada.map((slug, i) => {
                            const categoria = categorias.find((cat) => cat.slug === slug);
                            return (
                                <span
                                    key={i}
                                    className="flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded"
                                >
                                    {categoria?.nombre ?? slug}
                                    <button
                                        onClick={() =>
                                            setCategoriaSeleccionada((prev) => prev.filter((s) => s !== slug))
                                        }
                                        className="ml-2 text-red-500 hover:text-red-700 font-bold"
                                        title="Eliminar categoría"
                                    >
                                        ×
                                    </button>
                                </span>
                            );
                        })}
                    </div>

                    <div className="flex gap-2 items-center">
                        {esTipoColor ? (
                            <>
                                <input
                                    type="color"
                                    value={valorTemporal || '#000000'}
                                    onChange={(e) => setValorTemporal(e.target.value)}
                                    className="w-16 h-10 border rounded"
                                />
                                <span className="text-sm">{getNombreColor(valorTemporal)}</span>
                            </>
                        ) : (
                            <input
                                placeholder="Agregar valor"
                                value={valorTemporal}
                                onChange={(e) => setValorTemporal(e.target.value)}
                                className="flex-1 border rounded p-2"
                            />
                        )}

                        <Button size="sm" onClick={agregarValor}>Agregar</Button>
                        <Button onClick={guardarVariante}>
                            {modoEditar ? 'Guardar Cambios' : 'Crear Variante Global'}
                        </Button>
                        {modoEditar && (
                            <Button variant="outline" onClick={cancelarEdicion}>
                                Cancelar
                            </Button>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {valores.map((v, i) => (
                            <span
                                key={i}
                                className="flex items-center px-3 py-1 bg-gray-200 rounded"
                            >
                                {v}
                                <button
                                    onClick={() =>
                                        setValores((prev) => prev.filter((_, index) => index !== i))
                                    }
                                    className="ml-2 text-red-500 hover:text-red-700 font-bold"
                                    title="Eliminar valor"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                    <Button onClick={crearVariante}>Crear Variante Global</Button>
                </div>

                <div>
                    <h3 className="font-semibold mb-2">Existentes</h3>
                    <ul className="space-y-2">
                        {variantes.map((v) => (
                            <li key={v.id} className="border p-3 rounded flex justify-between items-center">
                                <div>
                                    <p className="font-medium">{v.tipo}</p>
                                    <p className="text-sm text-gray-600">{v.valores.join(', ')}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Categoría{v.categorias.length !== 1 ? 's' : ''}:{" "}
                                        {v.categorias.length > 0
                                            ? v.categorias.map((cat) => cat.nombre).join(', ')
                                            : '--'}
                                    </p>
                                </div>
                                <div className="gap-2 flex">
                                    <Button variant="outline" onClick={() => editar(v)}>Editar</Button>
                                    <Button variant="destructive" onClick={() => eliminar(v.id)}>Eliminar</Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="mt-10">
                    <h3 className="font-semibold mb-2">Inventario actual</h3>
                    <ul className="space-y-2">
                        {inventario.length > 0 ? (
                            inventario.map((item, i) => (
                                <li key={i} className="border p-3 rounded">
                                    <p className="font-medium">Producto: {item.producto?.nombre || '—'}</p>
                                    <p className="text-sm">Stock: {item.cantidad}</p>

                                    {/* Si tiene combinaciones */}
                                    {item.combinaciones?.length > 0 ? (
                                        <div className="text-sm text-gray-600 mt-1">
                                            {item.combinaciones.map((combo: any, idx: number) => (
                                                <div key={idx}>
                                                    <strong className="capitalize">{combo.tipo}:</strong> {combo.valor}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">
                                            Variante simple: {item.variante1} - {item.variante2 || '—'}
                                        </p>
                                    )}
                                </li>
                            ))
                        ) : (
                            <p className="text-gray-500 text-sm">No hay inventario registrado.</p>
                        )}
                    </ul>
                </div>
            </div>
        </AdminLayout>
    );
}
