# Fog of War (WebApp)

Aplicación web ligera para gestionar **Fog of War** (niebla de guerra) sobre mapas de juegos de estrategia o rol, sin necesidad de bases de datos externas. Incluye una vista independiente para jugadores sincronizada en tiempo real.

---

## 1. Objetivo del proyecto

Permitir al Director de Juego (DM) cargar un mapa local, navegar por él sin exponer espacio vacío fuera de la imagen, revelar/ocultar zonas progresivamente mediante capas `<canvas>` superpuestas, organizar herramientas en grupos flotantes, guardar/cargar sesiones localmente y proyectar una **pantalla de jugadores** sincronizada en tiempo real desde una barra de herramientas (*Toolbar*) configurable.

---

## 2. Stack tecnológico y convenciones

- **React 19 + Vite**: Entorno de desarrollo y empaquetado (`base: './'` en `vite.config.js` para GitHub Pages).
- **Zustand**: Gestión de estado global ligero sin boilerplate.
- **HTML5 Canvas 2D**: Renderizado de la capa de niebla, máscara de revelado, capa de UI y animación de *Ping*.
- **BroadcastChannel API**: Sincronización en tiempo real entre la ventana del DM y la ventana de los jugadores (`?view=player`) sin servidor.
- **CSS puro con metodología BEM** (`bloque__elemento--modificador`) + variables globales en `src/styles/variables.css` y `src/styles/global.css`.
- **Nomenclatura**: Todo el código, identificadores y clases CSS están en inglés (`camelCase` en JS, `PascalCase` en componentes React, `kebab-case` BEM en CSS). Etiquetas visibles de UI en español.
- **Iconografía**: Google Fonts *Material Symbols Outlined* (en `index.html`) y SVG inline cuando se requiere un icono específico (`FlipToolbarSideButton`).

---

## 3. Estructura del proyecto

```text
.github/workflows/
└── deploy.yml                       # Despliegue automático a GitHub Pages
src/
├── App.jsx                          # Punto de entrada (DM Workspace o Player View según ?view=player)
├── main.jsx                         # Montaje de React + importación de global.css
├── index.css                        # Reset CSS global
├── styles/
│   ├── variables.css                # Paleta de colores, radios y tipografías
│   └── global.css                   # Estilos base y fuente unificada
├── controllers/
│   └── appController.js             # Controlador centralizado de acciones y ventana de jugadores
├── store/
│   ├── useToolbarStore.js           # Estado del Toolbar (abierto, orientación, lado)
│   ├── useVisorStore.js             # Estado del Visor (imagen, zoom, herramienta activa, pan, cámara jugador)
│   ├── useFogStore.js               # Configuración del Fog (tipo, color, opacidad, escala) y modal de ajustes
│   ├── usePingStore.js              # Estado, configuración y cursor remoto de la animación Ping
│   ├── useHotkeysStore.js           # Mapa de hotkeys por toolId (preparado para futura configuración)
│   └── useToolGroupsStore.js        # Grupos de herramientas (máx. 10), zIndex incremental y modo configuración
├── utils/
│   ├── clampPan.js                  # Cálculo de límites de panning y área visible
│   ├── fogPattern.js                # Generación de niebla (sólido, nubes, trama) y helpers de patrón
│   ├── sessionStorage.js            # Exportación e importación de sesiones locales (.fow / .json)
│   ├── fileHandleStore.js           # Persistencia de FileSystemFileHandle en IndexedDB
│   ├── toolMetadata.js              # Fuente única de nombres (español) e íconos por toolId
│   ├── toolRegistry.js              # Registro de herramientas, requiresMap y acciones para grupos
│   └── playerSync.js                # Wrapper de BroadcastChannel ('fog-of-war-sync')
└── components/
    ├── Toolbar/
    │   ├── Toolbar.jsx              # Barra fija tipo drawer con grilla CSS Grid
    │   ├── Toolbar.css
    │   └── buttons/
    │       ├── ToolbarButton.jsx    # Wrapper común (etiqueta en español, @container, badge de hotkey)
    │       ├── ToolbarButton.css    # Estilo base biselado y estado activo
    │       ├── RotateToolbarButton.jsx
    │       ├── FlipToolbarSideButton.jsx
    │       ├── LoadImageButton.jsx
    │       ├── PanButton.jsx
    │       ├── EraserButton.jsx
    │       ├── BrushButton.jsx
    │       ├── ZoomButton.jsx
    │       ├── PingButton.jsx
    │       ├── SaveSessionButton.jsx
    │       ├── LoadSessionButton.jsx
    │       ├── FogSettingsButton.jsx
    │       ├── DuplicateScreenButton.jsx
    │       ├── FlipPlayerScreenButton.jsx
    │       └── ToolGroupsButton.jsx
    ├── EraserSlider/
    │   ├── EraserSlider.jsx         # Slider superior de tamaño (1%–25%) para Borrador y Pincel
    │   └── EraserSlider.css
    ├── ZoomSlider/
    │   ├── ZoomSlider.jsx           # Slider, input numérico (10%–300%) y botones -/+ (±10%)
    │   └── ZoomSlider.css
    ├── SettingsModal/
    │   ├── SettingsModal.jsx        # Modal modular (clic fuera para cerrar, cambios en tiempo real)
    │   ├── SettingsModal.css
    │   └── modules/
    │       ├── FogSettingsModule.jsx
    │       └── PingSettingsModule.jsx
    ├── ToolGroupsModal/
    │   ├── ToolGroupsModal.jsx      # Modal arrastrable para crear/eliminar/activar grupos (máx. 10, 6×6)
    │   └── ToolGroupsModal.css
    ├── ToolGroupWindow/
    │   ├── ToolGroupWindow.jsx      # Ventana flotante por grupo activo con botón de configuración
    │   └── ToolGroupWindow.css
    ├── ToolboxModal/
    │   ├── ToolboxModal.jsx         # Caja de herramientas vinculada al grupo en configuración
    │   └── ToolboxModal.css
    ├── Visor/
    │   ├── Visor.jsx                # Viewport + Stage con 3 capas + sincronización DM/Jugador
    │   └── Visor.css
    └── PingOverlay/
        ├── PingOverlay.jsx          # Canvas fijo a pantalla completa para el radar (DM y Jugador)
        └── PingOverlay.css
```

---

## 4. Arquitectura y funcionamiento

### Controlador central (`src/controllers/appController.js`)
Los botones del Toolbar y módulos de configuración **no** modifican los stores directamente; invocan métodos de `appController`. Esto desacopla la UI y facilita conectar atajos de teclado (*hotkeys*) en el futuro.

### Toolbar y Botones (`src/components/Toolbar/`)
- **Comportamiento *drawer*:** Barra fija (`position: fixed`) de `200px` de grosor en 4 posiciones (`top`, `bottom`, `left`, `right`) con memoria de sesión.
- **Botones unificados (`ToolbarButton.jsx` + `toolMetadata.js`):** Obtienen automáticamente su etiqueta en español e ícono desde `TOOL_METADATA[toolId]`, muestran la etiqueta sobre el ícono cuando hay espacio (`@container`) y un badge cuadrado con el hotkey asignado debajo si existe en `useHotkeysStore`.
- **Bloqueo sin mapa:** Las herramientas dependientes del mapa (`Mover`, `Borrador`, `Pincel`, `Zoom`) se deshabilitan globalmente tanto en el `Toolbar` como en `ToolGroupWindow` mientras no haya un mapa cargado.

### Visor, Fog of War y Máscara (`src/components/Visor/` & `src/utils/fogPattern.js`)
1. `visor__layer--background` (`<img>`): Mapa local (escalado si supera `MAX_VISOR_SIZE = 2500` px).
2. `visor__layer--fog` (`<canvas>`): Niebla de guerra con `styledFogCanvasRef` + `maskCanvasRef` offscreen para cambiar color, opacidad o patrón en tiempo real sin perder las zonas ya reveladas.
3. `visor__layer--ui` (`<canvas>`, `pointer-events: none`): Muestra la circunferencia del borrador/pincel, el marco de cámara del jugador (en DM) o el cursor remoto del DM (en Jugador).

### Herramientas (`Pan`, `Eraser`, `Brush`, `Zoom`)
- **Exclusión mutua:** Activar `pan`, `eraser`, `brush` o `zoom` desactiva automáticamente cualquier otra herramienta activa.
- **Borrador y Pincel:** Comparten `EraserSlider.jsx` (`1%`–`25%` respecto al lado menor de la imagen).
- **Zoom (`ZoomSlider.jsx`):** Escala `.visor__stage` de `10.0%` a `300.0%` (paso `0.1%`, botones `±10%`) y actualiza `clampPan` y coordenadas del puntero.

### Pantalla Duplicada / Vista del Jugador (`?view=player`)
- `DuplicateScreenButton` funciona como toggle independiente y recuerda la ventana abierta.
- La vista del jugador oculta UI del DM, fuerza opacidad de niebla al **100%** y puede voltearse **180°** (`FlipPlayerScreenButton`).
- Sincroniza vía `BroadcastChannel`: mapa, cámara del jugador (`playerCamera` arrastrable desde el borde del marco), auto-escalado si el viewport del jugador supera el mapa, máscara de niebla, cursor remoto y `Ping`.

### Grupos de Herramientas (`ToolGroupsModal`, `ToolGroupWindow`, `ToolboxModal`)
- Permite crear hasta `10` grupos de hasta `6 × 6` celdas (`60 × 60 px` cada una), con la casilla inferior derecha reservada para el botón toggle **Configuración de grupo**.
- Las ventanas de grupo solo son visibles mientras `ToolGroupsModal` está abierto (desplegado o contraído) y usan `zIndex` normalizado (`260..269`) al pasar al frente.
- Al activar **Configuración de grupo**, se muestra un *backdrop* detrás de la ventana en configuración y `ToolboxModal`, se deshabilitan los botones y el cierre de la ventana, y se habilita **Drag & Drop bidireccional** entre `ToolboxModal` y las casillas de `ToolGroupWindow`.

### Persistencia local (`.fow`)
- Exporta e importa un JSON `.fow` con la máscara PNG de la niebla, configuración de Fog, configuración de Ping, estado del Toolbar, nombre del mapa (`imageName`) y `toolGroups` (siempre restaurados con `isActive: false`).

### Cómo agregar una nueva herramienta (Checklist)

Aunque la lógica de cada herramienta está aislada en `appController.js`, su registro declarativo está distribuido en varios archivos. Al crear una herramienta nueva, asegúrate de referenciarla en:

1. **`src/utils/toolMetadata.js`** (`TOOL_METADATA`): definir `id`, `label`, `icon` (y `badgeIcon` si es una herramienta de configuración).
2. **`src/controllers/appController.js`**: implementar la acción/método que ejecuta la herramienta.
3. **`src/utils/toolRegistry.js`** (`TOOL_REGISTRY`): registrar `{ ...TOOL_METADATA.<id>, requiresMap, action }` para que aparezca en `ToolboxModal`, `ToolGroupWindow` y el listener global de hotkeys (`TOOL_MAP`).
4. **`src/components/Toolbar/buttons/<Tool>Button.jsx`**: crear el componente botón usando `ToolbarButton` con su estado `isActive` / `disabled`.
5. **`src/components/Toolbar/Toolbar.jsx`** (`TOOLBAR_BUTTON_COMPONENTS`): mapear el `toolId` al componente botón para que pueda renderizarse en el `Toolbar`.
6. **`src/store/useHotkeysStore.js`**: agregar la clave `<id>: null` en `hotkeys` (y en `wheelHotkeys` si usa rueda del mouse).
7. **Opcionales según la herramienta:**
   - **`src/store/useToolbarStore.js`** (`DEFAULT_TOOLBAR_ITEMS`): si debe aparecer por defecto en el `Toolbar` al iniciar.
   - **`src/components/HotkeysModal/HotkeysModal.jsx`** (`WHEEL_TOOLS`) y **`src/App.jsx`** (`handleWheel`): si la herramienta tiene un slider controlable con la rueda del mouse.
   - **`src/App.jsx`**: si la herramienta abre un modal propio.

---

## 5. Comandos principales

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
```

---

## 6. Changelog

- **2026-12-31**
  - Corregida la exportación de niebla en `.fow`: `saveSession` ahora exporta `maskCanvas` (100% opaco) en lugar de `fogCanvas` y no persiste `opacity`, manteniendo la opacidad por defecto del DM en `50%` y permitiendo alcanzar `100%` al recargar.
- **2026-12-29 / 2026-12-30**
  - Fuente única de nombres e íconos en `src/utils/toolMetadata.js` conectada a `ToolbarButton.jsx` y `toolRegistry.js`.
  - Primitivas UI compartidas (`.ui-modal-header`, `.ui-input`, `.ui-btn`, `.ui-icon-btn`) migradas a `src/styles/global.css`.
  - `ToolboxModal` con listado scrollable de herramientas disponibles, clic para agregar y **Drag & Drop bidireccional** con `ToolGroupWindow`.
  - Bloqueo global de herramientas (`requiresMap`) sin mapa cargado, desactivación de cierre/acciones durante configuración de grupo, cursores `grab`/`grabbing` y persistencia de posición de grupos en `.fow`.
  - Normalización automática de `zIndex` en `useToolGroupsStore.js` para evitar crecimiento infinito.
  - Soporte de `File System Access API` (`fileHandleStore.js`) para reabrir mapas desde `IndexedDB` al cargar sesiones `.fow`.
- **2026-12-26**
  - Botones del `Toolbar` unificados en `ToolbarButton.jsx` con etiquetas en español (`@container`) y soporte visual para badges de hotkeys (`useHotkeysStore.js`).
  - Corregido input numérico de `ZoomSlider.jsx` para permitir escritura libre antes de validar rango.
  - Sistema de **Grupos de herramientas** (`ToolGroupsModal` con modo contraído y reset al abrir, `ToolGroupWindow` con `zIndex` incremental y botón de configuración, `ToolboxModal`, *backdrop* dinámico y persistencia en `.fow`).
  - Estilos globales centralizados en `src/styles/variables.css` y `src/styles/global.css`.
- **2026-12-25**
  - Configuración de despliegue automático en GitHub Pages (`.github/workflows/deploy.yml` y `base: './'` en `vite.config.js`).
- **2026-12-24**
  - Marco de cámara del jugador arrastrable desde el borde en `visor__layer--ui` con auto-escalado y crecimiento hacia espacio disponible.
  - Botón **Voltear 180°** (`FlipPlayerScreenButton`) para la pantalla del jugador.
  - Herramienta **Zoom** (`10.0%`–`300.0%`) con slider, input numérico y botones `±10%`.
- **2026-12-23**
  - Capa de Fog of War con máscara offscreen (`maskCanvasRef` + `styledFogCanvasRef`), estilos configurables (`solid`, `clouds`, `pattern`, opacidad) y modal modular (`SettingsModal`).
  - Persistencia local de sesiones en archivos `.fow` (`SaveSessionButton` / `LoadSessionButton`).
  - Herramientas **Borrador** y **Pincel** con exclusión mutua y slider lineal `1%–25%`.
  - **Pantalla Duplicada** (`?view=player`) sincronizada vía `BroadcastChannel` con cursor remoto, Ping y detección de cierre.
