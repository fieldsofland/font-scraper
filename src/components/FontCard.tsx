import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Maximize2 } from 'lucide-react';
import { FontData, useFontStore } from '@/stores/fontStore';
import { FontViewer } from './FontViewer';
import { cn } from '@/lib/utils';

export function FontCard({ font }: { font: FontData }) {
    const { toggleFormat, updateFont, toggleSelection } = useFontStore();
    const [isViewerOpen, setIsViewerOpen] = useState(false);

    useEffect(() => {
        if (!font.buffer && font.source.startsWith('http')) {
            // @ts-ignore
            window.electronAPI.fetchFontMetadata(font.source).then(meta => {
                if (meta && meta.buffer) {
                    updateFont(font.id, {
                        buffer: meta.buffer,
                        isVariable: meta.isVariable,
                        fullName: meta.fullName,
                        subfamily: meta.subfamily,
                        axes: meta.axes
                    });
                }
            });
        }
    }, [font.source, font.buffer]);

    useEffect(() => {
        if (font.buffer) {
            const fontName = `preview-${font.id}`;
            // @ts-ignore
            const face = new FontFace(fontName, font.buffer);
            face.load().then((f: any) => {
                document.fonts.add(f);
            }).catch((e: any) => console.error('Preview load failed', e));
        }
    }, [font.buffer, font.id]);

    return (
        <>
            <Card
                className={cn(
                    "mb-4 overflow-hidden transition-all duration-200 cursor-pointer border-2",
                    font.isSelected ? "border-blue-500 bg-blue-50/10" : "border-border hover:border-blue-200"
                )}
                onClick={() => toggleSelection(font.id)}
            >
                <div className="flex flex-row items-center p-4 gap-4">
                    {/* Preview */}
                    <div
                        className="h-16 w-16 bg-muted rounded-md flex items-center justify-center text-3xl overflow-hidden relative group"
                        style={{ fontFamily: `preview-${font.id}, serif` }}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsViewerOpen(true);
                        }}
                    >
                        Aa
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Maximize2 className="h-4 w-4 text-white" />
                        </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-lg truncate">
                                {font.fullName || font.family}
                            </h4>
                            <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
                                {font.format}
                            </span>
                            {font.isVariable && (
                                <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                                    Variable
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                            {font.subfamily || font.variant} • {font.source.startsWith('http') ? new URL(font.source).hostname : 'Local File'}
                        </p>
                    </div>

                    {/* Options */}
                    <div className="flex items-center gap-4" onClick={e => e.stopPropagation()}>
                        <div className="flex flex-col gap-2 min-w-[100px]">
                            <div className="flex items-center space-x-2">
                                <Checkbox id={`ttf-${font.id}`} checked={font.selectedFormats.ttf} onCheckedChange={() => toggleFormat(font.id, 'ttf')} />
                                <Label htmlFor={`ttf-${font.id}`}>TTF</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Checkbox id={`woff2-${font.id}`} checked={font.selectedFormats.woff2} onCheckedChange={() => toggleFormat(font.id, 'woff2')} />
                                <Label htmlFor={`woff2-${font.id}`}>WOFF2</Label>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox id={`otf-${font.id}`} checked={font.selectedFormats.otf} onCheckedChange={() => toggleFormat(font.id, 'otf')} />
                            <Label htmlFor={`otf-${font.id}`}>OTF</Label>
                        </div>
                    </div>
                </div>
            </Card>

            <FontViewer font={font} isOpen={isViewerOpen} onClose={() => setIsViewerOpen(false)} />
        </>
    );
}
