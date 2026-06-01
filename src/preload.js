// Archivo preload.js: Actúa como puente seguro entre el proceso principal y el proceso de renderizado
// Implementa medidas de seguridad y define canales de comunicación permitidos

// Importamos los módulos necesarios de Electron:
// - contextBridge: permite exponer APIs de forma segura al proceso de renderizado
// - ipcRenderer: permite la comunicación entre procesos
const { contextBridge, ipcRenderer } = require('electron');

// Exponemos una API segura llamada 'electronAPI' al proceso de renderizado
// Esta API estará disponible en la página web como 'window.electronAPI'
contextBridge.exposeInMainWorld('electronAPI', {
  // Función para enviar mensajes al proceso principal
  // channel: nombre del canal de comunicación
  // data: datos que queremos enviar
  send: (channel, data) => {
    // Lista de canales permitidos para enviar mensajes
    const allowed = ['toMain'];
    // Solo envía el mensaje si el canal está en la lista de permitidos
    if (allowed.includes(channel)) ipcRenderer.send(channel, data);
  },

  // Función para recibir mensajes desde el proceso principal
  // channel: nombre del canal de comunicación
  // func: función que se ejecutará cuando se reciba un mensaje
  receive: (channel, func) => {
    // Lista de canales permitidos para recibir mensajes
    const allowed = ['fromMain'];
    // Solo registra el oyente si el canal está en la lista de permitidos
    if (allowed.includes(channel)) ipcRenderer.on(channel, (event, ...args) => func(...args));
  }
});
