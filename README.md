# SIGMA FMM TOOL

Beta experimental para inspeccionar archivos `.fmp` de Funky Maker.

## Funciones de esta versión
- Abre archivos `.fmp` que son paquetes ZIP.
- Lee `scene.json`, `events.json` y `data.json`.
- Muestra los objetos de `scene.json`.
- Agrega acciones `ObjectOpacitySet` a `events.json`.
- Exporta un nuevo `.fmp` conservando los demás archivos del paquete.

## Uso
1. Abrí `index.html` desde GitHub Pages o un navegador.
2. Seleccioná una copia de tu archivo `.fmp`.
3. Elegí un objeto, tiempo, opacidad y duración.
4. Agregá el evento y exportá el nuevo archivo.
5. Probalo en Funky Maker antes de reemplazar tu proyecto original.

## Importante
Preparado tomando como referencia un archivo de prueba `Sink.fmp`. Es una beta y todavía necesita pruebas dentro de Funky Maker. Conservá siempre una copia del nivel original. La página procesa el archivo localmente; JSZip se carga desde un CDN.
