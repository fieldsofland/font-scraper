
import { Font } from 'fonteditor-core';
// @ts-ignore
import * as wawoff2 from 'wawoff2';
import { detectFormat, FontFormat } from './detector';

export async function convertFont(buffer: Buffer, toFormat: FontFormat): Promise<Buffer> {
    const inputFormat = detectFormat(buffer);

    // If it's already the target format, return it (unless normalization is desired)
    if (inputFormat === toFormat) return buffer;

    // WOFF2 Handling
    if (inputFormat === 'woff2') {
        // Decompress WOFF2 to TTF first
        const ttfBuffer = await wawoff2.decompress(buffer);
        if (toFormat === 'ttf') return Buffer.from(ttfBuffer);

        // If target is not TTF, proceed with TTF as intermediate
        return convertFromTtf(Buffer.from(ttfBuffer), toFormat);
    }

    // If target is WOFF2
    if (toFormat === 'woff2') {
        let ttfBuffer = buffer;
        if (inputFormat !== 'ttf') {
            ttfBuffer = await convertToTtf(buffer, inputFormat);
        }
        return Buffer.from(await wawoff2.compress(ttfBuffer));
    }

    // General conversion via fonteditor-core
    return convertGeneric(buffer, inputFormat, toFormat);
}

async function convertToTtf(buffer: Buffer, format: FontFormat): Promise<Buffer> {
    if (format === 'ttf') return buffer;
    // fonteditor-core handles woff, eot, otf to ttf
    const font = Font.create(buffer, { type: format as any });
    const output = font.write({ type: 'ttf' });
    return Buffer.from(output as any);
}

function convertFromTtf(ttfBuffer: Buffer, toFormat: FontFormat): Buffer {
    const font = Font.create(ttfBuffer, { type: 'ttf' });
    const output = font.write({ type: toFormat as any });
    return Buffer.from(output as any);
}

function convertGeneric(buffer: Buffer, inputFormat: FontFormat, outputFormat: FontFormat): Buffer {
    const font = Font.create(buffer, { type: inputFormat as any });
    const output = font.write({ type: outputFormat as any });
    return Buffer.from(output as any);
}
