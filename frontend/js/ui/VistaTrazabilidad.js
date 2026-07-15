/* ============================================================
   VistaTrazabilidad.js — Pantalla del Portal del Estudiante
   CAPA DE UI. Compone piezas de ComponentesComunes y Stepper.

   Una sola pantalla, adaptable: en escritorio el stepper es
   horizontal y los datos van en panel lateral; en pantallas
   angostas el stepper pasa a línea de tiempo vertical y todo
   se apila (la orientación la decide app.js).
   ============================================================ */

window.UI = window.UI || {};

window.UI.VistaTrazabilidad = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var Piezas = window.UI.ComponentesComunes;
  var Stepper = window.UI.Stepper;
  var PaletaTonos = window.UI.PaletaTonos;

  var NOTA_FORMATOS = 'PDF o DOCX · máx. 20 MB';

  /* ---------- Barra superior ---------- */

  function crearBarra(vm) {
    return Dom.crear('header', {
      clase: 'barra',
      hijos: [
        Dom.crear('div', {
          clase: 'barra__marca',
          hijos: [
            Dom.crear('span', { clase: 'barra__logo', texto: 'P', atributos: { 'aria-hidden': 'true' } }),
            Dom.crear('span', { clase: 'barra__titulo', texto: 'Portal del Estudiante' })
          ]
        }),
        Dom.crear('div', {
          clase: 'usuario',
          hijos: [
            Dom.crear('div', {
              clase: 'usuario__datos',
              hijos: [
                Dom.crear('div', { clase: 'usuario__nombre', texto: vm.estudiante.nombreCorto }),
                Dom.crear('div', { clase: 'usuario__codigo', texto: 'Cód. ' + vm.estudiante.codigo })
              ]
            }),
            Dom.crear('span', {
              clase: 'usuario__avatar',
              texto: vm.estudiante.iniciales,
              atributos: { 'aria-hidden': 'true' }
            })
          ]
        })
      ]
    });
  }

  /* ---------- Cabecera del trámite ---------- */

  function crearCabecera(vm) {
    return Dom.crear('div', {
      clase: 'vista__cabecera',
      hijos: [
        Dom.crear('div', {
          hijos: [
            Dom.crear('div', { clase: 'eyebrow', texto: vm.expediente.programa }),
            Dom.crear('h2', { clase: 'tramite__titulo', texto: vm.expediente.titulo }),
            Piezas.crearPildora(vm.metadatos)
          ]
        }),
        Dom.crear('div', {
          hijos: [Piezas.crearSelector(vm.opcionesDeEstado, vm.estado, vm.alCambiarEstado)]
        })
      ]
    });
  }

  /* ---------- Panel del estado ---------- */

  /** Expediente observado: plazo, observaciones y acción de subsanar. */
  function crearPanelObservado(vm) {
    return Dom.crear('section', {
      clase: 'aviso',
      hijos: [
        Dom.crear('div', {
          clase: 'aviso__cabecera',
          hijos: [
            Dom.crear('span', { clase: 'aviso__icono', texto: '!', atributos: { 'aria-hidden': 'true' } }),
            Dom.crear('h3', { clase: 'aviso__titulo', texto: 'Expediente Observado — requiere tu acción' })
          ]
        }),
        Dom.crear('p', { clase: 'aviso__texto', texto: vm.metadatos.mensaje }),
        Piezas.crearContador(vm.expediente.diasRestantes, vm.fechaVencimiento, { conPlazoMaximo: true }),
        Piezas.crearTituloObservaciones(),
        Piezas.crearListaObservaciones(vm.observaciones),
        Dom.crear('div', {
          clase: 'acciones',
          hijos: [
            Piezas.crearBotonSubsanar({}, vm.alSubsanar),
            Dom.crear('span', { clase: 'acciones__nota', texto: NOTA_FORMATOS })
          ]
        })
      ]
    });
  }

  /** Cualquier otro estado: solo informa, no pide acción. */
  function crearPanelInformativo(vm) {
    var colores = PaletaTonos.paraTono(vm.metadatos.tono);

    return Dom.crear('section', {
      clase: ['aviso', 'aviso--neutro'],
      estilos: { background: colores.contenedor },
      hijos: [
        Piezas.crearPildora(vm.metadatos),
        Dom.crear('p', {
          clase: 'aviso__texto',
          texto: vm.metadatos.mensaje,
          estilos: { color: colores.sobreContenedor }
        })
      ]
    });
  }

  /* ---------- Actividad ---------- */

  function crearSeccionActividad(vm) {
    return Dom.crear('section', {
      clase: 'vista__actividad',
      hijos: [
        Piezas.crearTituloSeccion('Actividad reciente'),
        Piezas.crearActividad(vm.historial)
      ]
    });
  }

  /* ---------- Pantalla completa ---------- */

  /**
   * Construye la pantalla.
   * @param {Object} vm — modelo de vista armado por app.js
   * @returns {HTMLElement}
   */
  function crear(vm) {
    return Dom.crear('div', {
      clase: 'tarjeta',
      hijos: [
        crearBarra(vm),
        crearCabecera(vm),
        Dom.crear('div', {
          clase: 'vista__stepper',
          hijos: [Stepper.crear(vm.etapas, {
            orientacion: vm.orientacionStepper,
            alSeleccionarEtapa: vm.alSeleccionarEtapa
          })]
        }),
        Dom.crear('div', {
          clase: 'vista__cuerpo',
          hijos: [
            Dom.crear('div', {
              hijos: [
                vm.requiereAccion ? crearPanelObservado(vm) : crearPanelInformativo(vm),
                crearSeccionActividad(vm)
              ]
            }),
            Dom.crear('aside', {
              hijos: [Piezas.crearDatos(vm.datos, { titulo: 'Datos del trámite' })]
            })
          ]
        })
      ]
    });
  }

  return { crear: crear };
})();
