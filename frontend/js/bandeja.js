/* ============================================================
   bandeja.js — Orquestador de la Bandeja de la Comisión
   Une dominio y UI: arma el modelo de vista, decide cuándo
   repintar y conecta las acciones del usuario.
   No contiene reglas de negocio ni construye HTML por su cuenta.
   ============================================================ */

(function () {
  'use strict';

  var EvaluacionComision = window.Dominio.EvaluacionComision;
  var Repositorio = window.Dominio.RepositorioMock;

  var VistaBandeja = window.UI.VistaBandeja;
  var ModalDictamen = window.UI.ModalDictamen;
  var Notificaciones = window.UI.Notificaciones;
  var Dom = window.UI.Dom;

  var contenedor = null;

  /* ---------- Modelo de vista ---------- */

  function construirModeloDeVista() {
    var expedientes = Repositorio.obtenerExpedientesAsignados();

    return {
      filas: EvaluacionComision.construirBandeja(expedientes),
      indicadores: EvaluacionComision.calcularEstadisticas(expedientes),
      leyenda: EvaluacionComision.listarLeyenda(),
      alDictaminar: abrirDictamen
    };
  }

  /* ---------- Acciones ---------- */

  function abrirDictamen(fila, boton) {
    ModalDictamen.abrir(fila, boton);
  }

  /* ---------- Pintado ---------- */

  function renderizar() {
    if (!contenedor) return;
    Dom.reemplazar(contenedor, VistaBandeja.crear(construirModeloDeVista()));
  }

  /* ---------- Arranque ---------- */

  function iniciar() {
    contenedor = document.querySelector('[data-bandeja]');

    Notificaciones.inicializar(document.querySelector('[data-rol="notificaciones"]'));
    ModalDictamen.inicializar(
      document.querySelector('[data-rol="modal-dictamen"]'),
      { alDictaminado: renderizar }
    );

    renderizar();
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
