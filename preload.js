// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Отправить адрес сервера в основной процесс
  submitServerAddress: (address) => ipcRenderer.send('set-server-address', address),
  
  // Запросить сохранённый адрес
  getSavedServerAddress: () => ipcRenderer.invoke('get-saved-server-address'),
  
  // Сохранить адрес (опционально)
  saveServerAddress: (address) => ipcRenderer.invoke('save-server-address', address)
});