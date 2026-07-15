/* ============================================================
   PaletaTonos.js — Puente entre dominio y estilos
   CAPA DE UI.

   El dominio habla en tonos semánticos ("advertencia"); aquí —y
   solo aquí— se decide qué color de tokens.css le corresponde.
   ============================================================ */

window.UI = window.UI || {};

window.UI.PaletaTonos = (function () {
  'use strict';

  var TONOS = window.Dominio.Tonos.TONOS;
  var NIVELES_URGENCIA = window.Dominio.CalculadoraPlazos.NIVELES;

  var MAPA_DE_TONOS = {};

  MAPA_DE_TONOS[TONOS.PRIMARIO] = {
    base: 'var(--md-primary)',
    contenedor: 'var(--md-primary-container)',
    sobreContenedor: 'var(--md-on-primary-container)'
  };

  MAPA_DE_TONOS[TONOS.ADVERTENCIA] = {
    base: 'var(--md-warning)',
    contenedor: 'var(--md-warning-container)',
    sobreContenedor: 'var(--md-on-warning-container)'
  };

  MAPA_DE_TONOS[TONOS.EXITO] = {
    base: 'var(--md-success)',
    contenedor: 'var(--md-success-container)',
    sobreContenedor: 'var(--md-on-success-container)'
  };

  MAPA_DE_TONOS[TONOS.NEUTRO] = {
    base: 'var(--md-outline-variant)',
    contenedor: 'var(--md-surface)',
    sobreContenedor: 'var(--md-on-surface-variant)'
  };

  MAPA_DE_TONOS[TONOS.URGENTE] = {
    base: 'var(--md-urgente)',
    contenedor: 'var(--md-urgente-container)',
    sobreContenedor: 'var(--md-on-urgente-container)'
  };

  var MAPA_DE_URGENCIA = {};
  MAPA_DE_URGENCIA[NIVELES_URGENCIA.VENCIDO] = 'var(--md-error)';
  MAPA_DE_URGENCIA[NIVELES_URGENCIA.CRITICO] = 'var(--md-error)';
  MAPA_DE_URGENCIA[NIVELES_URGENCIA.NORMAL] = 'var(--md-warning)';

  /**
   * Colores asociados a un tono semántico del dominio.
   * @param {string} tono
   * @returns {{base: string, contenedor: string, sobreContenedor: string}}
   */
  function paraTono(tono) {
    return MAPA_DE_TONOS[tono] || MAPA_DE_TONOS[TONOS.NEUTRO];
  }

  /**
   * Color del contador según la urgencia del plazo.
   * @param {string} nivelDeUrgencia
   * @returns {string}
   */
  function paraUrgencia(nivelDeUrgencia) {
    return MAPA_DE_URGENCIA[nivelDeUrgencia] || MAPA_DE_URGENCIA[NIVELES_URGENCIA.NORMAL];
  }

  return {
    paraTono: paraTono,
    paraUrgencia: paraUrgencia
  };
})();
