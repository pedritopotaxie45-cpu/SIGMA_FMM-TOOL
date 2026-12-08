# SIGMA FMM TOOL — Beta 0.2

Página web para trabajar localmente con niveles de Funky Maker y recursos de Friday Night Funkin'.

## Herramientas

### 1. Editor de niveles FMM
- Abre `.fmp` que contengan `scene.json`, `events.json` y `data.json`.
- Lista objetos y permite añadir acciones `ObjectOpacitySet`.
- Exporta una copia del `.fmp` conservando los demás archivos del paquete.

### 2. Fusionar charts
En esta beta se fusionan dos archivos del mismo formato:
- **Psych Engine JSON**: une `sectionNotes` por sección y eventos, ordenando por tiempo.
- **Official FNF Chart Data** (`.json` o paquete `.fnfc`): une las notas por dificultad y los eventos; en paquetes conserva los recursos del chart A.
- **Funky Maker `.fmp`**: combina los carriles de `data.json` cuando BPM y estructura de strumLines coinciden.

El desfase del segundo chart se expresa en milisegundos para JSON de FNF. Para `.fmp`, se convierte a segundos. La opción de duplicados elimina coincidencias exactas, no notas parecidas.

### 3. Juntar canciones
- Permite cargar `Inst`, `Voice Player` y `Voice Enemy`.
- Cada pista tiene volumen y tiempo de inicio independientes.
- Mezcla las pistas simultáneamente y exporta WAV estéreo.
- La normalización reduce el riesgo de saturación. Puede aumentar el uso de memoria en canciones largas.

## Uso
Subí `index.html`, `README.md` y `.nojekyll` a la raíz del repositorio y activá GitHub Pages desde `main` / `/ (root)`.

## Privacidad y límites
Los archivos se procesan en el navegador y no se envían a un servidor. JSZip se carga desde CDN. Esta versión es experimental: hacé copias de seguridad y probá los archivos exportados en el juego/motor que corresponda. No se realiza conversión entre distintos formatos de chart; solo se combinan archivos del mismo formato compatible. En paquetes `.fnfc`, se conserva el audio/metadata del paquete A y solo se actualiza su archivo de chart. En paquetes `.fnfc`, se conserva el audio/metadata del paquete A y solo se actualiza su archivo de chart.


## Identidad visual
- `sigma_boy_logo.jpg` se utiliza como logo del sitio.
- Créditos visibles: **Hecho por GPT y Sigma_boy**.
