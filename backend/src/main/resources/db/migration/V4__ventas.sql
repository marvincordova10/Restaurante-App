-- =====================================================================
-- V4__ventas.sql  |  MySQL 8
-- Modulo de ventas: pedido y detalle_pedido.
--   * El detalle guarda nombre y precio del producto al momento de la compra,
--     asi un cambio de precio posterior no altera los pedidos viejos.
--   * FK detalle_pedido -> producto: un producto con pedidos no se puede borrar.
-- =====================================================================

CREATE TABLE pedido (
    pedido_id      BIGINT        NOT NULL AUTO_INCREMENT,
    restaurante_id BIGINT        NOT NULL,
    cliente        VARCHAR(120)  NOT NULL,
    metodo_pago    VARCHAR(30)   NOT NULL,
    total          DECIMAL(10,2) NOT NULL,
    estado         VARCHAR(20)   NOT NULL DEFAULT 'PENDIENTE',
    creado_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (pedido_id),
    CONSTRAINT fk_pedido_restaurante FOREIGN KEY (restaurante_id) REFERENCES restaurante (restaurante_id),
    CONSTRAINT ck_pedido_total CHECK (total >= 0),
    CONSTRAINT ck_pedido_estado CHECK (estado IN ('PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO', 'CANCELADO')),
    INDEX idx_pedido_restaurante_fecha (restaurante_id, creado_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE detalle_pedido (
    detalle_id      BIGINT        NOT NULL AUTO_INCREMENT,
    pedido_id       BIGINT        NOT NULL,
    producto_id     BIGINT        NOT NULL,
    nombre_producto VARCHAR(150)  NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    cantidad        INT           NOT NULL,
    PRIMARY KEY (detalle_id),
    CONSTRAINT fk_detalle_pedido   FOREIGN KEY (pedido_id)   REFERENCES pedido (pedido_id),
    CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES producto (producto_id),
    CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0),
    CONSTRAINT ck_detalle_precio   CHECK (precio_unitario >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Permisos del modulo (el rol RESTAURANTE gestiona los pedidos de su restaurante)
INSERT INTO permiso (codigo, descripcion) VALUES
  ('VENTAS_LEER',     'Ver pedidos propios'),
  ('VENTAS_ESCRIBIR', 'Cambiar el estado de pedidos propios');

INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.rol_id, p.permiso_id
FROM rol r JOIN permiso p ON p.codigo IN ('VENTAS_LEER', 'VENTAS_ESCRIBIR')
WHERE r.nombre = 'RESTAURANTE';