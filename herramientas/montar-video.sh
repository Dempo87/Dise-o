#!/bin/bash
# Une las escenas grabadas y la música en marca/video-promocional.mp4. Uso: bash montar-video.sh <carpeta-de-escenas>
# Antes: para cada escena (inicio dibujar guia colorear aventura teclado zurdos mayores final) → node crear-video.cjs <escena> <carpeta>
set -e; AQUI=$(cd "$(dirname "$0")" && pwd); cd "$1"
f=""; i=0; in=(); off=0; prev=0:v
for e in inicio dibujar guia colorear aventura teclado zurdos mayores final; do
  in+=(-framerate 30 -i "$e/%05d.jpg"); n=$(ls "$e" | wc -l)
  if [ $i -gt 0 ]; then off=$(python3 -c "print(round($off+$pn/30-.3,3))"); f+="[$prev][$i:v]xfade=transition=slideleft:duration=0.3:offset=$off[v$i];"; prev=v$i; fi
  pn=$n; i=$((i+1))
done
python3 "$AQUI/crear-musica.py" musica.wav "$(python3 -c "print(round($off+$pn/30,2))")"
ffmpeg -v error -y "${in[@]}" -i musica.wav -filter_complex "$f[$prev]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]" -map [o] -map $i:a -c:v libx264 -preset medium -crf 20 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "$AQUI/../marca/video-promocional.mp4"
