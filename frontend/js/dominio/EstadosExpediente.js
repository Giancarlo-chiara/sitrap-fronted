/* ============================================================
   EstadosExpediente.js — Máquina de estados del expediente
   CAPA DE DOMINIO: no conoce el DOM ni CSS.
   Devuelve información semántica ("tono"), nunca colores.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.EstadosExpediente = (function () {
  'use strict';

  /** Estados posibles del trámite de prácticas pre-profesionales. */
  var ESTADOS = {
    ENTREGADO: 'entregado',
    EN_COMISION: 'en_comision',
    OBSERVADO: 'observado',
    APROBADO: 'aprobado',
    SUSTENTACION: 'sustentacion'
  };

  /** Tonos semánticos compartidos. La UI decide qué color usar para cada uno. */
  var TONOS = window.Dominio.Tonos.TONOS;

  var SITUACIONES = {
    COMPLETADA: 'completada',
    ACTUAL: 'actual',
    PENDIENTE: 'pendiente'
  };

  /** Metadatos de cada estado: cómo se llama y qué se le comunica al alumno. */
  var METADATOS = {
    entregado: {
      palabra: 'Entregado',
      mensaje: 'Tu expediente fue recibido por mesa de partes y está en cola para revisión.',
      tono: TONOS.PRIMARIO
    },
    en_comision: {
      palabra: 'En Comisión',
      mensaje: 'La Comisión de Prácticas está evaluando tu expediente. No requiere acción de tu parte por ahora.',
      tono: TONOS.PRIMARIO
    },
    observado: {
      palabra: 'Observado',
      mensaje: 'Tu expediente tiene observaciones. Debes subsanarlas antes de que venza el plazo para continuar el proceso.',
      tono: TONOS.ADVERTENCIA
    },
    aprobado: {
      palabra: 'Aprobado',
      mensaje: '¡Felicidades! La Comisión aprobó tu expediente. Pronto se programará tu sustentación.',
      tono: TONOS.EXITO
    },
    sustentacion: {
      palabra: 'En Sustentación',
      mensaje: 'Tu proceso avanzó a la etapa final. Revisa la fecha y hora programadas para tu sustentación.',
      tono: TONOS.EXITO
    }
  };

  /** Posición de cada estado dentro de la línea de tiempo de 4 etapas. */
  var POSICION_EN_LINEA = {
    entregado: 0,
    en_comision: 1,
    observado: 2,
    aprobado: 2,
    sustentacion: 3
  };

  var TOTAL_ETAPAS = 4;

  /**
   * Indica si el estado recibido es uno de los estados válidos del trámite.
   * @param {string} estado
   * @returns {boolean}
   */
  function esEstadoValido(estado) {
    return Object.prototype.hasOwnProperty.call(METADATOS, estado);
  }

  /**
   * Devuelve los metadatos de un estado (palabra, mensaje y tono).
   * @param {string} estado
   * @returns {{palabra: string, mensaje: string, tono: string}}
   */
  function obtenerMetadatos(estado) {
    if (!esEstadoValido(estado)) {
      throw new Error('Estado de expediente desconocido: ' + estado);
    }
    return METADATOS[estado];
  }

  /**
   * Regla de negocio: solo el estado "Observado" exige una acción del estudiante.
   * @param {string} estado
   * @returns {boolean}
   */
  function requiereAccionDelEstudiante(estado) {
    return estado === ESTADOS.OBSERVADO;
  }

  /**
   * Resuelve la etiqueta de la tercera etapa, que es la única ambigua:
   * puede terminar en "Observado" o en "Aprobado" según el dictamen.
   */
  function describirTerceraEtapa(estado, posicionActual) {
    var fueObservado = estado === ESTADOS.OBSERVADO;
    var fueAprobado = estado === ESTADOS.APROBADO || posicionActual > 2;

    if (fueObservado) {
      return { etiqueta: 'Observado', sub: 'Acción requerida', tono: TONOS.ADVERTENCIA };
    }
    if (fueAprobado) {
      return { etiqueta: 'Aprobado', sub: 'Dictamen', tono: TONOS.EXITO };
    }
    return { etiqueta: 'Observado / Aprobado', sub: 'Dictamen', tono: TONOS.PRIMARIO };
  }

  /**
   * Construye la línea de tiempo de 4 etapas para un estado dado.
   * Cada etapa expone: etiqueta, subtítulo, situación, tono y símbolo.
   * @param {string} estado
   * @returns {Array<Object>}
   */
  function construirLineaDeTiempo(estado) {
    var posicionActual = POSICION_EN_LINEA[estado];
    var tercera = describirTerceraEtapa(estado, posicionActual);
    var observadoEnTercera = estado === ESTADOS.OBSERVADO;

    var definiciones = [
      { etiqueta: 'Entregado', sub: 'Mesa de partes', tono: TONOS.PRIMARIO },
      { etiqueta: 'En Comisión', sub: 'Revisión', tono: TONOS.PRIMARIO },
      tercera,
      { etiqueta: 'Sustentación', sub: 'Etapa final', tono: TONOS.PRIMARIO }
    ];

    return definiciones.map(function (definicion, indice) {
      var situacion = resolverSituacion(indice, posicionActual);
      var tono = resolverTonoDeEtapa(definicion.tono, indice, situacion);

      return {
        etiqueta: definicion.etiqueta,
        sub: definicion.sub,
        situacion: situacion,
        tono: tono,
        simbolo: resolverSimbolo(indice, situacion, observadoEnTercera),
        tieneConector: indice < TOTAL_ETAPAS - 1,
        tonoConector: indice < posicionActual ? (indice < 2 ? TONOS.PRIMARIO : tono) : TONOS.NEUTRO
      };
    });
  }

  function resolverSituacion(indice, posicionActual) {
    if (indice < posicionActual) return SITUACIONES.COMPLETADA;
    if (indice === posicionActual) return SITUACIONES.ACTUAL;
    return SITUACIONES.PENDIENTE;
  }

  /** La última etapa se pinta como éxito en cuanto deja de estar pendiente. */
  function resolverTonoDeEtapa(tonoBase, indice, situacion) {
    var esUltima = indice === TOTAL_ETAPAS - 1;
    if (esUltima && situacion !== SITUACIONES.PENDIENTE) return TONOS.EXITO;
    return tonoBase;
  }

  function resolverSimbolo(indice, situacion, observadoEnTercera) {
    if (situacion === SITUACIONES.COMPLETADA) return '✓';
    if (situacion === SITUACIONES.ACTUAL && observadoEnTercera && indice === 2) return '!';
    return String(indice + 1);
  }

  /** Opciones que alimentan el simulador de estados de la interfaz. */
  function listarOpciones() {
    return [
      { estado: ESTADOS.ENTREGADO, etiqueta: 'Entregado' },
      { estado: ESTADOS.EN_COMISION, etiqueta: 'Comisión' },
      { estado: ESTADOS.OBSERVADO, etiqueta: 'Observado' },
      { estado: ESTADOS.APROBADO, etiqueta: 'Aprobado' },
      { estado: ESTADOS.SUSTENTACION, etiqueta: 'Sustent.' }
    ];
  }

  return {
    ESTADOS: ESTADOS,
    TONOS: TONOS,
    SITUACIONES: SITUACIONES,
    esEstadoValido: esEstadoValido,
    obtenerMetadatos: obtenerMetadatos,
    requiereAccionDelEstudiante: requiereAccionDelEstudiante,
    construirLineaDeTiempo: construirLineaDeTiempo,
    listarOpciones: listarOpciones
  };
})();
