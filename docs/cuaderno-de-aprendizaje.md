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

## Repaso (tapa las respuestas)
1. ¿Por qué el bote pintaba todo el dibujo? → La línea no llegaba al borde.
2. ¿Qué archivo no debe subirse nunca? → La clave de firma (`.jks`).
3. Si corrijo algo en `app/`, ¿qué hay que volver a crear? → El instalador y el APK, porque llevan una copia dentro.
