# Fog of War (WebApp)

Aplicación web ligera para gestionar **Fog of War** (niebla de guerra) sobre mapas de juegos de estrategia o rol, sin necesidad de bases de datos externas. Incluye una vista independiente para jugadores sincronizada en tiempo real.

---

## 1. Objetivo del proyecto

Permitir al Director de Juego (DM) cargar un mapa local, navegar por él sin exponer espacio vacío fuera de la imagen, revelar/ocultar zonas progresivamente mediante capas `<canvas>` superpuestas, guardar/cargar sesiones localmente y proyectar una **pantalla de jugadores** sincronizada en tiempo real desde una barra de herramientas (*Toolbar*) configurable.

---

## 2. Stack tecnológico y convenciones

- **React 19 + Vite**: Entorno de desarrollo y empaquetado.
- **Zustand**: Gestión de estado global ligero sin boilerplate.
- **HTML5 Canvas 2D**: Renderizado de la capa de niebla, máscara de revelado, capa de UI y animación de *Ping*.
- **BroadcastChannel API**: Sincronización en tiempo real entre la ventana del DM y la ventana de los jugadores (`?view=player`) sin servidor.
- **CSS puro con metodología BEM** (`bloque__elemento--modificador`): Estilos modulares por componente.
- **Nomenclatura**: Todo el código, identificadores y clases CSS están en inglés (`camelCase` en JS, `PascalCase` en componentes React, `kebab-case` BEM en CSS).
- **Iconografía**: Google Fonts *Material Symbols Outlined* (en `index.html`) y SVG inline cuando se requiere un icono específico (`FlipToolbarSideButton`).

---

## 3. Estructura del proyecto

```text
src/
├── App.jsx                          # Punto de entrada (DM Workspace o Player View según ?view=player)
├── main.jsx                         # Montaje de React
├── index.css                        # Reset CSS global
├── controllers/
│   └── appController.js             # Controlador centralizado de acciones y ventana de jugadores
├── store/
│   ├── useToolbarStore.js           # Estado del Toolbar (abierto, orientación, lado)
│   ├── useVisorStore.js             # Estado del Visor (imagen, dimensiones, herramienta activa, pan, tamaños, viewport jugador)
│   ├── useFogStore.js               # Configuración del Fog (tipo, color, opacidad, escala) y estado del modal
│   └── usePingStore.js              # Estado, configuración y cursor remoto de la animación Ping
├── utils/
│   ├── clampPan.js                  # Cálculo de límites de panning y área visible
│   ├── fogPattern.js                # Generación de niebla (sólido, nubes, trama) y helpers de patrón
│   ├── sessionStorage.js            # Exportación e importación de sesiones locales (.fow / .json)
│   └── playerSync.js                # Wrapper de BroadcastChannel ('fog-of-war-sync')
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
    │       ├── EraserButton.jsx
    │       ├── BrushButton.jsx
    │       ├── PingButton.jsx
    │       ├── SaveSessionButton.jsx
    │       ├── LoadSessionButton.jsx
    │       ├── FogSettingsButton.jsx
    │       └── DuplicateScreenButton.jsx
    ├── EraserSlider/
    │   ├── EraserSlider.jsx         # Slider superior de tamaño (1%–25%) para Borrador y Pincel
    │   └── EraserSlider.css
    ├── SettingsModal/
    │   ├── SettingsModal.jsx        # Modal modular (clic fuera para cerrar, cambios en tiempo real)
    │   ├── SettingsModal.css
    │   └── modules/
    │       ├── FogSettingsModule.jsx
    │       └── PingSettingsModule.jsx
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

### Toolbar (`src/components/Toolbar/`)
- **Comportamiento *drawer*:** Barra fija (`position: fixed`) de `200px` de grosor que se oculta/muestra con transición suave manteniendo visible su botón rectangular de pestaña.
- **4 posiciones con memoria de sesión:** Horizontal (`top` / `bottom`) o vertical (`left` / `right`), recordando el último lado elegido para cada orientación.
- **Grilla (`CSS Grid`):** Matriz de `2 × 6` en horizontal que pasa a `6 × 2` en vertical.

### Visor, Fog of War y Máscara (`src/components/Visor/` & `src/utils/fogPattern.js`)
Separa el **Viewport** (`.visor`, `100vw × 100vh`) del **Stage** (`.visor__stage`):
1. `visor__layer--background` (`<img>`): Imagen del mapa cargada localmente (escalada proporcionalmente si supera `MAX_VISOR_SIZE = 2500` px).
2. `visor__layer--fog` (`<canvas>`): Capa de niebla de guerra. Internamente `Visor.jsx` mantiene dos canvas offscreen:
   - `styledFogCanvasRef`: contiene el estilo actual de la niebla (sólido, nubes o trama, con su color y opacidad).
   - `maskCanvasRef`: máscara binaria de qué zonas tienen niebla y cuáles fueron borradas.
   Al cambiar color, opacidad o patrón en tiempo real, se recompone `styledFogCanvasRef` recortado con `maskCanvasRef` (`destination-in`), preservando intactas las zonas ya reveladas.
3. `visor__layer--ui` (`<canvas>`, `pointer-events: none`): Muestra la circunferencia del borrador/pincel, el rectángulo del viewport del jugador (en DM) o el cursor remoto del DM (en Jugador).

### Herramientas de interacción (`Pan`, `Eraser`, `Brush`)
- **Exclusión mutua:** Activar `pan`, `eraser` o `brush` desactiva automáticamente cualquier otra herramienta activa.
- **Borrador (`eraser`) y Pincel (`brush`):**
  - Comparten `EraserSlider.jsx` en la parte superior (se desplaza debajo del Toolbar si está abierto arriba).
  - Rango lineal de `1%` a `25%` respecto al lado menor de la imagen.
  - El borrador remueve píxeles de forma rígida (`destination-out`); el pincel reconstruye el estilo exacto de niebla sobre la máscara.

### Modal de Configuración (`src/components/SettingsModal/`)
- Arquitectura modular: `SettingsModal` actúa como contenedor y renderiza módulos independientes (`FogSettingsModule`, `PingSettingsModule`).
- Todos los cambios se aplican en tiempo real y el modal se cierra al hacer clic fuera.

### Persistencia local de sesiones (`.fow` / `src/utils/sessionStorage.js`)
- **Guardar (`SaveSessionButton`)**: Exporta un archivo `.fow` (JSON) con la máscara PNG de la niebla, configuración de Fog, configuración de Ping, estado del Toolbar y el nombre del archivo de mapa (`imageName`), evitando duplicar la imagen de fondo.
- **Cargar (`LoadSessionButton`)**: Restaura Toolbar, Fog y Ping, y solicita seleccionar la imagen de mapa si no hay una cargada para aplicar la máscara automáticamente.

### Pantalla Duplicada / Vista del Jugador (`?view=player`)
- `DuplicateScreenButton` funciona como toggle independiente y recuerda la referencia de la ventana abierta (`playerWindowRef`), desactivándose automáticamente si la ventana se cierra.
- La vista del jugador oculta Toolbar, sliders y modales, y fuerza la opacidad de la niebla al **100%**.
- Sincroniza en tiempo real vía `BroadcastChannel`: mapa, `pan`, estilo de niebla, máscara, `Ping` y posición relativa del cursor del DM (solo cuando la pantalla duplicada está abierta).
- La ventana del jugador reporta su tamaño de viewport (`PLAYER_VIEWPORT`) para dibujar un rectángulo punteado en el visor del DM.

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

- Conectar *hotkeys* globales hacia `appController`.
- Añadir modo de personalización de la grilla (*drag & drop* y visibilidad de botones en el Toolbar).
