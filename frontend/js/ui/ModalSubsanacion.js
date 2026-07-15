/* ============================================================
   ModalSubsanacion.js — Diálogo de carga de subsanación
   CAPA DE UI. Cubre las directrices 3 y 4:
   apertura/cierre, arrastrar y soltar, alertas de error,
   estado de carga y bloqueo de la acción si el dominio la rechaza.

   No decide ninguna regla: delega en ValidadorSubsanacion.
   ============================================================ */

window.UI = window.UI || {};

window.UI.ModalSubsanacion = (function () {
  'use strict';

  var Dom = window.UI.Dom;
  var Notificaciones = window.UI.Notificaciones;
  var Validador = window.Dominio.ValidadorSubsanacion;
  var Repositorio = window.Dominio.RepositorioMock;

  var TEXTO_ZONA_VACIA = 'Arrastra tu archivo aquí o pulsa para elegirlo';

  var elementos = {};
  var contextoActual = null;
  var archivoElegido = null;
  var disparador = null;
  var enviando = false;

  /* ---------- Consulta y pintado de errores ---------- */

  function mostrarErrores(errores) {
    if (!errores.length) {
      elementos.error.hidden = true;
      elementos.zona.dataset.invalido = 'false';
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
    elementos.zona.dataset.invalido = 'true';
  }

  function limpiarErrores() {
    mostrarErrores([]);
  }

  /* ---------- Archivo elegido ---------- */

  function pintarArchivoElegido() {
    if (!archivoElegido) {
      elementos.nombreArchivo.hidden = true;
      elementos.textoZona.textContent = TEXTO_ZONA_VACIA;
      return;
    }
    elementos.nombreArchivo.hidden = false;
    elementos.nombreArchivo.textContent =
      archivoElegido.name + ' · ' + Validador.formatearTamano(archivoElegido.size);
    elementos.textoZona.textContent = 'Pulsa para elegir otro archivo';
  }

  /** Valida apenas se elige el archivo: prevención temprana de errores. */
  function tomarArchivo(archivo) {
    archivoElegido = archivo || null;
    pintarArchivoElegido();
    mostrarErrores(Validador.validarArchivo(archivoElegido));
  }

  /* ---------- Estado de carga ---------- */

  function activarCarga(activo) {
    enviando = activo;
    elementos.enviar.disabled = activo;
    elementos.cancelar.disabled = activo;

    Dom.reemplazar(elementos.enviar, activo
      ? [Dom.crear('span', { clase: 'spinner' }), Dom.crear('span', { texto: 'Enviando…' })]
      : [Dom.crear('span', { texto: 'Enviar subsanación' })]);
  }

  /* ---------- Envío ---------- */

  function alEnviar() {
    if (enviando) return;

    var resultado = Validador.validar(archivoElegido, contextoActual);
    if (!resultado.valido) {
      mostrarErrores(resultado.errores);
      Notificaciones.mostrar('Revisa los errores del formulario.', Notificaciones.TIPOS.ERROR);
      return;
    }

    limpiarErrores();
    activarCarga(true);

    Repositorio.enviarSubsanacion(archivoElegido)
      .then(function (respuesta) {
        Notificaciones.mostrar(
          'Subsanación enviada. Cargo N° ' + respuesta.numeroDeCargo,
          Notificaciones.TIPOS.EXITO
        );
        cerrar();
      })
      .catch(function (error) {
        mostrarErrores([{ codigo: 'servidor', mensaje: error.message }]);
        Notificaciones.mostrar('No se pudo enviar la subsanación.', Notificaciones.TIPOS.ERROR);
      })
      .finally(function () {
        activarCarga(false);
      });
  }

  /* ---------- Apertura y cierre ---------- */

  /**
   * Abre el diálogo para un contexto de trámite dado.
   * @param {{estado: string, diasRestantes: number}} contexto
   * @param {HTMLElement} [elementoDisparador] — recibe el foco al cerrar
   */
  function abrir(contexto, elementoDisparador) {
    contextoActual = contexto;
    disparador = elementoDisparador || null;
    archivoElegido = null;
    elementos.entrada.value = '';

    pintarArchivoElegido();
    // Se valida el contexto al abrir: si el plazo venció, el aviso ya está visible.
    mostrarErrores(Validador.validarContexto(contexto));

    elementos.modal.dataset.abierto = 'true';
    document.body.style.overflow = 'hidden';
    elementos.enviar.focus();
  }

  function cerrar() {
    elementos.modal.dataset.abierto = 'false';
    document.body.style.overflow = '';
    limpiarErrores();
    if (disparador) disparador.focus();
  }

  function estaAbierto() {
    return elementos.modal.dataset.abierto === 'true';
  }

  /* ---------- Cableado ---------- */

  function conectarArrastre() {
    ['dragenter', 'dragover'].forEach(function (evento) {
      elementos.zona.addEventListener(evento, function (e) {
        e.preventDefault();
        elementos.zona.dataset.arrastrando = 'true';
      });
    });

    ['dragleave', 'drop'].forEach(function (evento) {
      elementos.zona.addEventListener(evento, function (e) {
        e.preventDefault();
        elementos.zona.dataset.arrastrando = 'false';
      });
    });

    elementos.zona.addEventListener('drop', function (e) {
      var archivos = e.dataTransfer && e.dataTransfer.files;
      if (archivos && archivos.length) tomarArchivo(archivos[0]);
    });
  }

  /**
   * Localiza los nodos del diálogo y engancha los eventos.
   * @param {HTMLElement} raiz — el elemento .modal
   */
  function inicializar(raiz) {
    elementos = {
      modal: raiz,
      caja: raiz.querySelector('[data-rol="caja"]'),
      zona: raiz.querySelector('[data-rol="zona-archivo"]'),
      entrada: raiz.querySelector('[data-rol="entrada-archivo"]'),
      nombreArchivo: raiz.querySelector('[data-rol="nombre-archivo"]'),
      textoZona: raiz.querySelector('[data-rol="texto-zona"]'),
      error: raiz.querySelector('[data-rol="error"]'),
      enviar: raiz.querySelector('[data-rol="enviar"]'),
      cancelar: raiz.querySelector('[data-rol="cancelar"]')
    };

    elementos.zona.addEventListener('click', function () { elementos.entrada.click(); });
    elementos.entrada.addEventListener('change', function (e) { tomarArchivo(e.target.files[0]); });
    elementos.enviar.addEventListener('click', alEnviar);
    elementos.cancelar.addEventListener('click', cerrar);

    // Clic fuera de la caja cierra el diálogo.
    elementos.modal.addEventListener('click', function (e) {
      if (e.target === elementos.modal && !enviando) cerrar();
    });

    // Escape cierra el diálogo.
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && estaAbierto() && !enviando) cerrar();
    });

    conectarArrastre();
  }

  return {
    inicializar: inicializar,
    abrir: abrir,
    cerrar: cerrar
  };
})();
