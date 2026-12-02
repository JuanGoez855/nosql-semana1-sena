# Nota de arquitectura E08 — Replicación, sharding y una reserva durante una partición

**Contexto.** El servicio de reservas de asesorías corre sobre un replica set. Debe garantizar que un cupo nunca quede asignado a dos iniciativas. Para eso usa tres mecanismos:
- una actualización condicional del cupo (`estado: "disponible"` en el filtro);
- una transacción que agrupa el cupo, la asesoría y el registro de operación;
- una clave idempotente (`id_operacion`) para los reintentos.

## Replicación

- **Qué hace:** mantiene copias del mismo conjunto de datos en varios miembros. Solo el primary acepta escrituras. Si el primary cae y queda una mayoría de miembros, se elige uno nuevo.
- **Cómo la usa el servicio:**
  - Lee desde el primary con read concern `majority` y confirma con write concern `majority`. Una reserva confirmada ya está en la mayoría de los miembros y no se pierde si se elige otro primary.
  - Un secundario puede ir atrasado. Leer de él podría mostrar como "disponible" un cupo que ya está reservado, así que las decisiones de reserva no se toman leyendo de secundarios.
- **Limitación del laboratorio:** el replica set local tiene **un solo nodo**. Permite transacciones, pero si ese nodo cae no hay quien lo reemplace.
- **La réplica no es un respaldo:** un borrado o un error también se replica. Para volver a un estado anterior se necesitan respaldos y pruebas de recuperación (S09).

## Sharding

- **Qué hace:** reparte subconjuntos de datos y carga entre shards, según una clave de distribución. Cada shard es a su vez un replica set, así que distribución y replicación coexisten.
- **No arregla una consulta mal indexada.** Si la clave no aparece en el filtro, la consulta tiene que ir a todos los shards.
- **Clave candidata para este caso:** `cupo_id`. Así todas las operaciones de un mismo cupo caen en el mismo shard y la transacción de reserva sigue siendo local.
- **Costo:** la agenda por fecha (consulta A de E07) tendría que consultar todos los shards.
- No se despliega sharding en esta semana. Con este volumen, el costo no se justifica.

## Decisión ante una partición

**Caso:** la sede B queda incomunicada del lado donde está el primary (la mayoría) y una iniciativa pide el último cupo.

En CAP, durante una partición no se pueden garantizar a la vez la consistencia linealizable y la disponibilidad de todas las operaciones en los nodos que siguen funcionando. No se trata de "escoger dos de tres" en general. Se trata de decidir qué hace **esta** operación mientras dura la partición.

**Decisión del diseño:**
- La sede B **no confirma** la reserva. Responde "pendiente" y guarda la intención con su `id_operacion`, en una cola local o en la propia interfaz.
- Cuando vuelve la comunicación, reenvía **la misma clave**:
  - si el cupo seguía libre, se reserva;
  - si otra sede lo tomó, se informa el rechazo;
  - si la solicitud ya se había aplicado, el registro de `operaciones` devuelve el resultado original sin duplicar nada.
- Se pierde disponibilidad para confirmar durante la partición. A cambio, no se promete dos veces el mismo cupo. La cola local guarda una intención, no una reserva confirmada.

**Por qué no "confirmar en ambos lados y resolver después":** dos iniciativas recibirían una confirmación para el mismo horario y una de ellas tendría que ser anulada. Eso rompe la regla del negocio y la confianza del usuario.

**Alcance:** es una decisión de este diseño, no una promesa general de MongoDB. Y no es una garantía distribuida para efectos externos (correo, pagos): esos necesitarían su propio mecanismo, por ejemplo un patrón de salida persistente.
