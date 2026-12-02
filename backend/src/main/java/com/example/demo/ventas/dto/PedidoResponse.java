package com.example.demo.ventas.dto;

import com.example.demo.ventas.entity.Pedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/** Misma forma que el "Order" que ya usa el front (id, cliente, metodoPago, items, total, estado, creadoAt). */
public record PedidoResponse(
        Long id,
        String cliente,
        String metodoPago,
        List<ItemPedidoResponse> items,
        BigDecimal total,
        String estado,
        LocalDateTime creadoAt
) {
    public record ItemPedidoResponse(Long id, String nombre, BigDecimal precio, int cantidad) {}

    public static PedidoResponse desde(Pedido p) {
        List<ItemPedidoResponse> items = p.getDetalles().stream()
                .map(d -> new ItemPedidoResponse(
                        d.getProducto().getId(), d.getNombreProducto(), d.getPrecioUnitario(), d.getCantidad()))
                .toList();
        return new PedidoResponse(
                p.getId(), p.getCliente(), p.getMetodoPago(), items,
                p.getTotal(), p.getEstado().etiqueta(), p.getCreadoAt());
    }
}
