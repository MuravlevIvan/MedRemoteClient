const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');

// Инициализируем хранилище
const store = new Store({
  name: 'app-settings', // имя файла настроек
  defaults: {
    serverAddress: 'http://192.168.1.1:5000' // адрес по умолчанию
  }
});

let mainWindow = null;
let inputWindow = null;

function createInputWindow() {
  inputWindow = new BrowserWindow({
    width: 450,
    height: 450,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  inputWindow.loadFile('input.html');
  inputWindow.setMenuBarVisibility(false);

  inputWindow.on('closed', () => {
    inputWindow = null;
  });
}

function createMainWindow(serverUrl) {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadURL(serverUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC: получить сохранённый адрес
ipcMain.handle('get-saved-server-address', () => {
  return store.get('serverAddress');
});

// IPC: сохранить адрес (если нужно отдельное сохранение)
ipcMain.handle('save-server-address', (event, address) => {
  store.set('serverAddress', address);
});

// Обработчик сабмита адреса из окна ввода
ipcMain.on('set-server-address', (event, serverUrl) => {
  // Сохраняем введённый адрес
  store.set('serverAddress', serverUrl);
  
  if (inputWindow) {
    inputWindow.close();
  }
  createMainWindow(serverUrl);
});

app.whenReady().then(() => {
  createInputWindow();
});

app.on('window-all-closed', () => {
  if (mainWindow === null && inputWindow === null) {
    app.quit();
  }
});