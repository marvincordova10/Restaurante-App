import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, LogOut, Plus, ShoppingCart, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Badge,
  BrandLogo,
  Button,
  Card,
  DishCard,
  Dropdown,
  HttpErrorView,
  Input,
  Modal,
  Select,
  ThemeToggle,
  type DropdownOption,
} from '@/components';
import { useUsuarioActual } from '@/features/auth';
import { useCartaPublica } from '@/features/cliente/hooks/useCartaCliente';
import type { ProductoCarta } from '@/features/cliente/types/carta.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { formatearMoneda } from '@/lib/format';
import type { Order, OrderItem } from '@/lib/orderService';
import { ApiError } from '@/lib/schemas';
import { limpiarToken, useTokenSesion } from '@/lib/session';
import { useCreateOrderMutation } from '@/lib/useOrders';

export function ClientePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [categoriaFiltro, setCategoriaFiltro] = useState('todos');

  const token = useTokenSesion();
  const { data: usuario, isLoading: cargandoUsuario } = useUsuarioActual();
  const { data: carta, isLoading, isError, error, refetch } = useCartaPublica();
  const [ultimoPedido, setUltimoPedido] = useState<Order | null>(null);
  const createOrderMutation = useCreateOrderMutation();

  const [carrito, setCarrito] = useState<OrderItem[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [nombreCliente, setNombreCliente] = useState('');
  const [metodoPago, setMetodoPago] = useState('Yape');

  const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const montoCarrito = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  

  if (isError && error instanceof ApiError) {
    if (error.status === 401) {
      return (
        <HttpErrorView
          statusCode={403}
          title="Sesión requerida"
          message="Inicia sesión para poder ver la carta y categorías del restaurante."
        />
      );
    }
    if (error.status === 400 || error.status === 403 || error.status === 404 || error.status >= 500) {
      const statusCode =
        error.status === 400 || error.status === 403 || error.status === 404 ? error.status : 500;
      return (
        <HttpErrorView
          statusCode={statusCode}
          title={statusCode === 404 ? 'Restaurante no encontrado' : undefined}
          message={
            statusCode === 404
              ? 'La carta solicitada no existe o el restaurante no está disponible.'
              : error.message
          }
          onRetry={() => refetch()}
        />
      );
    }
  }

  const setFiltroCategoria = (valor: string) => {
    setCategoriaFiltro(valor);
  };

  const agregarAlCarrito = (producto: ProductoCarta) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item,
        );
      }
      return [
        ...prev,
        { id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 },
      ];
    });
    toast.success(`${producto.nombre} agregado al carrito.`);
  };

  const confirmarPedido = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (carrito.length === 0) return;

    try {
      const nuevo = await createOrderMutation.mutateAsync({
        cliente: nombreCliente,
        metodoPago,
        items: carrito,
      });
      setCarrito([]);
      setNombreCliente('');
      setModalAbierto(false);
      setUltimoPedido(nuevo); toast.success(`¡Pedido #${nuevo.id} confirmado! Pago con ${nuevo.metodoPago} registrado.`);
    } catch {
      toast.error('No se pudo registrar tu pedido. Inténtalo de nuevo.');
    }
  };

  const cerrarSesion = () => {
    limpiarToken();
    queryClient.clear();
    toast.success('Sesión cerrada correctamente.');
    navigate('/');
  };

  const puedeVerAdmin =
    Boolean(usuario) &&
    (usuario!.roles.includes('RESTAURANTE') || usuario!.roles.includes('ADMIN'));

  const opcionesUsuario: DropdownOption[] = [
    ...(puedeVerAdmin
      ? [
          {
            id: 'panel-admin',
            label: 'Ir al Panel Administrativo',
            icon: <LayoutDashboard className="w-4 h-4" />,
            onClick: () => navigate('/admin/mi-restaurante'),
          },
        ]
      : []),
    {
      id: 'cerrar-sesion',
      label: 'Cerrar sesión',
      icon: <LogOut className="w-4 h-4" />,
      variant: 'destructive',
      onClick: cerrarSesion,
    },
  ];

  const productosVisibles = (carta?.categorias ?? [])
    .filter((cat) => categoriaFiltro === 'todos' || String(cat.id) === categoriaFiltro)
    .flatMap((cat) => cat.productos);

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <header className="bg-card px-6 py-3.5 border-b border-border flex justify-between items-center sticky top-0 z-40 gap-3">
        <BrandLogo to="/menu" compact />

        <div className="flex gap-2.5 items-center">
          <ThemeToggle />
          <Button variant="gradient" size="pill" onClick={() => setModalAbierto(true)}>
            <ShoppingCart className="w-4 h-4" />
            Carrito (<span>{cantidadTotal}</span>)
          </Button>
          {usuario ? (
            <Dropdown
              label={usuario.nombre}
              subtitle={usuario.email}
              avatar={<User className="w-4 h-4" />}
              options={opcionesUsuario}
            />
          ) : token && cargandoUsuario ? (
            <div
              className="h-10 w-32 rounded-full bg-muted animate-pulse"
              aria-label="Cargando sesión"
            />
          ) : (
            <Link
              to="/"
              className="bg-surface-alt text-foreground border border-border hover:bg-muted px-3.5 py-2 rounded-lg text-sm font-semibold no-underline"
            >
              Acceso / Admin
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <section className="[background:var(--gradient-brand)] text-primary-foreground rounded-2xl px-6 py-5 mb-5 flex justify-between items-center flex-wrap gap-4 shadow-sm">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold truncate">{carta?.restaurante ?? 'SaborSync Lima'}</h1>
            <p className="text-sm opacity-95">Cocina fresca y gestión rápida de pedidos.</p>
          </div>
          <div className="text-right text-sm">
            <div>Carta digital en línea</div>
          </div>
        </section>

        {ultimoPedido && (
          <Card className="border-l-4 border-l-success mb-5 py-4 px-5">
            <div className="flex justify-between items-center flex-wrap gap-2" aria-live="polite">
              <div className="min-w-0">
                <strong className="text-foreground">
                  Seguimiento Pedido #{ultimoPedido.id} — S/. {formatearMoneda(ultimoPedido.total)}
                </strong>
                <p className="text-sm text-muted-foreground">
                  Pago: {ultimoPedido.metodoPago} |{' '}
                  {ultimoPedido.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')}
                </p>
              </div>
              <Badge variant={ultimoPedido.estado === 'Cancelado' ? 'destructive' : 'success'}>
                {ultimoPedido.estado}
              </Badge>
            </div>
          </Card>
        )}

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4" role="tablist" aria-label="Filtrar por categoría">
          <button
            type="button"
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border whitespace-nowrap cursor-pointer transition ${
              categoriaFiltro === 'todos'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-foreground border-border hover:bg-muted'
            }`}
            onClick={() => setFiltroCategoria('todos')}
          >
            Todos
          </button>
          {(carta?.categorias ?? []).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border whitespace-nowrap cursor-pointer transition ${
                categoriaFiltro === String(cat.id)
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border hover:bg-muted'
              }`}
              onClick={() => setFiltroCategoria(String(cat.id))}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div
            className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr))]"
            aria-label="Cargando carta"
          >
            <div className="h-72 rounded-xl bg-muted animate-pulse" />
            <div className="h-72 rounded-xl bg-muted animate-pulse" />
            <div className="h-72 rounded-xl bg-muted animate-pulse" />
          </div>
        ) : isError ? (
          <p className="text-muted-foreground">
            No se pudo cargar la carta del restaurante. Verifica que el backend esté activo.
          </p>
        ) : productosVisibles.length === 0 ? (
          <p className="text-muted-foreground">
            No hay platos disponibles en esta categoría por el momento.
          </p>
        ) : (
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr))]">
            {productosVisibles.map((prod, idx) => (
              <DishCard
                key={prod.id}
                title={prod.nombre}
                description={prod.descripcion}
                price={prod.precio}
                imageUrl={IMAGENES_REFERENCIA[idx % IMAGENES_REFERENCIA.length]}
                statusBadge={
                  <Button
                    variant="gradient"
                    size="sm"
                    className="rounded-full"
                    onClick={() => agregarAlCarrito(prod)}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </main>

      <Modal
        open={modalAbierto}
        title="Tu Pedido y Pago Digital"
        onClose={() => setModalAbierto(false)}
      >
        <form onSubmit={confirmarPedido}>
          <div className="max-h-48 overflow-y-auto border-b border-border pb-2">
            {carrito.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">Tu carrito está vacío.</p>
            ) : (
              carrito.map((item) => (
                <div key={item.id} className="flex justify-between py-1.5 text-sm gap-3">
                  <span>
                    {item.cantidad}x {item.nombre}
                  </span>
                  <strong>S/. {formatearMoneda(item.precio * item.cantidad)}</strong>
                </div>
              ))
            )}
          </div>

          <p className="font-bold text-base my-3">
            Total: S/. <span>{formatearMoneda(montoCarrito)}</span>
          </p>

          <Input
            id="nombreCliente"
            type="text"
            label="Tu nombre"
            value={nombreCliente}
            onChange={(e) => setNombreCliente(e.target.value)}
            placeholder="Ej. Wilder Orellana"
          />

          <Select
            id="metodoPago"
            label="Método de pago digital"
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
          >
            <option value="Yape">Yape</option>
            <option value="Plin">Plin</option>
            <option value="Tarjeta de crédito/débito">Tarjeta de crédito/débito</option>
          </Select>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="secondary" onClick={() => setModalAbierto(false)}>
              Seguir viendo
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="pill"
              disabled={carrito.length === 0 || createOrderMutation.isPending}
            >
              {createOrderMutation.isPending ? 'Enviando...' : 'Confirmar y Pagar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
