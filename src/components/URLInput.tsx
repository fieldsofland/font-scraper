import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useFontStore } from '@/stores/fontStore';

export function URLInput() {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleScrape = async () => {
        if (!input) return;
        setIsLoading(true);

        try {
            // Check if it looks like a URL
            if (input.startsWith('http') || input.includes('www.')) {
                // @ts-ignore
                const result = await window.electronAPI.scrapeUrl(input);
                console.log('Scrape result:', result);
                // In a real implementation we would parse these results properly
                // and add them to the store.
                // For now, let's just log or add a dummy entry
                useFontStore.getState().addFonts(result.map((r: any, i: number) => ({
                    id: Date.now() + i + '',
                    family: 'Scraped Font ' + i,
                    variant: 'Regular',
                    format: 'unknown',
                    source: r.url,
                    status: 'idle',
                    selectedFormats: { ttf: true, woff2: true, otf: false }
                })));

            } else {
                // Assume Base64
                // @ts-ignore
                const result = await window.electronAPI.convertBase64(input);
                useFontStore.getState().addFonts([{
                    id: Date.now() + '',
                    family: 'Base64 Font',
                    variant: 'Regular',
                    format: result.format,
                    source: 'Base64 Data',
                    status: 'idle',
                    selectedFormats: { ttf: true, woff2: true, otf: false }
                }]);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex w-full items-center space-x-2">
            <Input
                type="text"
                placeholder="🔗 Enter URL or paste Base64..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleScrape()}
            />
            <Button type="submit" onClick={handleScrape} disabled={isLoading}>
                {isLoading ? 'Processing...' : 'Go'}
            </Button>
        </div>
    )
}
