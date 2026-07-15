/* ============================================================
   Stepper.js — Línea de tiempo de etapas (horizontal o vertical)
   CAPA DE UI: recibe etapas ya calculadas por el dominio y las pinta.
   ============================================================ */

window.UI = window.UI || {};

window.UI.Stepper = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var PaletaTonos = window.UI.PaletaTonos;
  var SITUACIONES = window.Dominio.EstadosExpediente.SITUACIONES;

  var ORIENTACIONES = {
    HORIZONTAL: 'horizontal',
    VERTICAL: 'vertical'
  };

  /** Halo suave alrededor de la etapa actual. */
  function construirHalo(color) {
    return '0 0 0 5px color-mix(in srgb, ' + color + ' 16%, transparent)';
  }

  function estilosDelPunto(etapa) {
    var colores = PaletaTonos.paraTono(etapa.tono);

    if (etapa.situacion === SITUACIONES.PENDIENTE) {
      return {
        background: 'var(--md-surface)',
        border: '2px solid var(--md-outline-variant)',
        color: 'var(--md-on-surface-variant)'
      };
    }

    var estilos = {
      background: colores.base,
      border: '2px solid ' + colores.base,
      color: '#fff'
    };

    if (etapa.situacion === SITUACIONES.ACTUAL) {
      estilos['box-shadow'] = construirHalo(colores.base);
    }
    return estilos;
  }

  function crearPunto(etapa) {
    return Dom.crear('span', {
      clase: 'stepper__punto',
      texto: etapa.simbolo,
      estilos: estilosDelPunto(etapa),
      atributos: { 'aria-hidden': 'true' }
    });
  }

  function crearEtiqueta(etapa) {
    var color = etapa.situacion === SITUACIONES.PENDIENTE
      ? 'var(--md-on-surface-variant)'
      : 'var(--md-on-surface)';

    return Dom.crear('span', {
      clase: 'stepper__etiqueta',
      texto: etapa.etiqueta,
      estilos: { color: color }
    });
  }

  function crearSubtitulo(etapa) {
    return Dom.crear('span', { clase: 'stepper__sub', texto: etapa.sub });
  }

  function crearConector(etapa) {
    return Dom.crear('span', {
      clase: 'stepper__conector',
      estilos: { background: PaletaTonos.paraTono(etapa.tonoConector).base },
      atributos: { 'aria-hidden': 'true' }
    });
  }

  /** Texto que lee un lector de pantalla para cada etapa. */
  function describirParaLectores(etapa) {
    var situacion = {
      completada: 'etapa completada',
      actual: 'etapa actual',
      pendiente: 'etapa pendiente'
    }[etapa.situacion];
    return etapa.etiqueta + ', ' + etapa.sub + ', ' + situacion;
  }

  function crearPaso(etapa, indice, alSeleccionar) {
    var esInteractivo = typeof alSeleccionar === 'function';
    var contenido = [
      crearPunto(etapa),
      crearEtiqueta(etapa),
      crearSubtitulo(etapa),
      Dom.crear('span', { clase: 'sr-only', texto: describirParaLectores(etapa) })
    ];

    var paso = Dom.crear(esInteractivo ? 'button' : 'div', {
      clase: 'stepper__paso',
      hijos: contenido,
      atributos: esInteractivo
        ? { type: 'button', 'aria-current': etapa.situacion === SITUACIONES.ACTUAL ? 'step' : 'false' }
        : {}
    });

    if (esInteractivo) {
      paso.addEventListener('click', function () { alSeleccionar(indice); });
    }
    return paso;
  }

  function crearHorizontal(etapas, alSeleccionar) {
    var contenedor = Dom.crear('div', { clase: 'stepper' });

    etapas.forEach(function (etapa, indice) {
      contenedor.appendChild(crearPaso(etapa, indice, alSeleccionar));
      if (etapa.tieneConector) contenedor.appendChild(crearConector(etapa));
    });
    return contenedor;
  }

  function crearVertical(etapas, alSeleccionar) {
    var contenedor = Dom.crear('div', { clase: ['stepper', 'stepper--vertical'] });

    etapas.forEach(function (etapa, indice) {
      var carril = Dom.crear('div', {
        clase: 'stepper__carril',
        hijos: [crearPunto(etapa), etapa.tieneConector ? crearConector(etapa) : null]
      });

      var texto = Dom.crear('div', {
        clase: 'stepper__texto',
        hijos: [
          crearEtiqueta(etapa),
          crearSubtitulo(etapa),
          Dom.crear('span', { clase: 'sr-only', texto: describirParaLectores(etapa) })
        ]
      });

      var fila = Dom.crear('div', { clase: 'stepper__fila', hijos: [carril, texto] });

      if (typeof alSeleccionar === 'function') {
        fila.addEventListener('click', function () { alSeleccionar(indice); });
        fila.style.cursor = 'pointer';
      }
      contenedor.appendChild(fila);
    });
    return contenedor;
  }

  /**
   * Construye el stepper.
   * @param {Array<Object>} etapas — resultado de EstadosExpediente.construirLineaDeTiempo
   * @param {{orientacion?: string, alSeleccionarEtapa?: Function}} [opciones]
   * @returns {HTMLElement}
   */
  function crear(etapas, opciones) {
    var config = opciones || {};
    var esVertical = config.orientacion === ORIENTACIONES.VERTICAL;
    var nodo = esVertical
      ? crearVertical(etapas, config.alSeleccionarEtapa)
      : crearHorizontal(etapas, config.alSeleccionarEtapa);

    nodo.setAttribute('role', 'list');
    nodo.setAttribute('aria-label', 'Etapas del trámite');
    return nodo;
  }

  return {
    ORIENTACIONES: ORIENTACIONES,
    crear: crear
  };
})();
