/* ============================================================
   RepositorioMock.js — Fuente de datos simulada (Directriz 4)
   CAPA DE DOMINIO: no conoce el DOM ni CSS.

   Reemplaza al backend. El día que exista la API real, solo se
   cambia este archivo: el resto del sistema no se entera.
   ============================================================ */

window.Dominio = window.Dominio || {};

window.Dominio.RepositorioMock = (function () {
  'use strict';

  var CalculadoraPlazos = window.Dominio.CalculadoraPlazos;
  var EstadosExpediente = window.Dominio.EstadosExpediente;

  /** Latencia simulada del envío, para poder mostrar el estado de carga. */
  var LATENCIA_ENVIO_MS = 1800;

  /** Probabilidad de fallo del servidor, para ejercitar el manejo de errores. */
  var PROBABILIDAD_FALLO = 0.25;

  var estudiante = {
    nombreCompleto: 'Giancarlo Chiara Quispe',
    codigo: '23221034'
  };

  var expediente = {
    numero: 'PPP-2026-0417',
    titulo: 'Convalidación de Prácticas',
    programa: 'Prácticas Preprofesionales',
    diasRestantes: 3,
    fechaVencimiento: new Date(2026, 6, 16)
  };

  var observaciones = [
    { numero: 1, texto: 'La carta de aceptación de la empresa no está firmada por el representante legal.' },
    { numero: 2, texto: 'El informe final debe incluir el anexo de asistencia (formato F-03).' },
    { numero: 3, texto: 'Falta el sello de la Oficina de RR.HH. en la constancia de prácticas.' }
  ];

  var historial = [
    { fecha: '03 Jul', anio: 2026, texto: 'Documentos recibidos por mesa de partes virtual', tono: EstadosExpediente.TONOS.EXITO, destacado: false },
    { fecha: '05 Jul', anio: 2026, texto: 'Expediente asignado a la Comisión de Prácticas', tono: EstadosExpediente.TONOS.EXITO, destacado: false },
    { fecha: '09 Jul', anio: 2026, texto: 'Revisión realizada — se registran 3 observaciones', tono: EstadosExpediente.TONOS.ADVERTENCIA, destacado: true },
    { fecha: '16 Jul', anio: 2026, texto: 'Fecha límite para subsanar (plazo de 5 días hábiles)', tono: EstadosExpediente.TONOS.NEUTRO, destacado: false }
  ];

  /** Expedientes asignados a la Comisión, con sus días hábiles restantes (Art. 19). */
  var expedientesAsignados = [
    { id: 'e1', nombre: 'Lucía Fernández Salas', codigo: 'PPP-2026-0392', empresa: 'DataCorp Perú S.A.', diasRestantes: 2 },
    { id: 'e2', nombre: 'Miguel Ángel Torres', codigo: 'PPP-2026-0405', empresa: 'Innova Labs S.A.C.', diasRestantes: 3 },
    { id: 'e3', nombre: 'Andrea Rojas Vega', codigo: 'PPP-2026-0417', empresa: 'TechSolutions S.A.C.', diasRestantes: 6 },
    { id: 'e4', nombre: 'Carlos Huamán Díaz', codigo: 'PPP-2026-0421', empresa: 'Global Systems E.I.R.L.', diasRestantes: 8 },
    { id: 'e5', nombre: 'Paula Mendoza Ríos', codigo: 'PPP-2026-0430', empresa: 'NextByte S.A.C.', diasRestantes: 11 },
    { id: 'e6', nombre: 'Jorge Castillo Neyra', codigo: 'PPP-2026-0433', empresa: 'AlphaSoft Perú', diasRestantes: 14 }
  ];

  function obtenerEstudiante() {
    return Object.assign({}, estudiante);
  }

  /** Copia profunda: la bandeja no debe poder mutar la fuente. */
  function obtenerExpedientesAsignados() {
    return expedientesAsignados.map(function (expediente) {
      return Object.assign({}, expediente);
    });
  }

  /**
   * Simula el registro del dictamen de la Comisión.
   * @param {string} expedienteId
   * @param {{veredicto: string, nota: number, correcciones: string}} dictamen
   * @returns {Promise<{numeroDeActa: string}>}
   */
  function enviarDictamen(expedienteId, dictamen) {
    return new Promise(function (resolver, rechazar) {
      setTimeout(function () {
        if (Math.random() < PROBABILIDAD_FALLO) {
          rechazar(new Error('No se pudo registrar el dictamen. Intenta nuevamente.'));
          return;
        }
        // El expediente dictaminado sale de la bandeja.
        expedientesAsignados = expedientesAsignados.filter(function (expediente) {
          return expediente.id !== expedienteId;
        });
        resolver({ numeroDeActa: 'ACTA-' + Date.now().toString().slice(-6), veredicto: dictamen.veredicto });
      }, LATENCIA_ENVIO_MS);
    });
  }

  function obtenerExpediente() {
    return Object.assign({}, expediente);
  }

  function obtenerObservaciones() {
    return observaciones.slice();
  }

  function obtenerHistorial() {
    return historial.slice();
  }

  /** Datos del trámite tal como se listan en el panel lateral. */
  function obtenerDatosDelTramite() {
    return [
      { clave: 'N° de expediente', valor: expediente.numero },
      { clave: 'Escuela', valor: 'Ing. de Sistemas' },
      { clave: 'Universidad', valor: 'UNAMAD' },
      { clave: 'Supervisor', valor: 'Ing. Carlos Mendoza R.' },
      { clave: 'Fecha de entrega', valor: '03 Jul 2026' },
      { clave: 'Horas acreditadas', valor: '480 h' }
    ];
  }

  function obtenerFechaVencimientoFormateada() {
    return CalculadoraPlazos.formatearFechaCorta(expediente.fechaVencimiento);
  }

  /**
   * Simula el envío de la subsanación al servidor.
   * Falla de forma intermitente para poder demostrar el manejo de errores.
   * @param {{name: string, size: number}} archivo
   * @returns {Promise<{numeroDeCargo: string}>}
   */
  function enviarSubsanacion(archivo) {
    return new Promise(function (resolver, rechazar) {
      setTimeout(function () {
        if (Math.random() < PROBABILIDAD_FALLO) {
          rechazar(new Error('No se pudo contactar con el servidor. Intenta nuevamente.'));
          return;
        }
        resolver({ numeroDeCargo: 'CARGO-' + Date.now().toString().slice(-6), archivo: archivo.name });
      }, LATENCIA_ENVIO_MS);
    });
  }

  return {
    obtenerEstudiante: obtenerEstudiante,
    obtenerExpedientesAsignados: obtenerExpedientesAsignados,
    enviarDictamen: enviarDictamen,
    obtenerExpediente: obtenerExpediente,
    obtenerObservaciones: obtenerObservaciones,
    obtenerHistorial: obtenerHistorial,
    obtenerDatosDelTramite: obtenerDatosDelTramite,
    obtenerFechaVencimientoFormateada: obtenerFechaVencimientoFormateada,
    enviarSubsanacion: enviarSubsanacion
  };
})();
