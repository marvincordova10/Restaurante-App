package com.example.demo.ventas.dto;

import jakarta.validation.constraints.NotBlank;

/** Nuevo estado del pedido, con el texto que usa el front (ej. "En preparación"). */
public record EstadoPedidoRequest(
        @NotBlank(message = "El estado es obligatorio")
        String estado
) {}
