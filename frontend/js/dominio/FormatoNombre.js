/* ============================================================
   FormatoNombre.js — Derivaciones a partir del nombre completo
   CAPA DE DOMINIO: no conoce el DOM ni CSS.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.FormatoNombre = (function () {
  'use strict';

  function separarEnPalabras(nombreCompleto) {
    return String(nombreCompleto || '').trim().split(/\s+/).filter(Boolean);
  }

  /**
   * Iniciales del avatar: primera letra de los dos primeros nombres.
   * @param {string} nombreCompleto
   * @returns {string} p. ej. "MF"
   */
  function obtenerIniciales(nombreCompleto) {
    var palabras = separarEnPalabras(nombreCompleto);
    var iniciales = palabras.slice(0, 2).map(function (palabra) {
      return palabra.charAt(0);
    });
    return iniciales.join('').toUpperCase();
  }

  /**
   * Nombre abreviado para la barra superior:
   * "María Fernanda Quispe Rojas" -> "María Fernanda Q."
   * @param {string} nombreCompleto
   * @returns {string}
   */
  function abreviarApellido(nombreCompleto) {
    var palabras = separarEnPalabras(nombreCompleto);
    if (palabras.length <= 2) return palabras.join(' ');
    return palabras[0] + ' ' + palabras[1] + ' ' + palabras[2].charAt(0) + '.';
  }

  return {
    obtenerIniciales: obtenerIniciales,
    abreviarApellido: abreviarApellido
  };
})();
