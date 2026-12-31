# Camalápiz

## Qué es
App de dibujo, curso y mecanografía para niños de 4 a 10 años (Dempo Studio87). Una sola aplicación web sin compilación en `app/`, que usan tres envoltorios:
- `escritorio/`: Electron en modo quiosco. En Windows, `guardian/` (Go) bloquea teclas del sistema y ajusta botones y velocidad del ratón.
- `android/`: WebView en Java; copia `app/` al compilar.
- `herramientas/`: genera biblioteca, marca, música y vídeo. `pruebas/`: Playwright.

## Decisiones
- JavaScript sin librerías: funciona sin internet y pesa poco.
- La plantilla va siempre encima y protegida (`Motor.ponPlantilla`). Las escenas usan `lleno` para llegar al borde; si no, el bote se escapa del suelo al cielo.
- **Regla de los 3 toques**: ningún objetivo a más de 3 toques desde Inicio o desde el papel (el PIN no cuenta). Se comprueba con `pruebas/saltos.cjs`; toda función nueva se añade ahí.
- La guía (`app/js/guia.js`) es para quien no lee: una orden de 12 palabras como mucho, hablada, y la mano en el sitio real. Si cambia un botón que usa, pasar `pruebas/guia.cjs` y rehacer `docs/guia-ilustrada.pdf`.
- Mundos y lecciones nuevos, siempre al final de su lista: el progreso se guarda por posición. El orden en pantalla va aparte (`ORDEN`).
- Al abrir el estudio no puede haber esperas (`await`) entre mostrar los botones y terminar de prepararlo.
- IndexedDB va por la versión 2 (`indice` con las miniaturas). Si cambia, migrar y probar con `pruebas/datos.cjs`.
- Deshacer no tiene número máximo de pasos, solo tope de memoria (`TOPE` y `Zona.comprime` en `motor.js`). No volver a poner un número fijo.
- Nada de datos fuera del dispositivo. El PIN se guarda cifrado (hash).
- Zurdos: el botón derecho pasa a ser el principal; no quitar nunca esa opción.
- Repositorio público: jamás subir `*.jks` ni `android/firma.properties`. Sin esa clave no se puede actualizar la app de Android.
- Instaladores en `dist/` (ignorado): pasan de 90 MB.

## Trabajar aquí
- El usuario es principiante y usa el móvil: respuestas cortas, pasos de uno en uno.
- Rama aparte; antes de fusionar, dos líneas de qué cambia. No decir "terminado" sin probar.
- Anotar conceptos nuevos en `docs/cuaderno-de-aprendizaje.md`.

## Controlar el uso de GitHub
- Probar en local; agrupar varios trabajos antes de subir a `main`.
- Sin automatizaciones por cambios solo de documentos. Revisar el gasto antes de crear cualquiera; avisar si algo se acerca al límite.
- Tope de unos 5 €/mes; consultar antes de gastar más.

## Pendiente
- Probar en un Windows real: tecla Windows, Alt+Tab, botones para zurdos y velocidad del ratón.
- Probar con niños reales de 4, 6 y 9 años, y con una persona zurda.
- Probar el APK en un Android real. En emulador (sin aceleración) se instala y arranca, pero el Chromium del emulador se cae con cualquier página.
- El instalador de Windows no está firmado: sale el aviso de SmartScreen.
- El nombre no aparece en búsquedas web, pero falta mirar el registro de marcas.
- macOS: sin compilar.
