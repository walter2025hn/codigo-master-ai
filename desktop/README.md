# Código Master AI Desktop

Aplicación Windows independiente para mantener una captura activa aunque se cierre la página web.

## Estado del prototipo
- Abre el LIVE de YouTube en una ventana de la aplicación.
- Solicita permiso de captura y graba mientras la aplicación y la ventana del LIVE permanezcan abiertas.
- Guarda una grabación WebM al detener.
- No implementa todavía detección automática de momentos, clips separados ni exportación MP4.

## Requisitos
- Windows 10/11 actualizado.
- Node.js 20 o posterior.
- Ejecutar desde esta carpeta: `npm install`, luego `npm start`.
- Crear instalador: `npm run dist`.

La captura de audio del sistema depende de la versión de Windows/Electron y de los permisos. Probar primero una grabación corta con audio antes de usar una transmisión larga.
