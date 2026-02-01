import { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFontStore } from '@/stores/fontStore';

export function DropZone() {
    const [isDragOver, setIsDragOver] = useState(false);

    // Prevent default behavior (Prepare for drop)
    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const onDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const files = Array.from(e.dataTransfer.files);
        if (files.length === 0) return;

        for (const file of files) {
            // We need the path, but File object in browser doesn't have it.
            // In Electron, File object usually has 'path' property.
            const filePath = (file as any).path;
            if (filePath) {
                // @ts-ignore
                const result = await window.electronAPI.convertFile(filePath);
                useFontStore.getState().addFonts([{
                    id: Date.now() + Math.random() + '',
                    family: result.family,
                    variant: result.variant,
                    format: result.format,
                    source: filePath,
                    status: 'idle',
                    selectedFormats: { ttf: true, woff2: true, otf: false }
                }]);
            }
        }
    }, []);

    return (
        <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={cn(
                "flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-6 py-10 transition-colors bg-muted/20",
                isDragOver ? "border-primary bg-primary/10" : "hover:bg-muted/30"
            )}
        >
            <div className="flex flex-col items-center gap-2 text-center">
                <UploadCloud className="h-10 w-10 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Drop font files or CSS here</h3>
                <p className="text-sm text-muted-foreground">
                    Supports .woff2, .ttf, .otf, .css
                </p>
            </div>
        </div>
    );
}
