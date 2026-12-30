# Camalápiz

El estudio de dibujo para niños de 4 a 10 años: pintar, colorear, aprender a ilustrar y escribir a máquina.
Un proyecto de Dempo Studio87. Funciona sin internet, sin anuncios y sin recoger datos.

![Camalápiz](marca/portada-1920x1080.png)

## Qué incluye

- **Dibujar**: pinceles, bote, formas, texto, pegatinas, capas, efectos, espejo y vídeo de cómo se hizo el dibujo.
- **Colorear**: 558 dibujos para colorear o repasar, con las líneas siempre encima. Se pueden añadir de internet, archivo o portapapeles.
- **Aventura**: curso de 10 mundos y 60 misiones que se adapta al nivel.
- **Teclado**: 20 lecciones de mecanografía y dos juegos.
- **Zurdos**: botones del ratón cambiados, herramientas al otro lado, velocidad y pulso firme.
- **Mayores**: PIN para salir, límite de tiempo diario y descansos.

## Usarlo en desarrollo

```
cd app && python3 -m http.server 8080        # en el navegador
cd escritorio && npm install && npm start    # programa de escritorio
cd escritorio && npm run windows             # instalador de Windows (Go y NSIS)
cd android && gradle assembleRelease         # APK (necesita android/firma.properties)
node pruebas/estudio.cjs                     # pruebas: estudio, curso, juegos, familia, escritorio
```

## Licencias de terceros

- Dibujos y pegatinas: [OpenMoji](https://openmoji.org), CC BY-SA 4.0, adaptados. Los dibujos adaptados (`app/assets/biblioteca.json`, `pegatinas.json`) mantienen esa misma licencia.
- Iconos: [Phosphor](https://phosphoricons.com), MIT.
- Tipografías: Baloo 2, Fredoka, Pacifico, Bangers, Playfair Display y Space Mono, SIL Open Font License.
