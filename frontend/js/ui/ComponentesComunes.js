/* ============================================================
   ComponentesComunes.js — Piezas compartidas por las 3 propuestas
   CAPA DE UI. Cada función devuelve un nodo; ninguna decide reglas.
   ============================================================ */

window.UI = window.UI || {};

window.UI.ComponentesComunes = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var PaletaTonos = window.UI.PaletaTonos;
  var CalculadoraPlazos = window.Dominio.CalculadoraPlazos;
  var TONOS = window.Dominio.EstadosExpediente.TONOS;

  /* ---------- Píldora de estado ---------- */

  /**
   * @param {{palabra: string, tono: string}} metadatos
   * @returns {HTMLElement}
   */
  function crearPildora(metadatos) {
    var colores = PaletaTonos.paraTono(metadatos.tono);

    return Dom.crear('span', {
      clase: 'pildora',
      estilos: { background: colores.contenedor, color: colores.sobreContenedor },
      hijos: [
        Dom.crear('span', {
          clase: 'pildora__punto',
          estilos: { background: colores.base },
          atributos: { 'aria-hidden': 'true' }
        }),
        Dom.crear('span', { texto: metadatos.palabra })
      ]
    });
  }

  /* ---------- Selector de estado (simulador) ---------- */

  /**
   * @param {Array<{estado: string, etiqueta: string}>} opciones
   * @param {string} estadoActual
   * @param {Function} alCambiar — recibe el estado elegido
   * @returns {HTMLElement}
   */
  function crearSelector(opciones, estadoActual, alCambiar) {
    var botones = opciones.map(function (opcion) {
      var boton = Dom.crear('button', {
        clase: 'selector__boton',
        texto: opcion.etiqueta,
        atributos: {
          type: 'button',
          'aria-pressed': String(opcion.estado === estadoActual)
        }
      });
      boton.addEventListener('click', function () { alCambiar(opcion.estado); });
      return boton;
    });

    return Dom.crear('div', {
      clase: 'selector',
      atributos: { role: 'group', 'aria-label': 'Simular estado del expediente' },
      hijos: botones
    });
  }

  /* ---------- Marcas del plazo ---------- */

  function crearMarcasDePlazo(diasRestantes) {
    var color = PaletaTonos.paraUrgencia(CalculadoraPlazos.evaluarUrgencia(diasRestantes));

    var marcas = CalculadoraPlazos.construirMarcasDePlazo(diasRestantes).map(function (marca) {
      return Dom.crear('span', {
        clase: 'contador__pip',
        estilos: marca.consumido
          ? {}
          : { background: color, 'border-color': color }
      });
    });

    return Dom.crear('div', {
      clase: 'contador__pips',
      atributos: { 'aria-hidden': 'true' },
      hijos: marcas
    });
  }

  /* ---------- Contador de plazo (variante fila) ---------- */

  /**
   * @param {number} diasRestantes
   * @param {string} fechaVencimiento — ya formateada
   * @param {{conPlazoMaximo?: boolean}} [config]
   * @returns {HTMLElement}
   */
  function crearContador(diasRestantes, fechaVencimiento, config) {
    var opciones = config || {};
    var color = PaletaTonos.paraUrgencia(CalculadoraPlazos.evaluarUrgencia(diasRestantes));

    var nota = opciones.conPlazoMaximo
      ? 'Plazo máximo: ' + CalculadoraPlazos.PLAZO_SUBSANACION_DIAS_HABILES +
        ' días · vence el ' + fechaVencimiento
      : 'Vence el ' + fechaVencimiento;

    return Dom.crear('div', {
      clase: 'contador',
      hijos: [
        Dom.crear('div', {
          clase: 'contador__numero',
          texto: String(diasRestantes),
          estilos: { color: color }
        }),
        Dom.crear('div', {
          clase: 'contador__cuerpo',
          hijos: [
            Dom.crear('div', {
              clase: 'contador__leyenda',
              texto: opciones.leyenda || 'días hábiles restantes para subsanar'
            }),
            crearMarcasDePlazo(diasRestantes),
            Dom.crear('div', { clase: 'contador__nota', texto: nota })
          ]
        })
      ]
    });
  }

  /* ---------- Lista de observaciones ---------- */

  /**
   * @param {Array<{numero: number, texto: string}>} observaciones
   * @returns {HTMLElement}
   */
  function crearListaObservaciones(observaciones) {
    var filas = observaciones.map(function (observacion) {
      return Dom.crear('li', {
        clase: 'observacion',
        hijos: [
          Dom.crear('span', { clase: 'observacion__numero', texto: String(observacion.numero) }),
          Dom.crear('span', { clase: 'observacion__texto', texto: observacion.texto })
        ]
      });
    });

    return Dom.crear('ul', {
      clase: 'observaciones__lista',
      estilos: { 'list-style': 'none', margin: '0', padding: '0' },
      hijos: filas
    });
  }

  function crearTituloObservaciones() {
    return Dom.crear('div', { clase: 'observaciones__titulo', texto: 'Observaciones a subsanar' });
  }

  /* ---------- Actividad reciente ---------- */

  function crearActividad(historial) {
    var filas = historial.map(function (evento) {
      var colores = PaletaTonos.paraTono(evento.tono);
      var esNeutro = evento.tono === TONOS.NEUTRO;

      var punto = Dom.crear('span', {
        clase: 'actividad__punto',
        estilos: {
          background: esNeutro ? colores.contenedor : colores.base,
          border: '2px solid ' + colores.base
        },
        atributos: { 'aria-hidden': 'true' }
      });

      var texto = Dom.crear('div', {
        clase: 'actividad__texto',
        texto: evento.texto,
        estilos: {
          color: esNeutro ? 'var(--md-on-surface-variant)' : 'var(--md-on-surface)',
          'font-weight': evento.destacado ? 'var(--weight-medium)' : 'var(--weight-regular)'
        }
      });

      var fecha = Dom.crear('div', {
        clase: 'actividad__fecha',
        texto: evento.fecha + ' · ' + evento.anio
      });

      return Dom.crear('li', {
        clase: 'actividad',
        hijos: [punto, Dom.crear('div', { hijos: [texto, fecha] })]
      });
    });

    return Dom.crear('ul', {
      estilos: { 'list-style': 'none', margin: '0', padding: '0' },
      hijos: filas
    });
  }

  /* ---------- Datos del trámite ---------- */

  /**
   * @param {Array<{clave: string, valor: string}>} datos
   * @param {{titulo?: string}} [config]
   * @returns {HTMLElement}
   */
  function crearDatos(datos, config) {
    var opciones = config || {};

    var filas = datos.map(function (dato) {
      return Dom.crear('div', {
        clase: 'datos__fila',
        hijos: [
          Dom.crear('span', { clase: 'datos__clave', texto: dato.clave }),
          Dom.crear('span', { clase: 'datos__valor', texto: dato.valor })
        ]
      });
    });

    return Dom.crear('div', {
      clase: 'datos',
      hijos: [
        opciones.titulo ? crearTituloSeccion(opciones.titulo) : null
      ].concat(filas)
    });
  }

  /* ---------- Título de sección ---------- */

  function crearTituloSeccion(texto) {
    return Dom.crear('h3', { clase: 'seccion__titulo', texto: texto });
  }

  /* ---------- Botón de subsanación ---------- */

  /**
   * @param {{ancho?: boolean}} [config]
   * @param {Function} alPulsar
   * @returns {HTMLElement}
   */
  function crearBotonSubsanar(config, alPulsar) {
    var opciones = config || {};
    var boton = Dom.crear('button', {
      clase: ['boton', 'boton--advertencia', opciones.ancho ? 'boton--ancho' : null],
      texto: 'Subir subsanación',
      atributos: { type: 'button' }
    });
    boton.addEventListener('click', function () { alPulsar(boton); });
    return boton;
  }

  return {
    crearPildora: crearPildora,
    crearSelector: crearSelector,
    crearMarcasDePlazo: crearMarcasDePlazo,
    crearContador: crearContador,
    crearListaObservaciones: crearListaObservaciones,
    crearTituloObservaciones: crearTituloObservaciones,
    crearActividad: crearActividad,
    crearDatos: crearDatos,
    crearTituloSeccion: crearTituloSeccion,
    crearBotonSubsanar: crearBotonSubsanar
  };
})();
