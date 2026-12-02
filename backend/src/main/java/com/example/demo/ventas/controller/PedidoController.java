package com.example.demo.ventas.controller;

import com.example.demo.ventas.dto.EstadoPedidoRequest;
import com.example.demo.ventas.dto.PedidoResponse;
import com.example.demo.ventas.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Pedidos del restaurante del usuario autenticado (bandeja de "Pedidos Entrantes"). */
@RestController
@RequestMapping("/api/restaurantes/mi-restaurante/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @GetMapping
    @PreAuthorize("hasAuthority('VENTAS_LEER')")
    public List<PedidoResponse> listar(Authentication authentication) {
        return pedidoService.listar(authentication.getName());
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAuthority('VENTAS_ESCRIBIR')")
    public PedidoResponse cambiarEstado(Authentication authentication, @PathVariable Long id,
                                        @Valid @RequestBody EstadoPedidoRequest request) {
        return pedidoService.cambiarEstado(authentication.getName(), id, request.estado());
    }
}
