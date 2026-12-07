# Correcciones técnicas 01 — propuesta incremental

Base: árbol master ecdf5196af4bd1b378c36a8925d9c953d6ab6569 (0.5.2-a.1).

- Hitos de Agua: línea de tiempo semántica separada del manifiesto binario, ligada a IDs de dibujos existentes. La generación de atlas no cambia los eventos si conserva estos IDs; al insertar dibujos, revisar expresamente las correspondencias. No se altera ningún medio ni hash artístico.
- Ciclos: comenzar en la última pose confirmada; recorrido ida/vuelta sin salto de extremo a extremo. Cadencias previas de 8 FPS y 12 FPS. Sombras y pivotes actualizados junto con la pose. No se ejecutan eventos de inauguración en reposo. Pausa y escena conservan control.
- Reconocimientos: medalla de obra siempre como principal; aviso adicional de Guardián únicamente en su desbloqueo. Una construcción no terminada no registra obra completada. Los récords de recolección siguen registrándose. No migra ni elimina logros ya almacenados.
- No se crean dibujos nuevos ni se cambia la cinemática, las reglas, controles, audio o duración nominal de la ceremonia. El ciclo ida/vuelta es una corrección conservadora de continuidad; requiere revisión visual humana para confirmar naturalidad.

Validar: npm run typecheck, npm test, npm run build, npm run test:e2e. La prueba ampliada de ocho victorias debe mostrar el logro general una vez en la cuarta victoria y preservar las medallas individuales. Revisar especialmente la victoria de Agua con pausa y controles táctiles. No declarar pruebas aprobadas hasta ejecutarlas.
