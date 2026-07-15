/* ============================================================
   ModalDictamen.js — Diálogo "Dictamen Rápido"
   CAPA DE UI. Cubre las directrices 3 y 4:
   apertura/cierre, alternancia de campos según el veredicto,
   alertas de error, estado de carga y bloqueo del envío.

   No decide ninguna regla: delega en ValidadorDictamen.
   ============================================================ */

window.UI = window.UI || {};

window.UI.ModalDictamen = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var Notificaciones = window.UI.Notificaciones;
  var PaletaTonos = window.UI.PaletaTonos;
  var Validador = window.Dominio.ValidadorDictamen;
  var Repositorio = window.Dominio.RepositorioMock;

  var VEREDICTOS = Validador.VEREDICTOS;

  var BOTONES_EDITOR = [
    { etiqueta: 'B', estilo: { 'font-weight': 'var(--weight-bold)' } },
    { etiqueta: 'i', estilo: { 'font-style': 'italic' } },
    { etiqueta: 'U', estilo: { 'text-decoration': 'underline' } },
    { etiqueta: '•', estilo: {} },
    { etiqueta: '1.', estilo: {} }
  ];

  var elementos = {};
  var expedienteActual = null;
  var dictamen = { veredicto: null, nota: 14, correcciones: '' };
  var disparador = null;
  var enviando = false;
  var alDictaminado = null;

  /* ---------- Errores ---------- */

  function mostrarErrores(errores) {
    if (!errores.length) {
      elementos.error.hidden = true;
      return;
    }
    Dom.reemplazar(elementos.error, [
      Dom.crear('span', { texto: '!', atributos: { 'aria-hidden': 'true' } }),
      Dom.crear('span', {
        hijos: errores.map(function (error) {
          return Dom.crear('div', { texto: error.mensaje });
        })
      })
    ]);
    elementos.error.hidden = false;
  }

  /* ---------- Campo: nota (veredicto Aprobado) ---------- */

  function crearPasoDeNota(etiqueta, delta, deshabilitado) {
    var boton = Dom.crear('button', {
      clase: 'nota__paso',
      texto: etiqueta,
      atributos: {
        type: 'button',
        'aria-label': delta > 0 ? 'Subir la nota' : 'Bajar la nota'
      }
    });
    boton.disabled = deshabilitado;
    boton.addEventListener('click', function () { ajustarNota(delta); });
    return boton;
  }

  function crearCampoDeNota() {
    var nota = Validador.normalizarNota(dictamen.nota);
    var color = Validador.esAprobatoria(nota) ? 'var(--md-success)' : 'var(--md-urgente)';

    return Dom.crear('div', {
      clase: 'detalle',
      hijos: [
        Dom.crear('label', {
          clase: 'detalle__etiqueta',
          texto: 'Nota final (' + Validador.NOTA_MINIMA + ' – ' + Validador.NOTA_MAXIMA + ')'
        }),
        Dom.crear('div', {
          clase: 'nota',
          hijos: [
            Dom.crear('div', {
              clase: 'nota__control',
              hijos: [
                crearPasoDeNota('−', -1, nota <= Validador.NOTA_MINIMA),
                Dom.crear('div', {
                  clase: 'nota__valor',
                  texto: String(nota),
                  estilos: { color: color },
                  atributos: { 'aria-live': 'polite' }
                }),
                crearPasoDeNota('+', 1, nota >= Validador.NOTA_MAXIMA)
              ]
            }),
            Dom.crear('div', {
              clase: 'nota__leyenda',
              hijos: [
                Dom.crear('span', { texto: 'Nota mínima aprobatoria: ' }),
                Dom.crear('strong', {
                  texto: String(Validador.NOTA_MINIMA_APROBATORIA),
                  estilos: { 'font-weight': 'var(--weight-medium)' }
                })
              ]
            })
          ]
        })
      ]
    });
  }

  /* ---------- Campo: correcciones (veredicto Observado) ---------- */

  function crearCampoDeCorrecciones() {
    var area = Dom.crear('textarea', {
      clase: 'editor__texto',
      atributos: {
        placeholder: 'Detalla las observaciones que el estudiante debe corregir…',
        'aria-label': 'Correcciones a subsanar'
      }
    });
    area.value = dictamen.correcciones;
    area.addEventListener('input', function (e) {
      dictamen.correcciones = e.target.value;
    });

    var barra = Dom.crear('div', {
      clase: 'editor__barra',
      atributos: { 'aria-hidden': 'true' },
      hijos: BOTONES_EDITOR.map(function (boton) {
        return Dom.crear('button', {
          clase: 'editor__boton',
          texto: boton.etiqueta,
          estilos: boton.estilo,
          atributos: { type: 'button', tabindex: '-1' }
        });
      })
    });

    return Dom.crear('div', {
      clase: 'detalle',
      hijos: [
        Dom.crear('label', { clase: 'detalle__etiqueta', texto: 'Correcciones a subsanar' }),
        Dom.crear('div', { clase: 'editor', hijos: [barra, area] }),
        Dom.crear('div', {
          clase: 'detalle__ayuda',
          texto: 'El estudiante tendrá ' +
            window.Dominio.CalculadoraPlazos.PLAZO_SUBSANACION_DIAS_HABILES +
            ' días hábiles para subsanar tras el envío.'
        })
      ]
    });
  }

  /* ---------- Pintado del cuerpo variable ---------- */

  function pintarDetalle() {
    if (dictamen.veredicto === VEREDICTOS.APROBADO) {
      Dom.reemplazar(elementos.detalle, crearCampoDeNota());
    } else if (dictamen.veredicto === VEREDICTOS.OBSERVADO) {
      Dom.reemplazar(elementos.detalle, crearCampoDeCorrecciones());
    } else {
      Dom.vaciar(elementos.detalle);
    }
  }

  function pintarOpciones() {
    elementos.opcionAprobado.setAttribute('aria-pressed', String(dictamen.veredicto === VEREDICTOS.APROBADO));
    elementos.opcionObservado.setAttribute('aria-pressed', String(dictamen.veredicto === VEREDICTOS.OBSERVADO));
  }

  function pintarBotonDeEnvio() {
    elementos.enviar.disabled = enviando || !Validador.tieneVeredicto(dictamen);
    if (!enviando) {
      elementos.enviar.textContent = Validador.describirAccionDeEnvio(dictamen.veredicto);
    }
  }

  function pintar() {
    pintarOpciones();
    pintarDetalle();
    pintarBotonDeEnvio();
  }

  /* ---------- Acciones ---------- */

  function elegirVeredicto(veredicto) {
    dictamen.veredicto = veredicto;
    mostrarErrores([]);
    pintar();
  }

  function ajustarNota(delta) {
    dictamen.nota = Validador.normalizarNota(dictamen.nota + delta);
    mostrarErrores([]);
    pintarDetalle();
  }

  function activarCarga(activo) {
    enviando = activo;
    elementos.cancelar.disabled = activo;
    elementos.enviar.disabled = activo;

    if (activo) {
      Dom.reemplazar(elementos.enviar, [
        Dom.crear('span', { clase: 'spinner' }),
        Dom.crear('span', { texto: 'Registrando…' })
      ]);
    } else {
      pintarBotonDeEnvio();
    }
  }

  function alEnviar() {
    if (enviando) return;

    var resultado = Validador.validar(dictamen);
    if (!resultado.valido) {
      mostrarErrores(resultado.errores);
      Notificaciones.mostrar('Revisa el dictamen antes de registrarlo.', Notificaciones.TIPOS.ERROR);
      return;
    }

    mostrarErrores([]);
    activarCarga(true);

    Repositorio.enviarDictamen(expedienteActual.id, dictamen)
      .then(function (respuesta) {
        Notificaciones.mostrar(
          'Dictamen registrado. Acta N° ' + respuesta.numeroDeActa,
          Notificaciones.TIPOS.EXITO
        );
        cerrar();
        if (alDictaminado) alDictaminado();
      })
      .catch(function (error) {
        mostrarErrores([{ codigo: 'servidor', mensaje: error.message }]);
        Notificaciones.mostrar('No se pudo registrar el dictamen.', Notificaciones.TIPOS.ERROR);
      })
      .finally(function () {
        activarCarga(false);
      });
  }

  /* ---------- Apertura y cierre ---------- */

  function pintarCabecera() {
    var colores = PaletaTonos.paraTono(expedienteActual.tono);

    elementos.estudiante.textContent = expedienteActual.nombre;
    elementos.meta.textContent = expedienteActual.codigo + ' · ' + expedienteActual.empresa;

    Dom.reemplazar(elementos.plazo, Dom.crear('span', {
      clase: 'plazo__pildora',
      texto: expedienteActual.diasRestantes + ' días hábiles para el límite legal',
      estilos: { background: colores.contenedor, color: colores.sobreContenedor }
    }));
  }

  /**
   * Abre el diálogo para un expediente de la bandeja.
   * @param {Object} expediente — fila construida por EvaluacionComision
   * @param {HTMLElement} [elementoDisparador] — recibe el foco al cerrar
   */
  function abrir(expediente, elementoDisparador) {
    expedienteActual = expediente;
    disparador = elementoDisparador || null;
    dictamen = { veredicto: null, nota: 14, correcciones: '' };

    pintarCabecera();
    mostrarErrores([]);
    pintar();

    elementos.modal.dataset.abierto = 'true';
    document.body.style.overflow = 'hidden';
    elementos.opcionAprobado.focus();
  }

  function cerrar() {
    elementos.modal.dataset.abierto = 'false';
    document.body.style.overflow = '';
    mostrarErrores([]);
    if (disparador && document.body.contains(disparador)) disparador.focus();
  }

  function estaAbierto() {
    return elementos.modal.dataset.abierto === 'true';
  }

  /* ---------- Cableado ---------- */

  /**
   * @param {HTMLElement} raiz — el elemento .modal
   * @param {{alDictaminado?: Function}} [config]
   */
  function inicializar(raiz, config) {
    alDictaminado = (config || {}).alDictaminado || null;

    elementos = {
      modal: raiz,
      estudiante: raiz.querySelector('[data-rol="estudiante"]'),
      meta: raiz.querySelector('[data-rol="meta"]'),
      plazo: raiz.querySelector('[data-rol="plazo"]'),
      opcionAprobado: raiz.querySelector('[data-rol="opcion-aprobado"]'),
      opcionObservado: raiz.querySelector('[data-rol="opcion-observado"]'),
      detalle: raiz.querySelector('[data-rol="detalle"]'),
      error: raiz.querySelector('[data-rol="error"]'),
      enviar: raiz.querySelector('[data-rol="enviar"]'),
      cancelar: raiz.querySelector('[data-rol="cancelar"]'),
      cerrar: raiz.querySelector('[data-rol="cerrar"]')
    };

    elementos.opcionAprobado.addEventListener('click', function () { elegirVeredicto(VEREDICTOS.APROBADO); });
    elementos.opcionObservado.addEventListener('click', function () { elegirVeredicto(VEREDICTOS.OBSERVADO); });
    elementos.enviar.addEventListener('click', alEnviar);
    elementos.cancelar.addEventListener('click', cerrar);
    elementos.cerrar.addEventListener('click', cerrar);

    elementos.modal.addEventListener('click', function (e) {
      if (e.target === elementos.modal && !enviando) cerrar();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && estaAbierto() && !enviando) cerrar();
    });
  }

  return {
    inicializar: inicializar,
    abrir: abrir,
    cerrar: cerrar
  };
})();
