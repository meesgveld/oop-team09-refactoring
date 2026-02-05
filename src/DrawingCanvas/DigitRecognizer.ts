import Vector2 from '../Vector2.js';
import { DIGIT_TEMPLATES } from './DigitTemplates.js';

/**
 * Handles digit recognition from hand-drawn strokes.
 * Contains all the recognition algorithms and template matching logic.
 */
export default class DigitRecognizer {
  private static readonly RESAMPLE_POINTS: number = 30;

  private static readonly NORMALIZE_SCALE: number = 100;

  /**
   * Recognizes a digit from a stroke.
   * @param stroke - The stroke to recognize
   * @returns The recognized digit as a string, or null if not recognized
   */
  public static recognize(stroke: Vector2[]): string | null {
    if (stroke.length < 5) {
      return null;
    }

    // Special case: check if it's a vertical line (should be "1")
    if (DigitRecognizer.isVerticalLine(stroke)) {
      return '1';
    }

    // Special case: check if it's a circle (should be "0")
    if (DigitRecognizer.isCircle(stroke)) {
      return '0';
    }

    // Normalize the stroke (scale to fixed size and center)
    const normalized: Vector2[] = DigitRecognizer.normalizeStroke(stroke);

    // Compare to all template variations and find best match
    let bestDigit: string = '0';
    let bestScore: number = Infinity;

    for (let digit: number = 0; digit <= 9; digit++) {
      const allTemplates: Vector2[][] = DigitRecognizer.getAllDigitTemplates(digit.toString());
      for (const template of allTemplates) {
        const score: number = DigitRecognizer.compareStrokes(normalized, template);
        if (score < bestScore) {
          bestScore = score;
          bestDigit = digit.toString();
        }
      }
    }

    return bestDigit;
  }

  /**
   * Checks if a stroke is primarily a vertical line (for recognizing "1")
   * @param stroke - The stroke to check
   * @returns true if the stroke is a vertical line
   */
  public static isVerticalLine(stroke: Vector2[]): boolean {
    if (stroke.length < 5) {
      return false;
    }

    // Get bounding box
    let minX: number = Infinity;
    let minY: number = Infinity;
    let maxX: number = -Infinity;
    let maxY: number = -Infinity;
    for (const point of stroke) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    const width: number = maxX - minX;
    const height: number = maxY - minY;

    // A vertical line has much more height than width
    // Height should be at least 3x the width, and width should be small
    if (height > width * 3 && width < 30) {
      return true;
    }

    return false;
  }

  /**
   * Checks if a stroke is a circle (for recognizing "0")
   * @param stroke - The stroke to check
   * @returns true if the stroke is a circle
   */
  public static isCircle(stroke: Vector2[]): boolean {
    if (stroke.length < 10) {
      return false;
    }

    // Get bounding box
    let minX: number = Infinity;
    let minY: number = Infinity;
    let maxX: number = -Infinity;
    let maxY: number = -Infinity;
    for (const point of stroke) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    const width: number = maxX - minX;
    const height: number = maxY - minY;

    // Circle should be roughly as wide as tall
    if (Math.abs(width - height) > Math.max(width, height) * 0.25) {
      return false;
    }

    // Check that all points are roughly equidistant from center
    const centerX: number = minX + width / 2;
    const centerY: number = minY + height / 2;
    const radii: number[] = stroke.map((p: Vector2) =>
      Math.sqrt((p.x - centerX) ** 2 + (p.y - centerY) ** 2));
    const avgRadius: number = radii.reduce((a: number, b: number) => a + b, 0) / radii.length;
    const maxDev: number = Math.max(...radii.map((r: number) => Math.abs(r - avgRadius)));

    // If all points are within 25% of the average radius, it's a circle
    if (maxDev < avgRadius * 0.25) {
      return true;
    }
    return false;
  }

  /**
   * Normalizes a stroke by scaling it to a fixed size and resampling.
   * @param stroke - The stroke to normalize
   * @returns The normalized stroke
   */
  public static normalizeStroke(stroke: Vector2[]): Vector2[] {
    if (stroke.length === 0) {
      return [];
    }

    // Get bounding box
    let minX: number = Infinity;
    let minY: number = Infinity;
    let maxX: number = -Infinity;
    let maxY: number = -Infinity;
    for (const point of stroke) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    const width: number = maxX - minX;
    const height: number = maxY - minY;

    // Scale and center the stroke
    const normalized: Vector2[] = [];
    for (const point of stroke) {
      const x: number = ((point.x - minX) / Math.max(width, 1)) * DigitRecognizer.NORMALIZE_SCALE;
      const y: number = ((point.y - minY) / Math.max(height, 1)) * DigitRecognizer.NORMALIZE_SCALE;
      normalized.push(new Vector2(x, y));
    }

    // Resample to fixed number of points for consistent comparison
    return DigitRecognizer.resampleStroke(normalized, DigitRecognizer.RESAMPLE_POINTS);
  }

  /**
   * Resamples a stroke to have a fixed number of evenly-spaced points.
   * @param stroke - The stroke to resample
   * @param numPoints - The number of points in the resampled stroke
   * @returns The resampled stroke
   */
  public static resampleStroke(stroke: Vector2[], numPoints: number): Vector2[] {
    if (stroke.length === 0) {
      return [];
    }

    const resampled: Vector2[] = [stroke[0]!];

    // Calculate total path length
    let totalLength: number = 0;
    for (let i: number = 1; i < stroke.length; i++) {
      const p1: Vector2 | undefined = stroke[i - 1];
      const p2: Vector2 | undefined = stroke[i];
      if (p1 && p2) {
        totalLength += Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
      }
    }

    const segmentLength: number = totalLength / (numPoints - 1);
    let currentLength: number = 0;
    let targetLength: number = segmentLength;

    for (let i: number = 1; i < stroke.length; i++) {
      const p1: Vector2 | undefined = stroke[i - 1];
      const p2: Vector2 | undefined = stroke[i];
      if (!p1 || !p2) {
        continue;
      }

      const dist: number = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);

      while (currentLength + dist >= targetLength && resampled.length < numPoints) {
        const t: number = (targetLength - currentLength) / dist;
        const x: number = p1.x + t * (p2.x - p1.x);
        const y: number = p1.y + t * (p2.y - p1.y);
        resampled.push(new Vector2(x, y));
        targetLength += segmentLength;
      }

      currentLength += dist;
    }

    // Ensure we have exactly numPoints
    while (resampled.length < numPoints) {
      const last: Vector2 | undefined = stroke[stroke.length - 1];
      if (last) {
        resampled.push(new Vector2(last.x, last.y));
      }
    }

    return resampled.slice(0, numPoints);
  }

  /**
   * Compares two strokes and returns a distance score.
   * @param stroke1 - The first stroke
   * @param stroke2 - The second stroke
   * @returns The average distance between corresponding points
   */
  public static compareStrokes(stroke1: Vector2[], stroke2: Vector2[]): number {
    if (stroke1.length !== stroke2.length) {
      return Infinity;
    }

    let totalDistance: number = 0;
    for (let i: number = 0; i < stroke1.length; i++) {
      const p1: Vector2 | undefined = stroke1[i];
      const p2: Vector2 | undefined = stroke2[i];
      if (p1 && p2) {
        totalDistance += Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
      }
    }

    return totalDistance / stroke1.length;
  }

  /**
   * Converts raw coordinate array to Vector2 array.
   * @param coords - Array of [x, y] coordinate pairs
   * @returns Array of Vector2 points
   */
  public static createTemplate(coords: number[][]): Vector2[] {
    const points: Vector2[] = [];
    for (const coord of coords) {
      if (coord.length >= 2 && coord[0] !== undefined && coord[1] !== undefined) {
        points.push(new Vector2(coord[0], coord[1]));
      }
    }
    return points;
  }

  /**
   * Gets all template variations for a digit.
   * @param digit - The digit (0-9) as a string
   * @returns Array of template strokes for the digit
   */
  public static getAllDigitTemplates(digit: string): Vector2[][] {
    const digitIndex: number = parseInt(digit, 10);
    const digitTemplates: number[][][] | undefined = DIGIT_TEMPLATES[digitIndex];
    if (!digitTemplates || digitTemplates.length === 0) {
      return [];
    }

    return digitTemplates.map((coords: number[][]) =>
      DigitRecognizer.resampleStroke(DigitRecognizer.createTemplate(coords),
        DigitRecognizer.RESAMPLE_POINTS));
  }

  /**
   * Gets the first template for a digit (for backward compatibility).
   * @param digit - The digit (0-9) as a string
   * @returns The first template stroke for the digit
   */
  public static getDigitTemplate(digit: string): Vector2[] {
    const allTemplates: Vector2[][] = DigitRecognizer.getAllDigitTemplates(digit);
    if (allTemplates.length === 0) {
      return [];
    }
    return allTemplates[0]!;
  }
}
