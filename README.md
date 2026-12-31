# Camalápiz

El estudio de dibujo para niños de 4 a 10 años: pintar, colorear, aprender a ilustrar y escribir a máquina.
Un proyecto de Dempo Studio87. Funciona sin internet, sin anuncios y sin recoger datos.

![Camalápiz](marca/portada-1920x1080.png)

## Qué incluye

- **Guía de Lápi**: una mano enseña cada gesto y una voz lo dice. Pensada para quien aún no lee. También en papel: [guía ilustrada](docs/guia-ilustrada.pdf).
- **Dibujar**: 30 pinceles, bote, goma mágica, formas, texto, pegatinas, capas, efectos, espejo y vídeo de cómo se hizo el dibujo.
- **Colorear**: 830 dibujos para colorear, repasar, pintar por números, unir puntos y resolver laberintos, con las líneas siempre encima. Se pueden añadir de internet, archivo o portapapeles.
- **Aventura**: curso de 13 mundos y 78 misiones que se adapta al nivel, con el botón «Enséñame» en cada juego.
- **Teclado**: 30 lecciones de mecanografía y cinco juegos: topos, ¿qué es?, lluvia, globos y carrera.
- **Zurdos**: botones del ratón cambiados, herramientas al otro lado, velocidad y pulso firme.
- **Mayores**: PIN para salir, límite de tiempo diario, descansos, copia de seguridad y papelera de 30 días.

## Usarlo en desarrollo

```
cd app && python3 -m http.server 8080        # en el navegador
cd escritorio && npm install && npm start    # programa de escritorio
cd escritorio && npm run windows             # instalador de Windows (Go y NSIS)
cd android && gradle assembleRelease         # APK (necesita android/firma.properties)
node pruebas/estudio.cjs                     # y curso, juegos, familia, teclado, robustez, datos, saltos, escritorio
node pruebas/guia.cjs 4                      # un robot que solo copia la mano de Lápi (edad, ancho, alto, táctil, zurdo)
node pruebas/monos.cjs 1 6 1366 768 Derecha  # toques al azar en busca de fallos
node herramientas/crear-guia.cjs             # rehace la guía ilustrada con fotos de la aplicación
```

## Licencias de terceros

- Dibujos y pegatinas: [OpenMoji](https://openmoji.org), CC BY-SA 4.0, adaptados. Los dibujos adaptados (`app/assets/biblioteca.json`, `pegatinas.json`) mantienen esa misma licencia.
- Iconos: [Phosphor](https://phosphoricons.com), MIT.
- Tipografías: Baloo 2, Fredoka, Pacifico, Bangers, Playfair Display y Space Mono, SIL Open Font License.
