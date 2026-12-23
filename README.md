# Fog of War (WebApp)

Aplicación web ligera para gestionar **Fog of War** (niebla de guerra) sobre mapas de juegos de estrategia o rol, sin necesidad de bases de datos externas.

---

## 1. Objetivo del proyecto

Permitir al Director de Juego (DM) cargar un mapa local, navegar por él sin exponer espacio vacío fuera de la imagen y revelar/ocultar zonas progresivamente mediante capas `<canvas>` superpuestas, todo desde una barra de herramientas (*Toolbar*) configurable.

---

## 2. Stack tecnológico y convenciones

- **React 19 + Vite**: Entorno de desarrollo y empaquetado.
- **Zustand**: Gestión de estado global ligero sin boilerplate.
- **HTML5 Canvas 2D**: Renderizado de la capa de niebla, capa de UI y animación de *Ping*.
- **CSS puro con metodología BEM** (`bloque__elemento--modificador`): Estilos modulares por componente.
- **Nomenclatura**: Todo el código, identificadores y clases CSS están en inglés (`camelCase` en JS, `PascalCase` en componentes React, `kebab-case` BEM en CSS).
- **Iconografía**: Google Fonts *Material Symbols Outlined* (en `index.html`) y SVG inline cuando se requiere un icono específico (`FlipToolbarSideButton`).

---

## 3. Estructura del proyecto

```text
src/
├── App.jsx                          # Punto de entrada de la UI (Toolbar, Visor, PingOverlay)
├── main.jsx                         # Montaje de React
├── index.css                        # Reset CSS global
├── controllers/
│   └── appController.js             # Controlador centralizado de acciones
├── store/
│   ├── useToolbarStore.js           # Estado del Toolbar (abierto, orientación, lado)
│   ├── useVisorStore.js             # Estado del Visor (imagen, dimensiones, herramienta activa, pan)
│   └── usePingStore.js              # Estado y configuración de la animación Ping
├── utils/
│   └── clampPan.js                  # Cálculo de límites de panning y área visible
└── components/
    ├── Toolbar/
    │   ├── Toolbar.jsx              # Barra fija tipo drawer con grilla CSS Grid
    │   ├── Toolbar.css
    │   └── buttons/
    │       ├── ToolbarButton.css    # Estilo base biselado y estado activo
    │       ├── RotateToolbarButton.jsx
    │       ├── FlipToolbarSideButton.jsx
    │       ├── LoadImageButton.jsx
    │       ├── PanButton.jsx
    │       └── PingButton.jsx
    ├── Visor/
    │   ├── Visor.jsx                # Viewport + Stage con las 3 capas
    │   └── Visor.css
    └── PingOverlay/
        ├── PingOverlay.jsx          # Canvas fijo a pantalla completa para el radar
        └── PingOverlay.css
```

---

## 4. Arquitectura y funcionamiento

### Controlador central (`src/controllers/appController.js`)
Los botones del Toolbar **no** modifican los stores directamente; invocan métodos de `appController` (`toggleToolbarOpen`, `rotateToolbar`, `flipToolbarSide`, `togglePanTool`, `triggerPing`, `loadMapImage`). Esto desacopla la UI y deja preparado el proyecto para conectar atajos de teclado (*hotkeys*) en el futuro.

### Toolbar (`src/components/Toolbar/`)
- **Comportamiento *drawer*:** Barra fija (`position: fixed`) de `200px` de grosor que se oculta/muestra con transición suave manteniendo visible su botón rectangular de pestaña.
- **4 posiciones con memoria de sesión:** Puede estar en horizontal (`top` / `bottom`, por defecto `top`) o vertical (`left` / `right`, por defecto `left`). `useToolbarStore` recuerda el último lado elegido para cada orientación.
- **Grilla (`CSS Grid`):** Matriz de `2 × 6` en horizontal (`grid-auto-flow: row`) que pasa a `6 × 2` en vertical (`grid-auto-flow: column`), conservando la correspondencia entre la primera fila y la primera columna.

### Visor y sistema de capas (`src/components/Visor/`)
Separa el **Viewport** (`.visor`, `100vw × 100vh`, `overflow: hidden`) del **Stage** (`.visor__stage`):
1. `visor__layer--background` (`<img>`): Imagen del mapa cargada localmente (escalada proporcionalmente si supera `MAX_VISOR_SIZE = 2500` px).
2. `visor__layer--fog` (`<canvas>`): Capa reservada para la niebla de guerra.
3. `visor__layer--ui` (`<canvas>`, `pointer-events: none`): Capa reservada para cursores y guías.

### Panning y límites (`src/utils/clampPan.js`)
`clampPan` calcula el área visible real descontando los `200px` del Toolbar solo cuando está abierto en su lado activo:
- Impide arrastrar la imagen más allá de los bordes visibles (nunca muestra espacio vacío).
- Si la imagen es menor o igual al área visible, la centra y desactiva el efecto del *panning*.
- Al cerrar, rotar o voltear el Toolbar, `Visor.jsx` recalcula `clampPan` automáticamente para acompañar el movimiento si quedara vacío expuesto.

### Ping / Radar (`src/components/PingOverlay/`)
Canvas fijo a pantalla completa (`pointer-events: none`, `z-index: 200`) que escucha `pointermove` en `window` y dibuja anillos concéntricos que se encogen a velocidad lineal constante siguiendo al cursor. Sus parámetros (`initialRadius`, `ringCount`, `durationMs`, `speed`, `lineWidth`, `color`) viven en `usePingStore.js`.

---

## 5. Comandos principales

```powershell
# Instalar dependencias
npm.cmd install

# Servidor de desarrollo
npm.cmd run dev

# Compilación de producción
npm.cmd run build
```

---

## 6. Próximos pasos planificados

- Implementar la lógica de niebla y borrador en `visor__layer--fog` (`destination-out` / `source-over`).
- Conectar *hotkeys* globales hacia `appController`.
- Añadir modo de personalización de la grilla (*drag & drop* de botones reutilizando `.toolbar__grid--customizing`).
