package com.example.demo.ventas.service;

import com.example.demo.carta.entity.Producto;
import com.example.demo.carta.repository.ProductoRepository;
import com.example.demo.carta.service.RestauranteResolver;
import com.example.demo.comun.excepcion.NoEncontradoException;
import com.example.demo.comun.excepcion.PeticionInvalidaException;
import com.example.demo.restaurante.entity.Restaurante;
import com.example.demo.restaurante.repository.RestauranteRepository;
import com.example.demo.ventas.dto.PedidoRequest;
import com.example.demo.ventas.dto.PedidoResponse;
import com.example.demo.ventas.entity.DetallePedido;
import com.example.demo.ventas.entity.EstadoPedido;
import com.example.demo.ventas.entity.Pedido;
import com.example.demo.ventas.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final RestauranteRepository restauranteRepository;
    private final RestauranteResolver restauranteResolver;

    /** Crea un pedido (lo llama el cliente desde /menu). El precio y el total salen de la base de datos. */
    @Transactional
    public PedidoResponse crear(Long restauranteId, PedidoRequest request) {
        Restaurante restaurante = restauranteRepository.findById(restauranteId)
                .filter(Restaurante::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Restaurante no encontrado"));

        Pedido pedido = new Pedido();
        pedido.setRestaurante(restaurante);
        pedido.setCliente(request.cliente().trim());
        pedido.setMetodoPago(request.metodoPago().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (PedidoRequest.ItemRequest item : request.items()) {
            Producto producto = productoRepository.findByIdAndRestauranteId(item.productoId(), restauranteId)
                    .filter(Producto::isDisponible)
                    .orElseThrow(() -> new PeticionInvalidaException(
                            "El producto " + item.productoId() + " no está disponible en este restaurante"));

            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setProducto(producto);
            detalle.setNombreProducto(producto.getNombre());
            detalle.setPrecioUnitario(producto.getPrecioActual());
            detalle.setCantidad(item.cantidad());
            pedido.getDetalles().add(detalle);

            total = total.add(producto.getPrecioActual().multiply(BigDecimal.valueOf(item.cantidad())));
        }
        pedido.setTotal(total);

        return PedidoResponse.desde(pedidoRepository.save(pedido));
    }

    /** Pedidos del restaurante del usuario autenticado, los más nuevos primero. */
    @Transactional(readOnly = true)
    public List<PedidoResponse> listar(String emailUsuario) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        return pedidoRepository.findByRestauranteIdOrderByCreadoAtDesc(restaurante.getId()).stream()
                .map(PedidoResponse::desde)
                .toList();
    }

    @Transactional
    public PedidoResponse cambiarEstado(String emailUsuario, Long id, String estado) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        Pedido pedido = pedidoRepository.findByIdAndRestauranteId(id, restaurante.getId())
                .orElseThrow(() -> new NoEncontradoException("Pedido no encontrado"));
        pedido.setEstado(EstadoPedido.desdeEtiqueta(estado));
        return PedidoResponse.desde(pedido);   // dirty checking: no hace falta save()
    }
}
