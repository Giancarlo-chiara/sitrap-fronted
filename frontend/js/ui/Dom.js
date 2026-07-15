/* ============================================================
   Dom.js — Utilidades mínimas para construir nodos
   CAPA DE UI. Evita el innerHTML disperso por todo el proyecto.
   ============================================================ */

window.UI = window.UI || {};

window.UI.Dom = (function () {
  'use strict';

  /**
   * Crea un elemento con clases, atributos, estilos, texto e hijos.
   * @param {string} etiqueta
   * @param {Object} [opciones]
   * @param {string|string[]} [opciones.clase]
   * @param {string} [opciones.texto]
   * @param {Object} [opciones.atributos]
   * @param {Object} [opciones.estilos]
   * @param {Array<Node>} [opciones.hijos]
   * @returns {HTMLElement}
   */
  function crear(etiqueta, opciones) {
    var config = opciones || {};
    var elemento = document.createElement(etiqueta);

    if (config.clase) {
      var clases = Array.isArray(config.clase) ? config.clase : [config.clase];
      elemento.classList.add.apply(elemento.classList, clases.filter(Boolean));
    }

    if (config.texto !== undefined) {
      elemento.textContent = config.texto;
    }

    Object.keys(config.atributos || {}).forEach(function (nombre) {
      elemento.setAttribute(nombre, config.atributos[nombre]);
    });

    Object.keys(config.estilos || {}).forEach(function (propiedad) {
      elemento.style.setProperty(propiedad, config.estilos[propiedad]);
    });

    (config.hijos || []).forEach(function (hijo) {
      if (hijo) elemento.appendChild(hijo);
    });

    return elemento;
  }

  /** Elimina todos los hijos de un contenedor. */
  function vaciar(contenedor) {
    while (contenedor.firstChild) {
      contenedor.removeChild(contenedor.firstChild);
    }
  }

  /** Reemplaza el contenido de un contenedor por los nodos indicados. */
  function reemplazar(contenedor, nodos) {
    vaciar(contenedor);
    (Array.isArray(nodos) ? nodos : [nodos]).forEach(function (nodo) {
      if (nodo) contenedor.appendChild(nodo);
    });
  }

  return {
    crear: crear,
    vaciar: vaciar,
    reemplazar: reemplazar
  };
})();
