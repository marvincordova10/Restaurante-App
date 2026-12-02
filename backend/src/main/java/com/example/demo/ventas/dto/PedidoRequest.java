package com.example.demo.ventas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Lo que manda el cliente al hacer checkout. El precio NO viene: lo lee el backend del producto. */
public record PedidoRequest(
        @NotBlank(message = "El nombre del cliente es obligatorio")
        @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
        String cliente,

        @NotBlank(message = "El método de pago es obligatorio")
        @Size(max = 30, message = "El método de pago no puede superar 30 caracteres")
        String metodoPago,

        @NotEmpty(message = "El pedido debe tener al menos un producto")
        @Valid
        List<ItemRequest> items
) {
    public record ItemRequest(
            @NotNull(message = "El producto es obligatorio")
            Long productoId,

            @NotNull(message = "La cantidad es obligatoria")
            @Min(value = 1, message = "La cantidad mínima es 1")
            @Max(value = 99, message = "La cantidad máxima es 99")
            Integer cantidad
    ) {}
}
