# SIGMA FMM TOOL — Beta 0.5

Herramientas web para proyectos de Funky Maker y Friday Night Funkin'.

## Herramientas incluidas
- Editor FMM: abre paquetes `.fmp`, lista objetos y agrega eventos de opacidad `ObjectOpacitySet`.
- Fusionar charts: combina charts Psych Engine, Official FNF y `.fmp` cuando ambos archivos tienen el mismo formato compatible.
- Mezclador: mezcla Inst, Voice Player y Voice Enemy en un WAV estéreo.
- MP4 a GIF: convierte clips cortos con selección de FPS, ancho y duración. Incluye barra de progreso para la captura de cuadros y la codificación. La búsqueda del cuadro de video ahora espera el evento `seeked` y el worker se crea desde un Blob para evitar el bloqueo de workers de otro dominio. Requiere conexión para cargar gif.js y su worker desde CDN.
- Optimizar nivel: vuelve a comprimir el paquete ZIP con DEFLATE nivel 9. No elimina ni redimensiona recursos.
- Easter egg: botón de reporte con animación y tonos sintetizados; no reproduce el audio original del videojuego.

## Automatizaciones experimentales
El panel del editor muestra los ajustes previstos para movimiento de notas ligado a cámara, cambio opcional a cámara enemiga, Heal Drain y efecto cine. **En esta beta esos controles son una especificación visual y no escriben todavía las automatizaciones en el archivo**, porque falta validar los tipos de acciones que acepta el motor. No se debe interpretar como una función ya operativa.

## Uso
1. Abrí la página en un navegador actualizado.
2. Elegí una herramienta desde el menú.
3. Para MP4 a GIF, esperá a que aparezca la vista previa antes de convertir. Si el teléfono se queda sin memoria, bajá FPS, ancho o duración.
4. Trabajá con copias de tus niveles.
5. Probá cualquier archivo exportado dentro del motor correspondiente antes de reemplazar el original.

## Privacidad y límites
Los archivos se procesan localmente en el navegador. Algunas bibliotecas se cargan desde CDN y requieren conexión. La compresión ZIP no garantiza reducir el tamaño de archivos ya comprimidos (por ejemplo OGG/PNG). La conversión MP4 a GIF puede consumir mucha memoria en teléfonos; usar clips cortos.
