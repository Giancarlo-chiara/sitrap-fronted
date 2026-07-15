/* ============================================================
   VistaBandeja.js — Bandeja de la Comisión Evaluadora
   CAPA DE UI: recibe la bandeja ya priorizada por el dominio
   y la pinta. No ordena, no clasifica, no decide urgencias.
   ============================================================ */

window.UI = window.UI || {};

window.UI.VistaBandeja = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var PaletaTonos = window.UI.PaletaTonos;
  var TONOS = window.Dominio.Tonos.TONOS;

  var COLUMNAS = ['Prioridad', 'Estudiante / Expediente', 'Empresa', 'Días restantes', 'Acción'];

  /* ---------- Indicadores ---------- */

  function crearMarca(tono) {
    return Dom.crear('span', {
      clase: 'marca',
      estilos: { background: PaletaTonos.paraTono(tono).base },
      atributos: { 'aria-hidden': 'true' }
    });
  }

  function crearIndicador(indicador) {
    var colores = PaletaTonos.paraTono(indicador.tono);
    var colorValor = indicador.valorNeutro ? 'var(--md-on-surface)' : colores.base;

    return Dom.crear('div', {
      clase: 'indicador',
      hijos: [
        Dom.crear('div', {
          clase: 'indicador__cabecera',
          hijos: [
            crearMarca(indicador.tono),
            Dom.crear('span', { clase: 'indicador__etiqueta', texto: indicador.etiqueta })
          ]
        }),
        Dom.crear('div', {
          clase: 'indicador__valor',
          texto: indicador.valor,
          estilos: { color: colorValor }
        })
      ]
    });
  }

  function crearIndicadores(indicadores) {
    return Dom.crear('section', {
      clase: 'indicadores',
      atributos: { 'aria-label': 'Resumen de la bandeja' },
      hijos: indicadores.map(crearIndicador)
    });
  }

  /* ---------- Leyenda ---------- */

  function crearLeyenda(leyenda) {
    return Dom.crear('div', {
      clase: 'leyenda',
      hijos: leyenda.map(function (item) {
        return Dom.crear('span', {
          clase: 'leyenda__item',
          hijos: [crearMarca(item.tono), Dom.crear('span', { texto: item.etiqueta })]
        });
      })
    });
  }

  /* ---------- Filas ---------- */

  function estilosDePrioridad(fila) {
    if (fila.tono === TONOS.URGENTE) {
      return { background: 'var(--md-urgente)', color: '#fff' };
    }
    if (fila.tono === TONOS.ADVERTENCIA) {
      return {
        background: 'var(--md-warning-container)',
        color: 'var(--md-on-warning-container)'
      };
    }
    return {
      background: 'var(--md-surface-container)',
      color: 'var(--md-on-surface-variant)'
    };
  }

  function crearPlazo(fila) {
    var colores = PaletaTonos.paraTono(fila.tono);

    return Dom.crear('div', {
      clase: 'fila__plazo',
      hijos: [
        Dom.crear('span', {
          clase: 'plazo__pildora',
          texto: fila.etiquetaDias,
          estilos: { background: colores.contenedor, color: colores.sobreContenedor }
        }),
        Dom.crear('div', {
          clase: 'plazo__riel',
          atributos: {
            role: 'progressbar',
            'aria-valuenow': String(fila.plazoConsumido),
            'aria-valuemin': '0',
            'aria-valuemax': '100',
            'aria-label': 'Plazo legal consumido'
          },
          hijos: [
            Dom.crear('div', {
              clase: 'plazo__barra',
              estilos: { width: fila.plazoConsumido + '%', background: colores.base }
            })
          ]
        })
      ]
    });
  }

  function crearAccion(fila, alDictaminar) {
    var boton = Dom.crear('button', {
      clase: ['boton', 'boton--fila', fila.esUrgente ? 'boton--fila-urgente' : 'boton--primario'],
      texto: fila.etiquetaAccion,
      atributos: {
        type: 'button',
        'aria-label': fila.etiquetaAccion + ' el expediente de ' + fila.nombre
      }
    });
    boton.addEventListener('click', function () { alDictaminar(fila, boton); });

    return Dom.crear('div', { clase: 'fila__accion', hijos: [boton] });
  }

  function crearFila(fila, alDictaminar) {
    return Dom.crear('div', {
      clase: 'fila',
      atributos: { 'data-urgente': String(fila.esUrgente), role: 'row' },
      hijos: [
        Dom.crear('div', {
          clase: 'fila__col-prioridad',
          hijos: [
            Dom.crear('span', {
              clase: 'fila__prioridad',
              texto: String(fila.posicion),
              estilos: estilosDePrioridad(fila)
            })
          ]
        }),
        Dom.crear('div', {
          clase: 'fila__estudiante',
          hijos: [
            Dom.crear('div', { clase: 'fila__nombre', texto: fila.nombre }),
            Dom.crear('div', { clase: 'fila__codigo', texto: fila.codigo })
          ]
        }),
        Dom.crear('div', { clase: 'fila__empresa', texto: fila.empresa }),
        crearPlazo(fila),
        crearAccion(fila, alDictaminar)
      ]
    });
  }

  /* ---------- Tabla ---------- */

  function crearEncabezados() {
    return Dom.crear('div', {
      clase: 'tabla__encabezados',
      atributos: { role: 'row' },
      hijos: COLUMNAS.map(function (columna) {
        return Dom.crear('div', { texto: columna, atributos: { role: 'columnheader' } });
      })
    });
  }

  /** Mensaje cuando ya no queda nada por dictaminar. */
  function crearBandejaVacia() {
    return Dom.crear('div', {
      estilos: { padding: '48px 24px', 'text-align': 'center', color: 'var(--md-on-surface-variant)' },
      hijos: [
        Dom.crear('div', { texto: '✓', estilos: { 'font-size': '32px', color: 'var(--md-success)' } }),
        Dom.crear('p', {
          texto: 'No quedan expedientes pendientes de dictamen.',
          estilos: { 'margin-top': '8px', 'font-weight': 'var(--weight-medium)' }
        })
      ]
    });
  }

  function crearTabla(vm) {
    var cuerpo = vm.filas.length
      ? vm.filas.map(function (fila) { return crearFila(fila, vm.alDictaminar); })
      : [crearBandejaVacia()];

    return Dom.crear('section', {
      clase: 'tabla',
      atributos: { role: 'table', 'aria-label': 'Expedientes asignados' },
      hijos: [
        Dom.crear('div', {
          clase: 'tabla__cabecera',
          hijos: [
            Dom.crear('h2', { clase: 'tabla__titulo', texto: 'Expedientes asignados' }),
            crearLeyenda(vm.leyenda)
          ]
        }),
        crearEncabezados()
      ].concat(cuerpo)
    });
  }

  /**
   * Construye el contenido de la bandeja.
   * @param {Object} vm — modelo de vista armado por bandeja.js
   * @returns {HTMLElement}
   */
  function crear(vm) {
    return Dom.crear('div', {
      clase: 'bandeja__contenido',
      hijos: [crearIndicadores(vm.indicadores), crearTabla(vm)]
    });
  }

  return { crear: crear };
})();
