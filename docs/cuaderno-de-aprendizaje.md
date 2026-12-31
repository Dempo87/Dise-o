# Cuaderno de aprendizaje

## 1. Una app, tres envoltorios
La aplicación es una página web (`app/`). Electron la convierte en programa de PC y un WebView en app de Android. Se arregla una vez y mejora en todas partes.

## 2. Modo quiosco
Una ventana a pantalla completa de la que no se puede salir. Ctrl+Alt+Supr no lo puede bloquear ningún programa: Windows lo reserva por seguridad.

## 3. Relleno por inundación (el bote de pintura)
El color se extiende como el agua hasta chocar con una línea. Si la línea tiene un hueco, se escapa.
**Fallo real:** las colinas terminaban unos píxeles antes del borde del papel y el cielo y el suelo se pintaban juntos.

## 4. Capas
Como láminas transparentes apiladas. La plantilla es la de arriba y por eso las líneas nunca se tapan.

## 5. Clave de firma
Es el sello que demuestra que una app de Android es tuya. Si se pierde, no puedes publicar actualizaciones. Si se publica, otros pueden hacerse pasar por ti.

## 6. Experimento de control
La app fallaba en el emulador. Probé una página mínima y también fallaba: el problema era el emulador, no la app.

## 7. Condición de carrera
Dos cosas ocurren a la vez y el resultado depende de cuál llega antes.
**Fallo real:** los botones del estudio aparecían un instante antes de estar preparados. Un niño rápido tocaba y daba error. Solución: no mostrar nada hasta que todo esté listo.

## 8. Prueba del mono
Un programa que toca botones al azar miles de veces. Encuentra lo que nadie pensó en probar. Aquí destapó 4 fallos que 200 pruebas ordenadas no vieron.

## 9. Migración de datos
Cambiar la forma de guardar sin perder lo que ya había. La versión 1.1 añade un índice con miniaturas para que la galería abra rápido con 500 dibujos, y convierte sola los de la 1.0.

## 10. Copia que solo suma
Al recuperar una copia de seguridad se añade lo que falta y nunca se borra lo que hay. Así, equivocarse no cuesta nada.

## 11. Probar como el usuario
La guía para quien no lee la prueba un robot que solo copia la mano. Descubrió que la mano señalaba un sitio vacío en vez del dibujo del niño.

## 12. Comprimir sin perder nada
En vez de guardar dos fotos enteras por cada trazo, se apuntan solo los puntos que cambiaron, y «500 puntos rojos seguidos» ocupa como uno. Así se pasó de 80 pasos de deshacer a más de 1000.

## Repaso (tapa las respuestas)
1. ¿Por qué el bote pintaba todo el dibujo? → La línea no llegaba al borde.
2. ¿Qué archivo no debe subirse nunca? → La clave de firma (`.jks`).
3. Si corrijo algo en `app/`, ¿qué hay que volver a crear? → El instalador y el APK, porque llevan una copia dentro.
4. Una prueba falla unas veces sí y otras no. ¿Qué sospechas? → Una condición de carrera.
5. ¿Por qué un mundo nuevo se añade al final de la lista? → El progreso se guarda por posición; en medio, las estrellas cambiarían de misión.
6. Predice: ¿qué pasa si recuperas dos veces la misma copia? → Nada nuevo: ya está todo.

**Repaso semanal:** elige tres preguntas al azar y responde sin mirar.
