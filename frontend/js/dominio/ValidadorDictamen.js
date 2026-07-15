/* ============================================================
   ValidadorDictamen.js — Reglas de negocio del dictamen
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   Simula (Directriz 4) las validaciones que el backend aplicará
   al registrar el dictamen de la Comisión de Prácticas.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.ValidadorDictamen = (function () {
  'use strict';

  var VEREDICTOS = {
    APROBADO: 'aprobado',
    OBSERVADO: 'observado'
  };

  /** Escala vigesimal. */
  var NOTA_MINIMA = 0;
  var NOTA_MAXIMA = 20;

  /**
   * Nota mínima aprobatoria.
   * NOTA: el diseño indica 11; el documento de requerimientos (RF-30)
   * indica 14. Se mantiene 11 por fidelidad al diseño aprobado.
   * Si la Comisión confirma 14, basta cambiar esta constante.
   */
  var NOTA_MINIMA_APROBATORIA = 11;

  /** Longitud mínima exigible al detalle de correcciones. */
  var LONGITUD_MINIMA_CORRECCIONES = 10;

  var CODIGOS = {
    VEREDICTO_REQUERIDO: 'veredicto_requerido',
    NOTA_FUERA_DE_RANGO: 'nota_fuera_de_rango',
    NOTA_NO_APROBATORIA: 'nota_no_aprobatoria',
    CORRECCIONES_REQUERIDAS: 'correcciones_requeridas',
    CORRECCIONES_MUY_BREVES: 'correcciones_muy_breves'
  };

  function crearError(codigo, mensaje) {
    return { codigo: codigo, mensaje: mensaje };
  }

  /**
   * Restringe la nota al rango válido de la escala.
   * @param {number} nota
   * @returns {number}
   */
  function normalizarNota(nota) {
    var valor = parseInt(nota, 10);
    if (isNaN(valor)) valor = NOTA_MINIMA;
    return Math.max(NOTA_MINIMA, Math.min(NOTA_MAXIMA, valor));
  }

  /**
   * @param {number} nota
   * @returns {boolean}
   */
  function esAprobatoria(nota) {
    return normalizarNota(nota) >= NOTA_MINIMA_APROBATORIA;
  }

  /**
   * Un dictamen solo puede enviarse cuando ya se eligió un veredicto.
   * @param {{veredicto: string|null}} dictamen
   * @returns {boolean}
   */
  function tieneVeredicto(dictamen) {
    return dictamen.veredicto === VEREDICTOS.APROBADO ||
           dictamen.veredicto === VEREDICTOS.OBSERVADO;
  }

  function validarAprobado(dictamen) {
    var errores = [];
    var nota = parseInt(dictamen.nota, 10);

    if (isNaN(nota) || nota < NOTA_MINIMA || nota > NOTA_MAXIMA) {
      errores.push(crearError(
        CODIGOS.NOTA_FUERA_DE_RANGO,
        'La nota debe estar entre ' + NOTA_MINIMA + ' y ' + NOTA_MAXIMA + '.'
      ));
      return errores;
    }

    // Un dictamen "Aprobado" con nota desaprobatoria es contradictorio.
    if (!esAprobatoria(nota)) {
      errores.push(crearError(
        CODIGOS.NOTA_NO_APROBATORIA,
        'Elegiste "Aprobado" pero la nota ' + nota + ' es menor que la mínima aprobatoria (' +
        NOTA_MINIMA_APROBATORIA + '). Corrige la nota o cambia el dictamen a "Observado".'
      ));
    }
    return errores;
  }

  function validarObservado(dictamen) {
    var errores = [];
    var correcciones = String(dictamen.correcciones || '').trim();

    if (!correcciones) {
      errores.push(crearError(
        CODIGOS.CORRECCIONES_REQUERIDAS,
        'Debes detallar las correcciones que el estudiante debe subsanar.'
      ));
    } else if (correcciones.length < LONGITUD_MINIMA_CORRECCIONES) {
      errores.push(crearError(
        CODIGOS.CORRECCIONES_MUY_BREVES,
        'El detalle es demasiado breve (mínimo ' + LONGITUD_MINIMA_CORRECCIONES +
        ' caracteres) para que el estudiante sepa qué corregir.'
      ));
    }
    return errores;
  }

  /**
   * Valida el dictamen completo.
   * @param {{veredicto: string|null, nota: number, correcciones: string}} dictamen
   * @returns {{valido: boolean, errores: Array<{codigo: string, mensaje: string}>}}
   */
  function validar(dictamen) {
    if (!tieneVeredicto(dictamen)) {
      return {
        valido: false,
        errores: [crearError(
          CODIGOS.VEREDICTO_REQUERIDO,
          'Elige un dictamen: Aprobado u Observado.'
        )]
      };
    }

    var errores = dictamen.veredicto === VEREDICTOS.APROBADO
      ? validarAprobado(dictamen)
      : validarObservado(dictamen);

    return { valido: errores.length === 0, errores: errores };
  }

  /** Texto del botón de envío según el veredicto elegido. */
  function describirAccionDeEnvio(veredicto) {
    return veredicto === VEREDICTOS.OBSERVADO ? 'Enviar observaciones' : 'Registrar dictamen';
  }

  return {
    VEREDICTOS: VEREDICTOS,
    NOTA_MINIMA: NOTA_MINIMA,
    NOTA_MAXIMA: NOTA_MAXIMA,
    NOTA_MINIMA_APROBATORIA: NOTA_MINIMA_APROBATORIA,
    CODIGOS: CODIGOS,
    normalizarNota: normalizarNota,
    esAprobatoria: esAprobatoria,
    tieneVeredicto: tieneVeredicto,
    validar: validar,
    describirAccionDeEnvio: describirAccionDeEnvio
  };
})();
