/* ============================================================
   Notificaciones.js — Avisos flotantes (toasts)
   CAPA DE UI. Directriz 3: despliegue dinámico de alertas.
   ============================================================ */

window.UI = window.UI || {};

window.UI.Notificaciones = (function () {
  'use strict';

  var Dom = window.UI.Dom;

  var TIPOS = {
    EXITO: 'exito',
    ERROR: 'error',
    INFO: 'info'
  };

  var DURACION_MS = 4200;
  var DURACION_SALIDA_MS = 220;

  var ICONOS = {
    exito: '✓',
    error: '!',
    info: 'i'
  };

  var contenedor = null;

  /** Registra el contenedor donde se apilarán los avisos. */
  function inicializar(elementoContenedor) {
    contenedor = elementoContenedor;
  }

  function retirar(toast) {
    toast.dataset.saliendo = 'true';
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, DURACION_SALIDA_MS);
  }

  /**
   * Muestra un aviso flotante.
   * @param {string} mensaje
   * @param {string} [tipo] — uno de TIPOS (por defecto info)
   */
  function mostrar(mensaje, tipo) {
    if (!contenedor) return;

    var variante = tipo || TIPOS.INFO;
    var toast = Dom.crear('div', {
      clase: ['toast', 'toast--' + variante],
      atributos: { role: variante === TIPOS.ERROR ? 'alert' : 'status' },
      hijos: [
        Dom.crear('span', { texto: ICONOS[variante], atributos: { 'aria-hidden': 'true' } }),
        Dom.crear('span', { texto: mensaje })
      ]
    });

    contenedor.appendChild(toast);
    setTimeout(function () { retirar(toast); }, DURACION_MS);
  }

  return {
    TIPOS: TIPOS,
    inicializar: inicializar,
    mostrar: mostrar
  };
})();
