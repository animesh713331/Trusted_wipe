// main.js
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 900,
        height: 700,
        resizable: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });


// --- IPC Handlers for Backend Logic ---

ipcMain.handle('get-drives', async () => {
    // In a real app, you'd scan for drives. Here we simulate it.
    return [
        { name: 'C: Windows', size: '256 GB', type: 'SSD', isOS: true, isCorrupted: false },
        { name: 'D: Data', size: '1 TB', type: 'HDD', isOS: false, isCorrupted: false },
        { name: 'E: Kingston USB', size: '32 GB', type: 'USB', isOS: false, isCorrupted: false },
        { name: 'F: Faulty Drive', size: '16 GB', type: 'USB', isOS: false, isCorrupted: true },
    ];
});

ipcMain.handle('start-wipe', async (event, { drive, method }) => {
    const sender = event.sender;
    const log = (msg) => sender.send('wipe-log', msg);
    const progress = (p) => sender.send('wipe-progress', p);

    log(`[INFO] Starting wipe for ${drive.name} using ${method.toUpperCase()} method.`);
    await new Promise(res => setTimeout(res, 500));

    // Simulate a failure for our designated corrupted drive
    if (drive.isCorrupted) {
        log('[ERROR] Drive controller not responding.');
        await new Promise(res => setTimeout(res, 1000));
        log('[FATAL] Wipe process aborted.');
        return { success: false, message: 'Drive controller failed to respond. The drive may be corrupted or disconnected.' };
    }

    const passes = method === 'dod' ? 3 : 1;
    for (let i = 1; i <= passes; i++) {
        log(`[INFO] Performing Pass ${i}/${passes}...`);
        for (let p = 0; p <= 100; p++) {
            progress(Math.round(((i - 1) * 100 + p) / passes));
            await new Promise(res => setTimeout(res, 15)); // Short delay to simulate work
        }
        log(`[SUCCESS] Pass ${i}/${passes} complete.`);
    }

    log('[INFO] Verifying erasure...');
    await new Promise(res => setTimeout(res, 800));
    log('[SUCCESS] Verification complete. All data erased.');

    return {
        success: true,
        message: `${drive.name} has been securely wiped.`,
        certificateData: {
            driveName: drive.name, driveSize: drive.size, method, timestamp: new Date().toLocaleString(),
            serial: 'SN-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
            hash: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
        },
    };
});

// A generic handler for saving any file from the renderer
ipcMain.handle('save-file', async (event, { data, title, defaultPath, filters }) => {
    const { filePath } = await dialog.showSaveDialog({ title, defaultPath, filters });
    if (filePath) {
        fs.writeFileSync(filePath, data);
        return { success: true, path: filePath };
    }
    return { success: false };
});

// A handler for opening a file dialog
ipcMain.handle('select-file', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Select Certificate',
        filters: [{ name: 'PDF Documents', extensions: ['pdf'] }],
        properties: ['openFile']
    });
    if (filePaths && filePaths.length > 0) {
        return { success: true, path: filePaths[0] };
    }
    return { success: false };
});