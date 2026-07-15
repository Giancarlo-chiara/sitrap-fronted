/* ============================================================
   app.js — Orquestador
   Une dominio y UI: arma el modelo de vista, decide cuándo
   repintar y conecta las acciones del usuario.
   No contiene reglas de negocio ni construye HTML por su cuenta.
   ============================================================ */

(function () {
  'use strict';

  var EstadosExpediente = window.Dominio.EstadosExpediente;
  var CalculadoraPlazos = window.Dominio.CalculadoraPlazos;
  var FormatoNombre = window.Dominio.FormatoNombre;
  var Repositorio = window.Dominio.RepositorioMock;

  var VistaTrazabilidad = window.UI.VistaTrazabilidad;
  var ModalSubsanacion = window.UI.ModalSubsanacion;
  var Notificaciones = window.UI.Notificaciones;
  var Stepper = window.UI.Stepper;
  var Dom = window.UI.Dom;

  /**
   * Punto de quiebre de la pantalla. Debe coincidir con el de
   * responsive.css: por debajo, el stepper pasa a vertical.
   */
  var CONSULTA_PANTALLA_ANGOSTA = '(max-width: 900px)';

  /** Estado que representa cada etapa cuando se pulsa el stepper. */
  var ESTADO_POR_ETAPA = [
    EstadosExpediente.ESTADOS.ENTREGADO,
    EstadosExpediente.ESTADOS.EN_COMISION,
    EstadosExpediente.ESTADOS.OBSERVADO,
    EstadosExpediente.ESTADOS.SUSTENTACION
  ];

  var estadoActual = EstadosExpediente.ESTADOS.OBSERVADO;
  var contenedor = null;
  var pantallaAngosta = null;
  var orientacionPintada = null;

  /* ---------- Modelo de vista ---------- */

  function construirEstudiante() {
    var estudiante = Repositorio.obtenerEstudiante();
    return {
      nombreCorto: FormatoNombre.abreviarApellido(estudiante.nombreCompleto),
      iniciales: FormatoNombre.obtenerIniciales(estudiante.nombreCompleto),
      codigo: estudiante.codigo
    };
  }

  function resolverOrientacionDelStepper() {
    return pantallaAngosta && pantallaAngosta.matches
      ? Stepper.ORIENTACIONES.VERTICAL
      : Stepper.ORIENTACIONES.HORIZONTAL;
  }

  /**
   * Arma el modelo de vista a partir del dominio.
   * @returns {Object}
   */
  function construirModeloDeVista() {
    var expediente = Repositorio.obtenerExpediente();
    var diasRestantes = CalculadoraPlazos.normalizarDiasRestantes(expediente.diasRestantes);

    expediente.diasRestantes = diasRestantes;

    return {
      estado: estadoActual,
      metadatos: EstadosExpediente.obtenerMetadatos(estadoActual),
      etapas: EstadosExpediente.construirLineaDeTiempo(estadoActual),
      requiereAccion: EstadosExpediente.requiereAccionDelEstudiante(estadoActual),
      urgencia: CalculadoraPlazos.evaluarUrgencia(diasRestantes),
      opcionesDeEstado: EstadosExpediente.listarOpciones(),
      orientacionStepper: resolverOrientacionDelStepper(),
      estudiante: construirEstudiante(),
      expediente: expediente,
      observaciones: Repositorio.obtenerObservaciones(),
      historial: Repositorio.obtenerHistorial(),
      datos: Repositorio.obtenerDatosDelTramite(),
      fechaVencimiento: Repositorio.obtenerFechaVencimientoFormateada(),
      alCambiarEstado: cambiarEstado,
      alSubsanar: abrirSubsanacion,
      alSeleccionarEtapa: function (indice) { cambiarEstado(ESTADO_POR_ETAPA[indice]); }
    };
  }

  /* ---------- Acciones ---------- */

  function cambiarEstado(nuevoEstado) {
    if (!EstadosExpediente.esEstadoValido(nuevoEstado)) return;
    if (estadoActual === nuevoEstado) return;

    estadoActual = nuevoEstado;
    renderizar();
  }

  function abrirSubsanacion(boton) {
    var expediente = Repositorio.obtenerExpediente();
    ModalSubsanacion.abrir({
      estado: estadoActual,
      diasRestantes: expediente.diasRestantes
    }, boton);
  }

  /* ---------- Pintado ---------- */

  function renderizar() {
    if (!contenedor) return;
    orientacionPintada = resolverOrientacionDelStepper();
    Dom.reemplazar(contenedor, VistaTrazabilidad.crear(construirModeloDeVista()));
  }

  /** Repinta solo si el cambio de tamaño cruzó el punto de quiebre. */
  function repintarSiCambioLaOrientacion() {
    if (resolverOrientacionDelStepper() !== orientacionPintada) renderizar();
  }

  /**
   * Observa el tamaño de pantalla para conmutar el stepper.
   * Se escucha "resize" además de matchMedia porque algunos entornos
   * no emiten el evento "change" del media query al redimensionar.
   */
  function observarTamanoDePantalla() {
    pantallaAngosta = window.matchMedia(CONSULTA_PANTALLA_ANGOSTA);
    window.addEventListener('resize', repintarSiCambioLaOrientacion);
  }

  /* ---------- Arranque ---------- */

  function iniciar() {
    contenedor = document.querySelector('[data-vista]');

    Notificaciones.inicializar(document.querySelector('[data-rol="notificaciones"]'));
    ModalSubsanacion.inicializar(document.querySelector('[data-rol="modal-subsanacion"]'));

    observarTamanoDePantalla();
    renderizar();
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
