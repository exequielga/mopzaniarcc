# Corrección de pruebas históricas del pasaporte 02

La instalación autorizada del pasaporte añade a `src/scenes/Menu.ts` un único callback de lanzamiento a MissionLoader (misión y dificultad) a través de la ruta de salida existente. Las pruebas históricas de Bridge 4.2-B y Menu A.1 detectan correctamente este cambio.

- SHA-256 histórico (CRLF): `16db724d938a0ce64b6e1aaa820e681c92b1ca40bfc66e28774771b83a6f3dcf`.
- SHA-256 original de GitHub (LF): `e66aa38431f93bf6806b4d2e936b0eb45bc2192848cf1830bc4f5a43144a2a3f`.
- SHA-256 aprobado del pasaporte 02 (LF): `cf3bf85657396bed80c1174e85bc9e588195fb7d16cc42a92169f6b7ba11e6df`.
- Base GitHub: `ecdf5196af4bd1b378c36a8925d9c953d6ab6569`.

Se conserva cada inventario histórico intacto. La excepción está limitada a la ruta `src/scenes/Menu.ts`, al hash histórico exacto y a la variante del pasaporte de huella exacta. Cualquier otra modificación falla. Todos los demás recursos y reglas se comprueban como antes. El helper original de cálculo de huellas se conserva. Las dos pruebas históricas siguen recorriendo todos sus archivos protegidos. Se agregan dos pruebas de aceptación y rechazo. No se cambia el código del videojuego.

Ejecutar `npm test` y revisar los resultados reales. No se han ejecutado aquí todas las pruebas del juego.
