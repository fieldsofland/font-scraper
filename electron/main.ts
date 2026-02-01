
import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { scrapeFonts } from './services/scraper';
import { convertFont } from './services/converter';
import { detectFormat, getFontMetadata, FontFormat } from './services/detector';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 800,
        titleBarStyle: 'hiddenInset', // Mac style
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    const isDev = !app.isPackaged;
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// --- IPC Handlers ---

ipcMain.handle('scrape-url', async (event, url) => {
    try {
        const urls = await scrapeFonts(url, (msg) => {
            event.sender.send('scrape-progress', { stage: msg });
        });
        return urls.map(u => ({ url: u })); // Simple return for now
    } catch (err: any) {
        throw new Error(err.message);
    }
});

ipcMain.handle('convert-base64', async (_, base64String) => {
    // Remove data URI prefix if present
    const base64Data = base64String.replace(/^data:.*;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    const format = detectFormat(buffer);
    return { format, family: 'Unknown', variant: 'Regular' }; // Basic info
});

ipcMain.handle('fetch-font-metadata', async (_, url: string) => {
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const meta = await getFontMetadata(buffer);
        // Electron handles Buffer serialization effectively
        return { ...meta, buffer };
    } catch (e) {
        console.error('Failed to fetch font checking metadata', url, e);
        return { format: 'unknown', isVariable: false, buffer: null };
    }
});

ipcMain.handle('convert-file', async (_, filePath) => {
    const buffer = await fs.promises.readFile(filePath);
    const format = detectFormat(buffer);
    return { path: filePath, format, family: path.basename(filePath), variant: 'Regular' };
});

ipcMain.handle('download-fonts', async (event, fonts: any[], _formats: FontFormat[], outputDir: string) => {
    // Note: fonts array already has 'formats' property per font from the frontend mapping
    let count = 0;
    // Resolve outputDir
    const resolvedDir = outputDir.startsWith('~')
        ? path.join(app.getPath('home'), outputDir.slice(1))
        : outputDir;

    if (!fs.existsSync(resolvedDir)) {
        await fs.promises.mkdir(resolvedDir, { recursive: true });
    }

    for (const font of fonts) {
        event.sender.send('scrape-progress', { stage: `Processing ${count + 1}/${fonts.length}: ${font.family}` });

        try {
            let buffer: Buffer;

            // 1. Get Buffer
            if (font.buffer) {
                buffer = Buffer.from(font.buffer);
            } else if (font.source.startsWith('http')) {
                const res = await fetch(font.source);
                buffer = Buffer.from(await res.arrayBuffer());
            } else if (font.source.startsWith('data:')) {
                const base64Data = font.source.replace(/^data:.*;base64,/, "");
                buffer = Buffer.from(base64Data, 'base64');
            } else {
                // Local file or other
                buffer = await fs.promises.readFile(font.source);
            }

            // 2. Loop formats and convert
            // font.formats contains ['ttf', 'woff2'] etc provided by frontend
            const formatsToSave = font.formats || [];

            for (const fmt of formatsToSave) {
                const converted = await convertFont(buffer, fmt as FontFormat);
                const fileName = `${font.family}-${font.variant}.${fmt}`;
                await fs.promises.writeFile(path.join(resolvedDir, fileName), converted);
            }

        } catch (e) {
            console.error(`Failed to process ${font.family}`, e);
        }
        count++;
    }

    event.sender.send('scrape-progress', { stage: `Done! Processed ${count} fonts.` });
    return true;
});

ipcMain.handle('select-output-directory', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
        properties: ['openDirectory', 'createDirectory']
    });
    if (result.canceled) return null;
    return result.filePaths[0];
});
