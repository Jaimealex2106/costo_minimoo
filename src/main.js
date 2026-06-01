//Importante: este archivo configura la ventana principal de la aplicación Electron con un tamaño personalizado y carga el archivo HTML principal.
// Configura las preferencias web para mejorar la seguridad.


// Importa los módulos necesarios de Electron y Node.js

//BrowserWindow: para crear y controlar ventanas de navegador.
//app: para controlar el ciclo de vida de la aplicación.
const { app, BrowserWindow } = require('electron');
//Módulo path de Node.js para manejar rutas de archivos
const path = require('path');

// Función para crear la ventana principal de la aplicación
function createWindow() {
  // Crea la ventana del navegador con dimensiones específicas

  const win = new BrowserWindow({
    // Establece el ancho y alto de la ventana
    width: 900,
    height: 650,
    // app icon (use src/assets/logo.png)
    icon: path.join(__dirname, 'assets', 'logo.png'),
    // Configura las preferencias web para la ventana
    webPreferences: {
      // Especifica el archivo preload que se cargará antes de otras scripts
      preload: path.join(__dirname, 'preload.js'),
      // Desactiva la integración de Node.js para mejorar la seguridad
      nodeIntegration: false,
      // Habilita el aislamiento de contexto que separa el contexto de la página web del contexto de Node.js
      contextIsolation: true
    }
  });
// Carga el archivo HTML principal en la ventana creada
  win.loadFile(path.join(__dirname, 'index.html'));
}
// Cuando la aplicación esté lista, crea la ventana principal
app.whenReady().then(createWindow);
// Registra un evento para volver a crear una ventana si no hay ventanas abiertas (comportamiento típico en macOS)
app.on('window-all-closed', () => {
// En plataformas que no son macOS, cierra la aplicación cuando todas las ventanas estén cerradas
  if (process.platform !== 'darwin') app.quit();
});
