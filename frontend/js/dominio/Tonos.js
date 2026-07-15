/* ============================================================
   Tonos.js — Vocabulario semántico compartido
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   El dominio nunca habla de colores; habla de tonos. La capa de
   UI (PaletaTonos.js) es la única que traduce tono → color.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.Tonos = (function () {
  'use strict';

  var TONOS = {
    PRIMARIO: 'primario',
    ADVERTENCIA: 'advertencia',
    EXITO: 'exito',
    NEUTRO: 'neutro',
    URGENTE: 'urgente'
  };

  return { TONOS: TONOS };
})();
