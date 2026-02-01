import { useFontStore } from '@/stores/fontStore';
import { FontCard } from './FontCard';
import { ScrollArea } from './ui/scroll-area';

export function FontList() {
    const fonts = useFontStore(state => state.fonts);

    if (fonts.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>No fonts found yet.</p>
            </div>
        );
    }

    return (
        <ScrollArea className="flex-1 px-1">
            <div className="pb-4">
                {fonts.map(font => (
                    <FontCard key={font.id} font={font} />
                ))}
            </div>
        </ScrollArea>
    );
}
