import { create } from 'zustand';

export interface FontData {
    id: string;
    family: string;
    variant: string;
    format: string;
    source: string; // URL or File path or Base64
    previewText?: string;
    isVariable?: boolean;
    fullName?: string;
    subfamily?: string;
    axes?: { tag: string; minValue: number; maxValue: number; defaultValue: number; name?: string }[];
    isSelected?: boolean; // For batch actions
    buffer?: ArrayBuffer;
    selectedFormats: {
        ttf: boolean;
        woff2: boolean;
        otf: boolean;
    };
    status: 'idle' | 'downloading' | 'converting' | 'done' | 'error';
    files?: string[]; // paths to converted files
}

interface FontStore {
    fonts: FontData[];
    downloadPath: string;
    urlProxy: string; // For later if we need a proxy
    setDownloadPath: (path: string) => void;
    addFonts: (newFonts: FontData[]) => void;
    removeFont: (id: string) => void;
    updateFont: (id: string, updates: Partial<FontData>) => void;
    toggleFormat: (id: string, format: 'ttf' | 'woff2' | 'otf') => void;
    toggleSelection: (id: string) => void;
    clearFonts: () => void;
}

export const useFontStore = create<FontStore>((set) => ({
    fonts: [],
    downloadPath: '~/Downloads',
    urlProxy: '',
    setDownloadPath: (path) => set({ downloadPath: path }),
    addFonts: (newFonts) => set((state) => ({
        // Default selectedFormats to all false as requested
        fonts: [...state.fonts, ...newFonts.map(f => ({
            ...f,
            selectedFormats: { ttf: false, woff2: false, otf: false },
            isSelected: false
        }))]
    })),
    removeFont: (id) => set((state) => ({
        fonts: state.fonts.filter(f => f.id !== id)
    })),
    updateFont: (id, updates) => set((state) => ({
        fonts: state.fonts.map(f => f.id === id ? { ...f, ...updates } : f)
    })),
    toggleSelection: (id) => set((state) => ({
        fonts: state.fonts.map(f => f.id === id ? { ...f, isSelected: !f.isSelected } : f)
    })),
    toggleFormat: (id, format) => set((state) => ({
        fonts: state.fonts.map(f => f.id === id ? {
            ...f,
            selectedFormats: {
                ...f.selectedFormats,
                [format]: !f.selectedFormats[format]
            }
        } : f)
    })),
    clearFonts: () => set({ fonts: [] }),
}));
