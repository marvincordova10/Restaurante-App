package com.example.demo.ventas.controller;

import com.example.demo.ventas.dto.PedidoRequest;
import com.example.demo.ventas.dto.PedidoResponse;
import com.example.demo.ventas.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Crear pedido: PÚBLICO (el cliente pide desde /menu sin iniciar sesión). */
@RestController
@RequestMapping("/api/restaurantes/{restauranteId}/pedidos")
@RequiredArgsConstructor
public class PedidoPublicoController {

    private final PedidoService pedidoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse crear(@PathVariable Long restauranteId, @Valid @RequestBody PedidoRequest request) {
        return pedidoService.crear(restauranteId, request);
    }
}
