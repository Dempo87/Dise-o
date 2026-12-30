# Camalápiz

## Qué es
App de dibujo, curso y mecanografía para niños de 4 a 10 años (Dempo Studio87). Una sola aplicación web sin compilación en `app/`, que usan tres envoltorios:
- `escritorio/`: Electron en modo quiosco. En Windows, `guardian/` (Go) bloquea teclas del sistema y ajusta botones y velocidad del ratón.
- `android/`: WebView en Java; copia `app/` al compilar.
- `herramientas/`: genera biblioteca, marca, música y vídeo. `pruebas/`: Playwright.

## Decisiones
- JavaScript sin librerías: funciona sin internet y pesa poco.
- La plantilla va siempre encima y protegida (`Motor.ponPlantilla`). Las escenas usan `lleno` para llegar al borde; si no, el bote se escapa del suelo al cielo.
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
- Probar el APK en un Android real. En emulador (sin aceleración) se instala y arranca, pero el Chromium del emulador se cae con cualquier página.
- El instalador de Windows no está firmado: sale el aviso de SmartScreen.
- El nombre no aparece en búsquedas web, pero falta mirar el registro de marcas.
- macOS: sin compilar.
