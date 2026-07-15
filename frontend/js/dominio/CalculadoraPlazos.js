/* ============================================================
   CalculadoraPlazos.js — Cálculo de plazos en días hábiles
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   Regla normativa implementada (Art. 17 del Reglamento de
   Prácticas Pre-Profesionales): el estudiante dispone de
   5 días hábiles para subsanar un expediente observado.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.CalculadoraPlazos = (function () {
  'use strict';

  /** Art. 17: plazo de subsanación. */
  var PLAZO_SUBSANACION_DIAS_HABILES = 5;

  /** Umbral a partir del cual el plazo se comunica como crítico. */
  var UMBRAL_URGENCIA_CRITICA = 2;

  var NIVELES = {
    VENCIDO: 'vencido',
    CRITICO: 'critico',
    NORMAL: 'normal'
  };

  var DOMINGO = 0;
  var SABADO = 6;

  var MESES_ABREVIADOS = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'
  ];

  /**
   * Un día es hábil si no es sábado ni domingo.
   * (Los feriados oficiales quedan fuera del alcance de este prototipo.)
   * @param {Date} fecha
   * @returns {boolean}
   */
  function esDiaHabil(fecha) {
    var dia = fecha.getDay();
    return dia !== SABADO && dia !== DOMINGO;
  }

  /**
   * Suma una cantidad de días hábiles a una fecha, saltando fines de semana.
   * @param {Date} fechaInicio
   * @param {number} diasHabiles
   * @returns {Date} nueva fecha (no muta la original)
   */
  function sumarDiasHabiles(fechaInicio, diasHabiles) {
    var resultado = new Date(fechaInicio.getTime());
    var restantes = diasHabiles;

    while (restantes > 0) {
      resultado.setDate(resultado.getDate() + 1);
      if (esDiaHabil(resultado)) {
        restantes -= 1;
      }
    }
    return resultado;
  }

  /**
   * Cuenta los días hábiles que separan dos fechas (excluye la de inicio).
   * @param {Date} desde
   * @param {Date} hasta
   * @returns {number} 0 si "hasta" ya pasó
   */
  function contarDiasHabiles(desde, hasta) {
    if (hasta <= desde) return 0;

    var cursor = new Date(desde.getTime());
    var total = 0;

    while (cursor < hasta) {
      cursor.setDate(cursor.getDate() + 1);
      if (esDiaHabil(cursor)) total += 1;
    }
    return total;
  }

  /**
   * Fecha límite para subsanar, contada desde la observación (Art. 17).
   * @param {Date} fechaObservacion
   * @returns {Date}
   */
  function calcularVencimientoSubsanacion(fechaObservacion) {
    return sumarDiasHabiles(fechaObservacion, PLAZO_SUBSANACION_DIAS_HABILES);
  }

  /**
   * Restringe los días restantes al rango válido del plazo [0, 5].
   * @param {number} dias
   * @returns {number}
   */
  function normalizarDiasRestantes(dias) {
    var valor = parseInt(dias, 10);
    if (isNaN(valor)) valor = PLAZO_SUBSANACION_DIAS_HABILES;
    return Math.max(0, Math.min(PLAZO_SUBSANACION_DIAS_HABILES, valor));
  }

  /**
   * Clasifica la urgencia del plazo. La UI decide el color de cada nivel.
   * @param {number} diasRestantes
   * @returns {string} uno de NIVELES
   */
  function evaluarUrgencia(diasRestantes) {
    if (diasRestantes <= 0) return NIVELES.VENCIDO;
    if (diasRestantes <= UMBRAL_URGENCIA_CRITICA) return NIVELES.CRITICO;
    return NIVELES.NORMAL;
  }

  /**
   * Regla de negocio: sin plazo vigente no se admite ninguna subsanación.
   * @param {number} diasRestantes
   * @returns {boolean}
   */
  function estaVencido(diasRestantes) {
    return normalizarDiasRestantes(diasRestantes) <= 0;
  }

  /**
   * Representa el plazo como una serie de marcas: cuántas quedan y cuántas se consumieron.
   * @param {number} diasRestantes
   * @returns {Array<{consumido: boolean}>} siempre de longitud PLAZO_SUBSANACION_DIAS_HABILES
   */
  function construirMarcasDePlazo(diasRestantes) {
    var restantes = normalizarDiasRestantes(diasRestantes);
    var marcas = [];

    for (var i = 0; i < PLAZO_SUBSANACION_DIAS_HABILES; i += 1) {
      marcas.push({ consumido: i >= restantes });
    }
    return marcas;
  }

  /**
   * Formatea una fecha como "16 Jul 2026".
   * @param {Date} fecha
   * @returns {string}
   */
  function formatearFechaCorta(fecha) {
    var dia = String(fecha.getDate()).padStart(2, '0');
    return dia + ' ' + MESES_ABREVIADOS[fecha.getMonth()] + ' ' + fecha.getFullYear();
  }

  return {
    PLAZO_SUBSANACION_DIAS_HABILES: PLAZO_SUBSANACION_DIAS_HABILES,
    NIVELES: NIVELES,
    esDiaHabil: esDiaHabil,
    sumarDiasHabiles: sumarDiasHabiles,
    contarDiasHabiles: contarDiasHabiles,
    calcularVencimientoSubsanacion: calcularVencimientoSubsanacion,
    normalizarDiasRestantes: normalizarDiasRestantes,
    evaluarUrgencia: evaluarUrgencia,
    estaVencido: estaVencido,
    construirMarcasDePlazo: construirMarcasDePlazo,
    formatearFechaCorta: formatearFechaCorta
  };
})();
