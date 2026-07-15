/* ============================================================
   ValidadorSubsanacion.js — Reglas de negocio de la subsanación
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   Simula (Directriz 4) las validaciones que el backend aplicará:
   formato, tamaño, vigencia del plazo y estado del expediente.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.ValidadorSubsanacion = (function () {
  'use strict';

  var EstadosExpediente = window.Dominio.EstadosExpediente;
  var CalculadoraPlazos = window.Dominio.CalculadoraPlazos;

  /** Formatos admitidos para el informe de subsanación. */
  var EXTENSIONES_PERMITIDAS = ['pdf', 'docx'];

  /** Tope de peso por archivo. */
  var TAMANO_MAXIMO_MB = 20;
  var BYTES_POR_MB = 1024 * 1024;

  var CODIGOS = {
    ARCHIVO_REQUERIDO: 'archivo_requerido',
    FORMATO_NO_PERMITIDO: 'formato_no_permitido',
    ARCHIVO_VACIO: 'archivo_vacio',
    EXCEDE_TAMANO: 'excede_tamano',
    PLAZO_VENCIDO: 'plazo_vencido',
    ESTADO_NO_ADMITE: 'estado_no_admite'
  };

  /**
   * Extrae la extensión en minúsculas de un nombre de archivo.
   * @param {string} nombre
   * @returns {string} cadena vacía si no tiene extensión
   */
  function obtenerExtension(nombre) {
    var partes = String(nombre || '').split('.');
    if (partes.length < 2) return '';
    return partes.pop().toLowerCase();
  }

  /**
   * Convierte bytes a un texto legible, p. ej. "24.3 MB".
   * @param {number} bytes
   * @returns {string}
   */
  function formatearTamano(bytes) {
    if (bytes < BYTES_POR_MB) {
      return (bytes / 1024).toFixed(0) + ' KB';
    }
    return (bytes / BYTES_POR_MB).toFixed(1) + ' MB';
  }

  function crearError(codigo, mensaje) {
    return { codigo: codigo, mensaje: mensaje };
  }

  /**
   * Valida el archivo elegido contra las reglas de formato y peso.
   * @param {{name: string, size: number}|null} archivo
   * @returns {Array<{codigo: string, mensaje: string}>}
   */
  function validarArchivo(archivo) {
    var errores = [];

    if (!archivo) {
      errores.push(crearError(
        CODIGOS.ARCHIVO_REQUERIDO,
        'Debes adjuntar el archivo de subsanación antes de enviar.'
      ));
      return errores;
    }

    var extension = obtenerExtension(archivo.name);
    if (EXTENSIONES_PERMITIDAS.indexOf(extension) === -1) {
      errores.push(crearError(
        CODIGOS.FORMATO_NO_PERMITIDO,
        'Formato no permitido (.' + (extension || 'desconocido') + '). Solo se aceptan archivos ' +
        EXTENSIONES_PERMITIDAS.map(function (e) { return '.' + e; }).join(' o ') + '.'
      ));
    }

    if (archivo.size === 0) {
      errores.push(crearError(
        CODIGOS.ARCHIVO_VACIO,
        'El archivo está vacío (0 KB). Verifica que se haya guardado correctamente.'
      ));
    } else if (archivo.size > TAMANO_MAXIMO_MB * BYTES_POR_MB) {
      errores.push(crearError(
        CODIGOS.EXCEDE_TAMANO,
        'El archivo pesa ' + formatearTamano(archivo.size) + ' y supera el máximo de ' +
        TAMANO_MAXIMO_MB + ' MB.'
      ));
    }

    return errores;
  }

  /**
   * Valida que el trámite admita una subsanación en este momento.
   * @param {{estado: string, diasRestantes: number}} contexto
   * @returns {Array<{codigo: string, mensaje: string}>}
   */
  function validarContexto(contexto) {
    var errores = [];

    if (!EstadosExpediente.requiereAccionDelEstudiante(contexto.estado)) {
      errores.push(crearError(
        CODIGOS.ESTADO_NO_ADMITE,
        'Tu expediente no está observado, por lo que no corresponde subsanar.'
      ));
    }

    if (CalculadoraPlazos.estaVencido(contexto.diasRestantes)) {
      errores.push(crearError(
        CODIGOS.PLAZO_VENCIDO,
        'El plazo de ' + CalculadoraPlazos.PLAZO_SUBSANACION_DIAS_HABILES +
        ' días hábiles para subsanar ya venció (Art. 17). Debes solicitar ampliación de plazo.'
      ));
    }

    return errores;
  }

  /**
   * Valida una subsanación completa: contexto del trámite + archivo.
   * @param {{name: string, size: number}|null} archivo
   * @param {{estado: string, diasRestantes: number}} contexto
   * @returns {{valido: boolean, errores: Array<{codigo: string, mensaje: string}>}}
   */
  function validar(archivo, contexto) {
    var errores = validarContexto(contexto).concat(validarArchivo(archivo));
    return { valido: errores.length === 0, errores: errores };
  }

  return {
    EXTENSIONES_PERMITIDAS: EXTENSIONES_PERMITIDAS,
    TAMANO_MAXIMO_MB: TAMANO_MAXIMO_MB,
    CODIGOS: CODIGOS,
    obtenerExtension: obtenerExtension,
    formatearTamano: formatearTamano,
    validarArchivo: validarArchivo,
    validarContexto: validarContexto,
    validar: validar
  };
})();
