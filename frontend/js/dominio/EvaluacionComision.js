/* ============================================================
   EvaluacionComision.js — Priorización de la bandeja del jurado
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   Regla normativa implementada (Art. 19 del Reglamento de
   Prácticas Pre-Profesionales): la Comisión dispone de
   15 días hábiles para emitir el dictamen del informe.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.EvaluacionComision = (function () {
  'use strict';

  var TONOS = window.Dominio.Tonos.TONOS;

  /** Art. 19: plazo máximo para dictaminar. */
  var LIMITE_LEGAL_DIAS_HABILES = 15;

  /** Umbrales de priorización de la bandeja. */
  var UMBRAL_URGENTE = 3;
  var UMBRAL_POR_VENCER = 8;

  var NIVELES = {
    URGENTE: 'urgente',
    POR_VENCER: 'por_vencer',
    HOLGURA: 'holgura'
  };

  var DESCRIPCION_DE_NIVEL = {};
  DESCRIPCION_DE_NIVEL[NIVELES.URGENTE] = { etiqueta: 'Urgente', tono: TONOS.URGENTE };
  DESCRIPCION_DE_NIVEL[NIVELES.POR_VENCER] = { etiqueta: 'Por vencer', tono: TONOS.ADVERTENCIA };
  DESCRIPCION_DE_NIVEL[NIVELES.HOLGURA] = { etiqueta: 'Holgura', tono: TONOS.EXITO };

  /**
   * Clasifica un expediente según los días hábiles que le quedan.
   * @param {number} diasRestantes
   * @returns {string} uno de NIVELES
   */
  function clasificar(diasRestantes) {
    if (diasRestantes <= UMBRAL_URGENTE) return NIVELES.URGENTE;
    if (diasRestantes <= UMBRAL_POR_VENCER) return NIVELES.POR_VENCER;
    return NIVELES.HOLGURA;
  }

  /**
   * Etiqueta y tono asociados a un nivel de urgencia.
   * @param {string} nivel
   * @returns {{etiqueta: string, tono: string}}
   */
  function describirNivel(nivel) {
    return DESCRIPCION_DE_NIVEL[nivel];
  }

  /**
   * Regla de la bandeja: lo más urgente primero.
   * @param {Array<Object>} expedientes
   * @returns {Array<Object>} copia ordenada; no muta la entrada
   */
  function ordenarPorUrgencia(expedientes) {
    return expedientes.slice().sort(function (a, b) {
      return a.diasRestantes - b.diasRestantes;
    });
  }

  /**
   * Porcentaje del plazo legal ya consumido.
   * @param {number} diasRestantes
   * @returns {number} 0–100
   */
  function calcularPlazoConsumido(diasRestantes) {
    var consumidos = LIMITE_LEGAL_DIAS_HABILES - diasRestantes;
    var porcentaje = (consumidos / LIMITE_LEGAL_DIAS_HABILES) * 100;
    return Math.max(0, Math.min(100, Math.round(porcentaje)));
  }

  /**
   * Construye la bandeja: ordena y enriquece cada expediente con su
   * prioridad, nivel de urgencia y avance del plazo.
   * @param {Array<{id: string, nombre: string, codigo: string, empresa: string, diasRestantes: number}>} expedientes
   * @returns {Array<Object>}
   */
  function construirBandeja(expedientes) {
    return ordenarPorUrgencia(expedientes).map(function (expediente, indice) {
      var nivel = clasificar(expediente.diasRestantes);
      var descripcion = describirNivel(nivel);
      var esUrgente = nivel === NIVELES.URGENTE;

      return {
        id: expediente.id,
        posicion: indice + 1,
        nombre: expediente.nombre,
        codigo: expediente.codigo,
        empresa: expediente.empresa,
        diasRestantes: expediente.diasRestantes,
        etiquetaDias: expediente.diasRestantes + ' días háb.',
        nivel: nivel,
        tono: descripcion.tono,
        etiquetaNivel: descripcion.etiqueta,
        esUrgente: esUrgente,
        plazoConsumido: calcularPlazoConsumido(expediente.diasRestantes),
        etiquetaAccion: esUrgente ? 'Dictaminar ahora' : 'Dictaminar'
      };
    });
  }

  /**
   * Indicadores de cabecera de la bandeja.
   * @param {Array<Object>} expedientes
   * @returns {Array<{etiqueta: string, valor: string, tono: string, valorNeutro: boolean}>}
   */
  function calcularEstadisticas(expedientes) {
    var urgentes = expedientes.filter(function (e) {
      return clasificar(e.diasRestantes) === NIVELES.URGENTE;
    }).length;

    var porVencer = expedientes.filter(function (e) {
      return clasificar(e.diasRestantes) === NIVELES.POR_VENCER;
    }).length;

    return [
      { etiqueta: 'Asignados', valor: String(expedientes.length), tono: TONOS.PRIMARIO, valorNeutro: true },
      { etiqueta: 'Urgentes (≤' + UMBRAL_URGENTE + 'd)', valor: String(urgentes), tono: TONOS.URGENTE, valorNeutro: false },
      { etiqueta: 'Por vencer', valor: String(porVencer), tono: TONOS.ADVERTENCIA, valorNeutro: false },
      { etiqueta: 'Límite legal', valor: LIMITE_LEGAL_DIAS_HABILES + ' d', tono: TONOS.PRIMARIO, valorNeutro: false }
    ];
  }

  /** Leyenda de colores de la tabla. */
  function listarLeyenda() {
    return [NIVELES.URGENTE, NIVELES.POR_VENCER, NIVELES.HOLGURA].map(function (nivel) {
      return { etiqueta: describirNivel(nivel).etiqueta, tono: describirNivel(nivel).tono };
    });
  }

  return {
    LIMITE_LEGAL_DIAS_HABILES: LIMITE_LEGAL_DIAS_HABILES,
    NIVELES: NIVELES,
    clasificar: clasificar,
    describirNivel: describirNivel,
    ordenarPorUrgencia: ordenarPorUrgencia,
    calcularPlazoConsumido: calcularPlazoConsumido,
    construirBandeja: construirBandeja,
    calcularEstadisticas: calcularEstadisticas,
    listarLeyenda: listarLeyenda
  };
})();
