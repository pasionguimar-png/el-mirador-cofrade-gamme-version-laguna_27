# Música para El Mirador Cofrade

Este paquete contiene una pieza instrumental ORIGINAL, sintetizada expresamente
para acompañar el juego. No es una grabación de una banda ni una adaptación de
una marcha procesional existente.

## Contenido
- `assets/marcha-original.wav`: audio original en bucle.
- `music-player.js`: controles de reproducir/pausar y silenciar.
- `music-player.css`: estilos del reproductor.

## Integración en GitHub Pages

1. Descomprime el ZIP en tu ordenador.
2. Copia la carpeta `assets` y los archivos `music-player.js` y
   `music-player.css` a la carpeta raíz del proyecto web.
3. En el HTML principal, coloca este contenedor donde quieras que aparezcan
   los controles (por ejemplo, debajo del título):

   `<div id="cofrade-music-player"></div>`

4. Antes de cerrar `</head>`, añade:

   `<link rel="stylesheet" href="music-player.css">`

5. Justo antes de cerrar `</body>`, añade:

   `<script src="music-player.js"></script>`

6. Guarda los cambios y súbelos al repositorio de GitHub Pages.

## Comportamiento
- No hay reproducción automática: el visitante pulsa «Escuchar música».
- «Pausar música» detiene la reproducción y permite reanudarla.
- «Silenciar» deja el audio en reproducción sin sonido; «Activar sonido»
  recupera el volumen.
- La música se repite en bucle.
- No se carga el audio hasta que el visitante decide reproducirlo.

## Derechos y atribución
La composición y el archivo de audio de este paquete han sido generados
originalmente para este proyecto. No se han incorporado grabaciones de terceros
ni marchas procesionales protegidas. Puedes incluir estos archivos en tu web
junto con el juego. Conserva este README para documentar su procedencia.
