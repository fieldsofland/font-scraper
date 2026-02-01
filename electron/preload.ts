import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    scrapeUrl: (url: string) => ipcRenderer.invoke('scrape-url', url),
    convertBase64: (base64: string) => ipcRenderer.invoke('convert-base64', base64),
    convertFile: (path: string) => ipcRenderer.invoke('convert-file', path),
    downloadFonts: (fonts: any[], formats: any[], outputDir: string) => ipcRenderer.invoke('download-fonts', fonts, formats, outputDir),
    openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
    selectOutputDirectory: () => ipcRenderer.invoke('select-output-directory'),
    fetchFontMetadata: (url: string) => ipcRenderer.invoke('fetch-font-metadata', url),
    onProgress: (callback: (event: any, data: any) => void) => ipcRenderer.on('scrape-progress', callback),
    removeProgressListener: () => ipcRenderer.removeAllListeners('scrape-progress'),
});
