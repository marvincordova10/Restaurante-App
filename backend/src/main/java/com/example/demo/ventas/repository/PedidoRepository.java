package com.example.demo.ventas.repository;

import com.example.demo.ventas.entity.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    /** Pedidos del restaurante, los más nuevos primero. */
    @EntityGraph(attributePaths = {"detalles"})
    List<Pedido> findByRestauranteIdOrderByCreadoAtDesc(Long restauranteId);

    @EntityGraph(attributePaths = {"detalles"})
    Optional<Pedido> findByIdAndRestauranteId(Long id, Long restauranteId);
}
