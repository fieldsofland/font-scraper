
export type FontFormat = 'woff' | 'woff2' | 'ttf' | 'otf' | 'eot' | 'unknown';

const MAGIC_BYTES: Record<string, number[]> = {
    woff: [0x77, 0x4F, 0x46, 0x46], // "wOFF"
    woff2: [0x77, 0x4F, 0x46, 0x32], // "wOF2"
    ttf: [0x00, 0x01, 0x00, 0x00],
    otf: [0x4F, 0x54, 0x54, 0x4F], // "OTTO"
    eot: [0x82, 0x00], // rudimentary check
};

// @ts-ignore
import { Font } from 'fonteditor-core';
// @ts-ignore
import * as wawoff2 from 'wawoff2';

export interface FontMetadata {
    format: FontFormat;
    isVariable: boolean;
    fullName?: string;
    subfamily?: string;
    axes?: VariableAxis[];
}

export interface VariableAxis {
    tag: string;
    minValue: number;
    maxValue: number;
    defaultValue: number;
    name?: string;
}

export async function getFontMetadata(buffer: Buffer): Promise<FontMetadata> {
    const format = detectFormat(buffer);
    let isVariable = false;
    let fullName = 'Unknown Family';
    let subfamily = 'Regular';
    let axes: VariableAxis[] = [];

    try {
        let ttfBuffer = buffer;

        if (format === 'woff2') {
            const decompressed = await wawoff2.decompress(buffer);
            ttfBuffer = Buffer.from(decompressed);
        }

        // Use fonteditor-core to parse
        const font = Font.create(ttfBuffer, { type: format === 'woff2' ? 'ttf' : (format as any) });
        const data = font.get();

        // 1. Extract Names
        if (data.name) {
            if (data.name.fontFamily) fullName = data.name.fontFamily;
            if (data.name.fontSubFamily) subfamily = data.name.fontSubFamily;
            if (data.name.fullName) fullName = data.name.fullName;
        }

        // 2. Extract Variable Axes (fvar)
        // @ts-ignore
        if (data.fvar && Array.isArray(data.fvar)) {
            isVariable = true;
            // @ts-ignore
            axes = data.fvar.map((axis: any) => ({
                tag: axis.tag,
                minValue: axis.minValue,
                maxValue: axis.maxValue,
                defaultValue: axis.defaultValue,
                name: axis.axisNameID // Simplified
            }));
        }

        if (!isVariable) {
            if (hasTable(ttfBuffer, 'fvar') || hasTable(ttfBuffer, 'gvar')) {
                isVariable = true;
            }
        }

    } catch (e) {
        console.error('Error parsing metadata with fonteditor', e);
    }

    return { format, isVariable, fullName, subfamily, axes };
}

function hasTable(buffer: Buffer, tableName: string): boolean {
    if (buffer.length < 12) return false;
    const numTables = buffer.readUInt16BE(4);
    let offset = 12;
    for (let i = 0; i < numTables; i++) {
        if (offset + 16 > buffer.length) break;
        const tag = buffer.slice(offset, offset + 4).toString();
        if (tag === tableName) return true;
        offset += 16;
    }
    return false;
}

export function detectFormat(buffer: Buffer): FontFormat {
    if (!buffer || buffer.length < 4) return 'unknown';

    const bytes = [...buffer.slice(0, 4)];

    for (const [format, signature] of Object.entries(MAGIC_BYTES)) {
        if (signature.every((b, i) => b === bytes[i])) {
            return format as FontFormat;
        }
    }
    return 'unknown';
}
