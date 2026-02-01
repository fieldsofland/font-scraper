import { useState } from 'react';
import { Download, Folder } from 'lucide-react';
import { URLInput } from './components/URLInput';
import { DropZone } from './components/DropZone';
import { FontList } from './components/FontList';
import { SettingsPanel } from './components/SettingsPanel';
import { Button } from './components/ui/button';
import { useFontStore } from './stores/fontStore';
import { Toaster } from './components/ui/toaster';

function App() {
    const { fonts, downloadPath, setDownloadPath } = useFontStore();

    const handleDownload = async () => {
        const selectedFonts = fonts.filter(f => f.isSelected);
        // If selection exists, use it. Otherwise, use all.
        const fontsToProcess = selectedFonts.length > 0 ? selectedFonts : fonts;

        const fontsToDownload = fontsToProcess.map(f => ({
            ...f,
            // If no format selected, default to TTF? Or just send as is (empty list = no download)?
            // Let's assume user must select formats or we default to TTF if they selected the card but no format?
            // For now, respect the checkboxes.
            formats: Object.keys(f.selectedFormats).filter(k => f.selectedFormats[k as keyof typeof f.selectedFormats])
        }));

        // @ts-ignore
        await window.electronAPI.downloadFonts(fontsToDownload, [], downloadPath);
    };

    const handleSelectFolder = async () => {
        // @ts-ignore
        const path = await window.electronAPI.selectOutputDirectory();
        if (path) {
            setDownloadPath(path);
        }
    };

    const selectedCount = fonts.filter(f => f.isSelected).length;
    const downloadLabel = selectedCount > 0 ? `Download Selected (${selectedCount})` : `Download All (${fonts.length})`;

    return (
        <div className="h-screen w-screen bg-background text-foreground flex flex-col font-sans select-none overflow-hidden">
            {/* Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b bg-card/50 backdrop-blur-sm draggable" style={{ WebkitAppRegion: 'drag' } as any}>
                <div className="flex items-center gap-2 pl-20">
                    <span className="font-bold text-lg tracking-tight">Font Scraper</span>
                </div>
                <div className="no-drag" style={{ WebkitAppRegion: 'no-drag' } as any}>
                    <SettingsPanel />
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col p-6 gap-6 overflow-hidden">

                {/* Input Section */}
                <section className="space-y-4">
                    <URLInput />
                    <DropZone />
                </section>

                {/* Divider / Info */}
                <div className="flex items-center justify-between text-sm text-muted-foreground border-b pb-2">
                    <span>Found Fonts ({fonts.length})</span>
                    {fonts.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={() => useFontStore.getState().clearFonts()} className="h-auto py-1 text-xs text-red-500 hover:text-red-600">
                            Clear All
                        </Button>
                    )}
                </div>

                {/* List */}
                <FontList />

                {/* Footer Actions */}
                {fonts.length > 0 && (
                    <div className="pt-4 border-t flex gap-2">
                        <Button className="flex-1" size="lg" onClick={handleDownload}>
                            <Download className="mr-2 h-4 w-4" /> {downloadLabel}
                        </Button>
                        <Button variant="outline" size="lg" className="aspect-square px-0" onClick={handleSelectFolder} title={`Current: ${downloadPath}`}>
                            <Folder className="h-4 w-4" />
                        </Button>
                    </div>
                )}

            </main>
            <Toaster />
        </div>
    );
}

export default App;
