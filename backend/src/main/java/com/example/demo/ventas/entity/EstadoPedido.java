package com.example.demo.ventas.entity;

import com.example.demo.comun.excepcion.PeticionInvalidaException;

import java.util.Arrays;

/** Estados de un pedido. El front los muestra con la etiqueta (ej. "En preparación"). */
public enum EstadoPedido {
    PENDIENTE("Pendiente"),
    EN_PREPARACION("En preparación"),
    LISTO("Listo"),
    ENTREGADO("Entregado"),
    CANCELADO("Cancelado");

    private final String etiqueta;

    EstadoPedido(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    public String etiqueta() {
        return etiqueta;
    }

    public static EstadoPedido desdeEtiqueta(String texto) {
        String buscado = texto == null ? "" : texto.trim();
        return Arrays.stream(values())
                .filter(e -> e.etiqueta.equalsIgnoreCase(buscado))
                .findFirst()
                .orElseThrow(() -> new PeticionInvalidaException("Estado inválido: " + texto));
    }
}
