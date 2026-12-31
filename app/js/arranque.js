// Red de seguridad: si algo impide arrancar (navegador antiguo, archivo dañado), lo dice en vez de quedarse cargando.
(function () {
  function aviso(t) {
    if (document.documentElement.getAttribute('data-listo') || document.getElementById('fallo')) return;
    var m = document.getElementById('app'); m.innerHTML = '';
    var c = document.createElement('div'); c.id = 'fallo'; c.className = 'carga'; c.textContent = t;
    var b = document.createElement('button'); b.className = 'btn verde grande'; b.textContent = 'Probar otra vez'; b.onclick = function () { location.reload(); };
    c.appendChild(b); m.appendChild(c);
  }
  var viejo = !window.CanvasRenderingContext2D || !CanvasRenderingContext2D.prototype.roundRect || !Element.prototype.replaceChildren || !window.TextDecoderStream;
  window.__fallo = function () { aviso('No he podido empezar. Pide ayuda a un mayor y prueba otra vez.'); };
  if (viejo) aviso('Este aparato necesita una versión más nueva de Android System WebView o del navegador. Actualízala y vuelve a entrar.');
  setTimeout(function () { if (!document.querySelector('.pantalla')) window.__fallo(); }, 25000);
})();
