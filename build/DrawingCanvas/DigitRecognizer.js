import Vector2 from '../Vector2.js';
import { DIGIT_TEMPLATES } from './DigitTemplates.js';
export default class DigitRecognizer {
    static RESAMPLE_POINTS = 30;
    static NORMALIZE_SCALE = 100;
    static recognize(stroke) {
        if (stroke.length < 5) {
            return null;
        }
        if (DigitRecognizer.isVerticalLine(stroke)) {
            return '1';
        }
        if (DigitRecognizer.isCircle(stroke)) {
            return '0';
        }
        const normalized = DigitRecognizer.normalizeStroke(stroke);
        let bestDigit = '0';
        let bestScore = Infinity;
        for (let digit = 0; digit <= 9; digit++) {
            const allTemplates = DigitRecognizer.getAllDigitTemplates(digit.toString());
            for (const template of allTemplates) {
                const score = DigitRecognizer.compareStrokes(normalized, template);
                if (score < bestScore) {
                    bestScore = score;
                    bestDigit = digit.toString();
                }
            }
        }
        return bestDigit;
    }
    static isVerticalLine(stroke) {
        if (stroke.length < 5) {
            return false;
        }
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of stroke) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }
        const width = maxX - minX;
        const height = maxY - minY;
        if (height > width * 3 && width < 30) {
            return true;
        }
        return false;
    }
    static isCircle(stroke) {
        if (stroke.length < 10) {
            return false;
        }
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of stroke) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }
        const width = maxX - minX;
        const height = maxY - minY;
        if (Math.abs(width - height) > Math.max(width, height) * 0.25) {
            return false;
        }
        const centerX = minX + width / 2;
        const centerY = minY + height / 2;
        const radii = stroke.map((p) => Math.sqrt((p.x - centerX) ** 2 + (p.y - centerY) ** 2));
        const avgRadius = radii.reduce((a, b) => a + b, 0) / radii.length;
        const maxDev = Math.max(...radii.map((r) => Math.abs(r - avgRadius)));
        if (maxDev < avgRadius * 0.25) {
            return true;
        }
        return false;
    }
    static normalizeStroke(stroke) {
        if (stroke.length === 0) {
            return [];
        }
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of stroke) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }
        const width = maxX - minX;
        const height = maxY - minY;
        const normalized = [];
        for (const point of stroke) {
            const x = ((point.x - minX) / Math.max(width, 1)) * DigitRecognizer.NORMALIZE_SCALE;
            const y = ((point.y - minY) / Math.max(height, 1)) * DigitRecognizer.NORMALIZE_SCALE;
            normalized.push(new Vector2(x, y));
        }
        return DigitRecognizer.resampleStroke(normalized, DigitRecognizer.RESAMPLE_POINTS);
    }
    static resampleStroke(stroke, numPoints) {
        if (stroke.length === 0) {
            return [];
        }
        const resampled = [stroke[0]];
        let totalLength = 0;
        for (let i = 1; i < stroke.length; i++) {
            const p1 = stroke[i - 1];
            const p2 = stroke[i];
            if (p1 && p2) {
                totalLength += Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
            }
        }
        const segmentLength = totalLength / (numPoints - 1);
        let currentLength = 0;
        let targetLength = segmentLength;
        for (let i = 1; i < stroke.length; i++) {
            const p1 = stroke[i - 1];
            const p2 = stroke[i];
            if (!p1 || !p2) {
                continue;
            }
            const dist = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
            while (currentLength + dist >= targetLength && resampled.length < numPoints) {
                const t = (targetLength - currentLength) / dist;
                const x = p1.x + t * (p2.x - p1.x);
                const y = p1.y + t * (p2.y - p1.y);
                resampled.push(new Vector2(x, y));
                targetLength += segmentLength;
            }
            currentLength += dist;
        }
        while (resampled.length < numPoints) {
            const last = stroke[stroke.length - 1];
            if (last) {
                resampled.push(new Vector2(last.x, last.y));
            }
        }
        return resampled.slice(0, numPoints);
    }
    static compareStrokes(stroke1, stroke2) {
        if (stroke1.length !== stroke2.length) {
            return Infinity;
        }
        let totalDistance = 0;
        for (let i = 0; i < stroke1.length; i++) {
            const p1 = stroke1[i];
            const p2 = stroke2[i];
            if (p1 && p2) {
                totalDistance += Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
            }
        }
        return totalDistance / stroke1.length;
    }
    static createTemplate(coords) {
        const points = [];
        for (const coord of coords) {
            if (coord.length >= 2 && coord[0] !== undefined && coord[1] !== undefined) {
                points.push(new Vector2(coord[0], coord[1]));
            }
        }
        return points;
    }
    static getAllDigitTemplates(digit) {
        const digitIndex = parseInt(digit, 10);
        const digitTemplates = DIGIT_TEMPLATES[digitIndex];
        if (!digitTemplates || digitTemplates.length === 0) {
            return [];
        }
        return digitTemplates.map((coords) => DigitRecognizer.resampleStroke(DigitRecognizer.createTemplate(coords), DigitRecognizer.RESAMPLE_POINTS));
    }
    static getDigitTemplate(digit) {
        const allTemplates = DigitRecognizer.getAllDigitTemplates(digit);
        if (allTemplates.length === 0) {
            return [];
        }
        return allTemplates[0];
    }
}
//# sourceMappingURL=DigitRecognizer.js.map