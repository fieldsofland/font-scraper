import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { FontData } from '@/stores/fontStore';

interface FontViewerProps {
    font: FontData;
    isOpen: boolean;
    onClose: () => void;
}

export function FontViewer({ font, isOpen, onClose }: FontViewerProps) {
    const [previewText, setPreviewText] = useState('The quick brown fox jumps over the lazy dog.');
    const [fontSize, setFontSize] = useState(64);
    const [letterSpacing, setLetterSpacing] = useState(0);
    const [axisValues, setAxisValues] = useState<Record<string, number>>({});

    // Initialize axis values
    useEffect(() => {
        if (font.axes) {
            const defaults: Record<string, number> = {};
            font.axes.forEach(axis => {
                defaults[axis.tag] = axis.defaultValue;
            });
            setAxisValues(defaults);
        }
    }, [font.axes]);

    const variationSettings = Object.entries(axisValues)
        .map(([tag, value]) => `"${tag}" ${value}`)
        .join(', ');

    return (
        <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{font.fullName || font.family} - {font.subfamily || font.variant}</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-6 py-4">
                    {/* Preview Area */}
                    <div
                        className="min-h-[200px] w-full p-8 border rounded-lg flex items-center justify-center bg-muted/30 overflow-hidden text-center transition-all"
                        style={{
                            fontFamily: `preview-${font.id}, serif`,
                            fontSize: `${fontSize}px`,
                            letterSpacing: `${letterSpacing}px`,
                            fontVariationSettings: variationSettings
                        }}
                    >
                        {previewText || "Type something..."}
                    </div>

                    {/* Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Standard Controls */}
                        <div className="space-y-4">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Settings</h4>

                            <div className="space-y-2">
                                <Label>Preview Text</Label>
                                <Input
                                    value={previewText}
                                    onChange={e => setPreviewText(e.target.value)}
                                    className="font-sans"
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <Label>Size</Label>
                                        <span className="text-xs text-muted-foreground">{fontSize}px</span>
                                    </div>
                                    <Slider
                                        value={[fontSize]}
                                        onValueChange={([v]: number[]) => setFontSize(v)}
                                        min={12}
                                        max={200}
                                        step={1}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <Label>Letter Spacing</Label>
                                        <span className="text-xs text-muted-foreground">{letterSpacing}px</span>
                                    </div>
                                    <Slider
                                        value={[letterSpacing]}
                                        onValueChange={([v]: number[]) => setLetterSpacing(v)}
                                        min={-10}
                                        max={50}
                                        step={0.5}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Variable Axes */}
                        {font.isVariable && font.axes && font.axes.length > 0 && (
                            <div className="space-y-4">
                                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Variable Axes</h4>
                                {font.axes.map(axis => (
                                    <div key={axis.tag} className="space-y-2">
                                        <div className="flex justify-between">
                                            <Label>{axis.name || axis.tag} ({axis.tag})</Label>
                                            <span className="text-xs text-muted-foreground">{axisValues[axis.tag] ?? axis.defaultValue}</span>
                                        </div>
                                        <Slider
                                            value={[axisValues[axis.tag] ?? axis.defaultValue]}
                                            onValueChange={([v]: number[]) => setAxisValues(prev => ({ ...prev, [axis.tag]: v }))}
                                            min={axis.minValue}
                                            max={axis.maxValue}
                                            step={(axis.maxValue - axis.minValue) / 100}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {!font.isVariable && (
                            <div className="flex items-center justify-center text-muted-foreground text-sm italic">
                                This is a static font. No variable axes available.
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
