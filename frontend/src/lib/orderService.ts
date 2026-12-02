import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { DEFAULT_RESTAURANTE_ID } from '@/lib/env';

export const ORDER_STATUSES = [
  'Pendiente',
  'En preparación',
  'Listo',
  'Entregado',
  'Cancelado',
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const orderItemSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  precio: z.number(),
  cantidad: z.number().int().positive(),
});

export const orderSchema = z.object({
  id: z.number(),
  cliente: z.string(),
  metodoPago: z.string(),
  items: z.array(orderItemSchema),
  total: z.number(),
  estado: orderStatusSchema,
  creadoAt: z.string(),
});

const ordersListSchema = z.array(orderSchema);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Order = z.infer<typeof orderSchema>;

export interface CreateOrderInput {
  cliente: string;
  metodoPago: string;
  items: OrderItem[];
}

// Cada cuántos milisegundos se vuelve a pedir la lista de pedidos al servidor (panel del dueño)
const POLL_MS = 10000;

export const orderService = {
  /** Pedidos del restaurante del usuario con sesión (dueño). */
  async getOrders(): Promise<Order[]> {
    return apiRequest('/restaurantes/mi-restaurante/pedidos', { schema: ordersListSchema });
  },

  /** Crea un pedido. Es público: el cliente no necesita iniciar sesión. */
  async createOrder(input: CreateOrderInput): Promise<Order> {
    return apiRequest(`/restaurantes/${DEFAULT_RESTAURANTE_ID}/pedidos`, {
      method: 'POST',
      auth: false,
      schema: orderSchema,
      body: {
        cliente: input.cliente.trim() || 'Cliente',
        metodoPago: input.metodoPago,
        items: input.items.map((item) => ({ productoId: item.id, cantidad: item.cantidad })),
      },
    });
  },

  async updateOrderStatus(id: number, estado: OrderStatus): Promise<Order> {
    return apiRequest(`/restaurantes/mi-restaurante/pedidos/${id}/estado`, {
      method: 'PATCH',
      schema: orderSchema,
      body: { estado },
    });
  },

  /** Avisa cada cierto tiempo para que el panel recargue los pedidos nuevos. */
  subscribe(callback: () => void): () => void {
    const timer = window.setInterval(callback, POLL_MS);
    return () => window.clearInterval(timer);
  },
};