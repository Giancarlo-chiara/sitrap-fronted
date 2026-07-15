# SITRAP · Prototipo Frontend

Prototipo funcional del **Sistema de Trámite de Prácticas Pre-Profesionales** (SITRAP) —
UNAMAD, Escuela Profesional de Ingeniería de Sistemas e Informática.

Implementación en **HTML5 + CSS3 + JavaScript (Vanilla)**, sin dependencias ni compilación.

## Pantallas

| Archivo | Pantalla | Rol |
|---------|----------|-----|
| **`index.html`** | Portal del Estudiante — seguimiento del expediente | Estudiante practicante |
| **`bandeja.html`** | Bandeja de la Comisión Evaluadora | Comisión de Prácticas |

Ambas comparten la misma capa de dominio y los mismos componentes de UI.

---

## Cómo ejecutarlo

**No requiere instalar nada.** No hay `npm install`, ni build, ni servidor obligatorio.

- **Opción 1 — Doble clic:** abre `index.html` (o `bandeja.html`) en cualquier navegador.
- **Opción 2 — GitHub Pages:** `Settings → Pages → Branch: main / root`. Queda publicado en una URL.
- **Opción 3 — Servidor local** (opcional):
  ```bash
  python -m http.server 5500
  # abrir http://localhost:5500/index.html
  #    y http://localhost:5500/bandeja.html
  ```

> La tipografía Roboto se carga desde Google Fonts. Sin conexión, el navegador usa la
> tipografía del sistema y el resto del prototipo funciona igual.

---

## Diseño adaptable

**Portal del Estudiante** (`index.html`)

| Ancho | Comportamiento |
|-------|----------------|
| **> 900 px** | Dashboard: stepper **horizontal** y **panel lateral** con los datos del trámite |
| **≤ 900 px** | El stepper pasa a **línea de tiempo vertical** y las columnas se apilan |
| **≤ 640 px** | La barra superior y el contador se apilan; el botón ocupa todo el ancho |

El punto de quiebre de 900 px está declarado en dos sitios que deben coincidir:
`responsive.css` (`@media (max-width: 900px)`) y `app.js` (`CONSULTA_PANTALLA_ANGOSTA`),
porque el stepper no cambia solo con CSS: se reconstruye.

**Bandeja de la Comisión** (`bandeja.html`)

| Ancho | Comportamiento |
|-------|----------------|
| **> 880 px** | Tabla de 5 columnas |
| **≤ 880 px** | La columna *Empresa* se integra bajo el nombre del estudiante |
| **≤ 640 px** | Cada fila se convierte en una **tarjeta** apilada (sin encabezados de tabla) |

---

## Qué se puede probar

### Portal del Estudiante

1. **Simular estado** — el selector superior (o pulsar una etapa del stepper) recorre los
   5 estados del expediente:
   `Entregado → En Comisión → Observado → Aprobado → En Sustentación`.
   El stepper, la píldora, los colores y el panel se recalculan solos.
2. **Subir subsanación** — el botón aparece solo cuando el expediente está **Observado**.
   Abre un diálogo modal con selección de archivo por clic **o arrastrar y soltar**,
   validación inmediata, **bloqueo del envío** con alerta, **spinner de carga**, aviso
   flotante de resultado y cierre con **Escape** / clic fuera / *Cancelar*.

### Bandeja de la Comisión

3. **Priorización automática** — los expedientes se ordenan por urgencia. Los que están a
   ≤ 3 días hábiles del límite legal (Art. 19) se destacan en rojo y su botón cambia a
   *"Dictaminar ahora"*. La barra muestra el porcentaje del plazo ya consumido.
4. **Dictamen rápido** — el botón *Dictaminar* abre un modal donde:
   - el envío está **bloqueado hasta elegir un veredicto**;
   - *Aprobado* despliega el control de **nota (0–20)**;
   - *Observado* despliega el **detalle de correcciones**;
   - al registrarlo, el expediente **sale de la bandeja** y los indicadores se recalculan.

### Manejo de errores

5. El servidor simulado **falla ~25% de las veces a propósito**
   (`RepositorioMock.PROBABILIDAD_FALLO`). Cuando falla, el modal **no se cierra** y muestra
   el error. Reintenta y verás ambos caminos.

---

## Arquitectura

El proyecto separa **lo que decide** de **lo que pinta**. Es la regla que estructura todo:

```
frontend/
├── index.html                  Portal del Estudiante
├── bandeja.html                Bandeja de la Comisión
├── css/
│   ├── tokens.css              Única fuente de color/tipografía/espaciado
│   ├── base.css                Reset y contenedor de la app
│   ├── componentes.css         Componentes visuales compartidos
│   ├── layout.css              Composición del portal
│   ├── responsive.css          Adaptabilidad del portal
│   └── bandeja.css             Estilos y adaptabilidad de la bandeja
└── js/
    ├── dominio/                🧠 REGLAS DE NEGOCIO — no tocan el DOM
    │   ├── Tonos.js                  Vocabulario semántico compartido
    │   ├── EstadosExpediente.js      Máquina de estados y línea de tiempo
    │   ├── CalculadoraPlazos.js      Días hábiles (Art. 17: 5 días)
    │   ├── EvaluacionComision.js     Priorización de la bandeja (Art. 19: 15 días)
    │   ├── ValidadorSubsanacion.js   Formato, tamaño, plazo y estado
    │   ├── ValidadorDictamen.js      Veredicto, nota y correcciones
    │   ├── FormatoNombre.js          Iniciales y nombre abreviado
    │   └── RepositorioMock.js        Datos simulados y envíos al "servidor"
    ├── ui/                     🎨 INTERFAZ — solo pinta, no decide
    │   ├── Dom.js                    Utilidad para construir nodos
    │   ├── PaletaTonos.js            Traduce tonos del dominio a colores
    │   ├── Stepper.js                Línea de tiempo (horizontal/vertical)
    │   ├── ComponentesComunes.js     Píldora, selector, contador, listas
    │   ├── Notificaciones.js         Avisos flotantes
    │   ├── ModalSubsanacion.js       Diálogo de carga (estudiante)
    │   ├── ModalDictamen.js          Diálogo de dictamen (comisión)
    │   ├── VistaTrazabilidad.js      Composición del portal
    │   └── VistaBandeja.js           Composición de la bandeja
    ├── app.js                  Orquestador del portal
    └── bandeja.js              Orquestador de la bandeja
```

### Principio de Responsabilidad Única

- **`dominio/` nunca toca el DOM.** Es JavaScript puro y testeable. Devuelve información
  *semántica* (`tono: 'advertencia'`), nunca colores ni clases CSS.
- **`ui/` nunca decide reglas.** Recibe datos ya calculados y los pinta.
  `PaletaTonos.js` es el único punto donde un tono se convierte en color.
- **`app.js` no hace ninguna de las dos cosas:** arma el modelo de vista y conecta eventos.

El beneficio es concreto: cuando exista el backend real, **solo cambia `RepositorioMock.js`**.
El resto del sistema no se entera.

### Reglas de negocio implementadas

Tomadas del Reglamento de Prácticas Pre-Profesionales:

| Regla | Dónde vive |
|---|---|
| Plazo de subsanación de **5 días hábiles** (Art. 17) | `CalculadoraPlazos.js` |
| Cálculo de días hábiles (excluye sábado y domingo) | `CalculadoraPlazos.js` |
| Alerta crítica cuando quedan **≤ 2 días** | `CalculadoraPlazos.js` |
| Solo un expediente **Observado** admite subsanación | `ValidadorSubsanacion.js` |
| **Plazo vencido bloquea** el envío | `ValidadorSubsanacion.js` |
| Formatos permitidos: **PDF / DOCX**, máx. **20 MB**, no vacío | `ValidadorSubsanacion.js` |
| Límite legal de **15 días hábiles** para dictaminar (Art. 19) | `EvaluacionComision.js` |
| Priorización: **≤3 d** urgente · **≤8 d** por vencer · resto holgura | `EvaluacionComision.js` |
| Sin veredicto elegido **no se puede registrar** el dictamen | `ValidadorDictamen.js` |
| Nota en escala **0–20**; mínima aprobatoria **11** | `ValidadorDictamen.js` |
| Un dictamen *Aprobado* con nota **desaprobatoria se rechaza** | `ValidadorDictamen.js` |
| Un dictamen *Observado* **exige detallar** las correcciones | `ValidadorDictamen.js` |

> **Discrepancia pendiente de confirmar:** el diseño aprobado indica una nota mínima
> aprobatoria de **11**, mientras que el documento de requerimientos (RF-30) indica **14**.
> Se implementó **11** por fidelidad al diseño. Para cambiarlo basta editar
> `NOTA_MINIMA_APROBATORIA` en `ValidadorDictamen.js`.

### Nota técnica

Se usan `<script>` clásicos con espacios de nombres (`Dominio`, `UI`) en lugar de módulos ES.
Es deliberado: los módulos ES exigen un servidor HTTP (el navegador los bloquea por CORS al
abrir con `file://`). Así el prototipo funciona **con doble clic y también publicado**, sin
perder la separación por archivos.

---

## Accesibilidad

- Etiquetas para lectores de pantalla en cada etapa del stepper (`.sr-only`).
- `aria-pressed` en el selector, `role="dialog"` + `aria-modal` en el modal,
  `role="alert"` en los errores y `aria-live` en los avisos.
- Foco visible, cierre con `Escape` y devolución del foco al botón de origen.
- Se respeta `prefers-reduced-motion`.
