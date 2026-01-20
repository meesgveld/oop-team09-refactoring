import Vector2 from './Vector2.js';

/**
 * Handles drawing input for digit recognition
 */
export default class DrawingCanvas {
  private canvas: HTMLCanvasElement;

  private ctx: CanvasRenderingContext2D;

  private isDrawing: boolean = false;

  private strokes: Vector2[][] = [];

  private currentStroke: Vector2[] = [];

  private readonly width: number = 150;

  private readonly height: number = 150;

  private readonly padding: number = 10;

  private readonly backspaceButtonSize: number = 40;

  private recognizedDigit: string | null = null;

  private submitCallback: ((digit: string) => void) | null = null;

  private backspaceCallback: (() => void) | null = null;

  public constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Mouse events
    this.canvas.addEventListener('mousedown', (e: MouseEvent) => this.onDrawStart(e));
    this.canvas.addEventListener('mousemove', (e: MouseEvent) => this.onDrawMove(e));
    this.canvas.addEventListener('mouseup', () => this.onDrawEnd());
    this.canvas.addEventListener('mouseleave', () => this.onDrawEnd());

    // Touch events for mobile support
    this.canvas.addEventListener('touchstart', (e: TouchEvent) => {
      e.preventDefault();
      const touch: Touch | undefined = e.touches[0];
      if (touch) {
        const mouseEvent: MouseEvent = new MouseEvent('mousedown', {
          clientX: touch.clientX,
          clientY: touch.clientY,
        });
        this.onDrawStart(mouseEvent);
      }
    });

    this.canvas.addEventListener('touchmove', (e: TouchEvent) => {
      e.preventDefault();
      const touch: Touch | undefined = e.touches[0];
      if (touch) {
        const mouseEvent: MouseEvent = new MouseEvent('mousemove', {
          clientX: touch.clientX,
          clientY: touch.clientY,
        });
        this.onDrawMove(mouseEvent);
      }
    });

    this.canvas.addEventListener('touchend', (e: TouchEvent) => {
      e.preventDefault();
      this.onDrawEnd();
    });
  }

  private onDrawStart(e: MouseEvent): void {
    const pos: Vector2 | null = this.getDrawingPosition(e);
    if (!pos) {
      return;
    }

    this.isDrawing = true;
    this.currentStroke = [pos];
  }

  private onDrawMove(e: MouseEvent): void {
    if (!this.isDrawing) {
      return;
    }

    const pos: Vector2 | null = this.getDrawingPosition(e);
    if (!pos) {
      return;
    }

    this.currentStroke.push(pos);
    this.redraw();
  }

  private onDrawEnd(): void {
    if (!this.isDrawing) {
      return;
    }

    this.isDrawing = false;
    if (this.currentStroke.length > 5) {
      // Need at least 5 points for meaningful recognition
      this.strokes.push([...this.currentStroke]);
      this.recognizeDigit();
    }
    this.currentStroke = [];
  }

  /**
   * Calculates canvas coordinates accounting for object-fit: contain
   * @returns The canvas coordinates as an object with x and y properties,
   * or null if outside the canvas area.
   */
  private getCanvasCoordinates(e: MouseEvent): { x: number; y: number } | null {
    const rect: DOMRect = this.canvas.getBoundingClientRect();

    // Calculate actual rendered size (accounting for object-fit: contain)
    const canvasAspect: number = this.canvas.width / this.canvas.height;
    const rectAspect: number = rect.width / rect.height;

    let renderWidth: number;
    let renderHeight: number;
    let offsetX: number;
    let offsetY: number;

    if (rectAspect > canvasAspect) {
      // Window is wider than canvas aspect - black bars on left/right
      renderHeight = rect.height;
      renderWidth = rect.height * canvasAspect;
      offsetX = (rect.width - renderWidth) / 2;
      offsetY = 0;
    } else {
      // Window is taller than canvas aspect - black bars on top/bottom
      renderWidth = rect.width;
      renderHeight = rect.width / canvasAspect;
      offsetX = 0;
      offsetY = (rect.height - renderHeight) / 2;
    }

    // Calculate position relative to actual rendered canvas area
    const relX: number = e.clientX - rect.left - offsetX;
    const relY: number = e.clientY - rect.top - offsetY;

    // Check if click is within the actual canvas area
    if (relX < 0 || relX > renderWidth || relY < 0 || relY > renderHeight) {
      return null;
    }

    // Scale to canvas coordinates
    const x: number = (relX / renderWidth) * this.canvas.width;
    const y: number = (relY / renderHeight) * this.canvas.height;

    return { x, y };
  }

  private getDrawingPosition(e: MouseEvent): Vector2 | null {
    const coords: { x: number; y: number } | null = this.getCanvasCoordinates(e);
    if (!coords) {
      return null;
    }

    const { x, y } = coords;

    // Check if click is within the drawing box
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;

    if (x >= boxX && x <= boxX + this.width && y >= boxY && y <= boxY + this.height) {
      // Return position relative to the drawing box
      return new Vector2(x - boxX, y - boxY);
    }

    return null;
  }

  private redraw(): void {
    // Don't clear the entire canvas, just redraw the drawing box
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;

    // Clear only the drawing box area
    this.ctx.clearRect(boxX, boxY, this.width, this.height);

    // Redraw all strokes
    this.ctx.save();
    this.ctx.translate(boxX, boxY);
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    for (const stroke of this.strokes) {
      if (stroke.length < 2) {
        continue;
      }
      this.ctx.beginPath();
      const firstPoint: Vector2 | undefined = stroke[0];
      if (!firstPoint) {
        continue;
      }
      this.ctx.moveTo(firstPoint.x, firstPoint.y);
      for (let i: number = 1; i < stroke.length; i++) {
        const point: Vector2 | undefined = stroke[i];
        if (point) {
          this.ctx.lineTo(point.x, point.y);
        }
      }
      this.ctx.stroke();
    }

    // Draw current stroke
    if (this.currentStroke.length > 1) {
      this.ctx.beginPath();
      const firstPoint: Vector2 | undefined = this.currentStroke[0];
      if (firstPoint) {
        this.ctx.moveTo(firstPoint.x, firstPoint.y);
        for (let i: number = 1; i < this.currentStroke.length; i++) {
          const point: Vector2 | undefined = this.currentStroke[i];
          if (point) {
            this.ctx.lineTo(point.x, point.y);
          }
        }
        this.ctx.stroke();
      }
    }

    this.ctx.restore();
  }

  private recognizeDigit(): void {
    if (this.strokes.length === 0) {
      return;
    }

    // Simple pattern matching for digit recognition
    const digit: string | null = this.simpleDigitRecognition();
    if (digit !== null) {
      this.recognizedDigit = digit;

      // Show recognition feedback briefly before clearing
      setTimeout(() => {
        if (this.submitCallback) {
          this.submitCallback(digit);
        }
        // Clear after recognition with small delay so user can see what was recognized
        setTimeout(() => this.clear(), 500);
      }, 200);
    }
  }

  private simpleDigitRecognition(): string | null {
    if (this.strokes.length === 0) {
      return null;
    }

    // Get the last stroke (the one just drawn)
    const stroke: Vector2[] | undefined = this.strokes[this.strokes.length - 1];
    if (!stroke || stroke.length < 5) {
      return null;
    }

    // Special case: check if it's a vertical line (should be "1")
    if (DrawingCanvas.isVerticalLine(stroke)) {
      return '1';
    }

    // Special case: check if it's a circle (should be "0")
    if (DrawingCanvas.isCircle(stroke)) {
      return '0';
    }

    // Normalize the stroke (scale to fixed size and center)
    const normalized: Vector2[] = DrawingCanvas.normalizeStroke(stroke);

    // Compare to each digit template and find best match
    let bestDigit: string = '0';
    let bestScore: number = Infinity;

    for (let digit: number = 0; digit <= 9; digit++) {
      const template: Vector2[] = DrawingCanvas.getDigitTemplate(digit.toString());
      const score: number = DrawingCanvas.compareStrokes(normalized, template);

      if (score < bestScore) {
        bestScore = score;
        bestDigit = digit.toString();
      }
    }

    return bestDigit;
  }

  /**
   * Checks if a stroke is primarily a vertical line (for recognizing "1")
   * @param stroke - The stroke to check
   * @returns true if the stroke is a vertical line
   */
  private static isVerticalLine(stroke: Vector2[]): boolean {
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

  private static normalizeStroke(stroke: Vector2[]): Vector2[] {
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
    const scale: number = 100; // Normalize to 100x100 box

    // Scale and center the stroke
    const normalized: Vector2[] = [];
    for (const point of stroke) {
      const x: number = ((point.x - minX) / Math.max(width, 1)) * scale;
      const y: number = ((point.y - minY) / Math.max(height, 1)) * scale;
      normalized.push(new Vector2(x, y));
    }

    // Resample to fixed number of points (30) for consistent comparison
    return DrawingCanvas.resampleStroke(normalized, 30);
  }

  /**
   * Checks if a stroke is a circle (for recognizing "0")
   * @param stroke - The stroke to check
   * @returns true if the stroke is a circle
   */
  private static isCircle(stroke: Vector2[]): boolean {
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

  private static resampleStroke(stroke: Vector2[], numPoints: number): Vector2[] {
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

  private static compareStrokes(stroke1: Vector2[], stroke2: Vector2[]): number {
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

  private static getDigitTemplate(digit: string): Vector2[] {
    // Pre-defined templates for digits 0-9 (normalized to 100x100)
    // These represent typical drawing patterns
    const templates: Vector2[][] = [
      DrawingCanvas.createCircleTemplate(), // 0
      DrawingCanvas.createLineTemplate(50, 10, 50, 90), // 1 - Vertical line
      DrawingCanvas.createTemplate([
        // 2
        [20, 20],
        [50, 10],
        [80, 20],
        [80, 40],
        [50, 60],
        [20, 80],
        [80, 90],
      ]),
      DrawingCanvas.createTemplate([
        // 3
        [20, 10],
        [70, 10],
        [80, 30],
        [50, 50],
        [80, 70],
        [70, 90],
        [20, 90],
      ]),
      DrawingCanvas.createTemplate([
        // 4
        [70, 10],
        [20, 60],
        [90, 60],
        [70, 60],
        [70, 90],
      ]),
      DrawingCanvas.createTemplate([
        // 5
        [80, 10],
        [20, 10],
        [20, 50],
        [70, 50],
        [80, 70],
        [70, 90],
        [20, 90],
      ]),
      DrawingCanvas.createTemplate([
        // 6
        [70, 10],
        [30, 30],
        [20, 60],
        [30, 85],
        [70, 85],
        [80, 60],
        [70, 40],
        [30, 40],
        [20, 60],
      ]),
      DrawingCanvas.createTemplate([
        // 7
        [10, 10],
        [80, 10],
        [90, 20],
        [30, 90],
      ]),
      DrawingCanvas.createTemplate([
        // 8
        [50, 10],
        [20, 30],
        [50, 50],
        [80, 30],
        [50, 10],
        [50, 50],
        [20, 70],
        [50, 90],
        [80, 70],
        [50, 50],
      ]),
      DrawingCanvas.createTemplate([
        // 9
        [70, 60],
        [30, 40],
        [20, 20],
        [50, 10],
        [80, 20],
        [80, 50],
        [70, 80],
        [40, 90],
      ]),
    ];

    const digitIndex: number = parseInt(digit, 10);
    const template: Vector2[] | undefined = templates[digitIndex];
    if (!template) {
      return [];
    }

    // Resample template to 30 points for consistent comparison
    return DrawingCanvas.resampleStroke(template, 30);
  }

  private static createCircleTemplate(): Vector2[] {
    const points: Vector2[] = [];
    const centerX: number = 50;
    const centerY: number = 50;
    const radius: number = 40;

    for (let angle: number = 0; angle <= Math.PI * 2; angle += Math.PI / 16) {
      const x: number = centerX + radius * Math.cos(angle);
      const y: number = centerY + radius * Math.sin(angle);
      points.push(new Vector2(x, y));
    }

    return points;
  }

  private static createLineTemplate(x1: number, y1: number, x2: number, y2: number): Vector2[] {
    const points: Vector2[] = [];
    const steps: number = 30;

    for (let i: number = 0; i <= steps; i++) {
      const t: number = i / steps;
      const x: number = x1 + t * (x2 - x1);
      const y: number = y1 + t * (y2 - y1);
      points.push(new Vector2(x, y));
    }

    return points;
  }

  private static createTemplate(coords: number[][]): Vector2[] {
    const points: Vector2[] = [];
    for (const coord of coords) {
      if (coord.length >= 2 && coord[0] !== undefined && coord[1] !== undefined) {
        points.push(new Vector2(coord[0], coord[1]));
      }
    }
    return points;
  }

  public clear(): void {
    this.strokes = [];
    this.currentStroke = [];
    this.recognizedDigit = null;

    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;
    this.ctx.clearRect(boxX, boxY, this.width, this.height);
  }

  public render(): void {
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;

    this.ctx.save();

    // Draw box background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(boxX, boxY, this.width, this.height);

    // Draw box border
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(boxX, boxY, this.width, this.height);

    // Draw instruction text
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '12px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Draw digit here', boxX + this.width / 2, boxY - 5);

    // Draw backspace button to the left of the drawing canvas
    const backspaceX: number = boxX - this.backspaceButtonSize - 10;
    const backspaceY: number = boxY + this.height - this.backspaceButtonSize;
    this.renderBackspaceButton(backspaceX, backspaceY);

    // Show recognized digit if available
    if (this.recognizedDigit !== null) {
      this.ctx.fillStyle = '#00FF00';
      this.ctx.font = 'bold 48px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(this.recognizedDigit, boxX + this.width / 2, boxY + this.height / 2);
    }

    this.ctx.restore();

    // Redraw strokes
    if (this.strokes.length > 0 || this.currentStroke.length > 0) {
      this.redraw();
    }
  }

  /**
   * Renders the backspace button
   */
  private renderBackspaceButton(x: number, y: number): void {
    const size: number = this.backspaceButtonSize;

    // Button background
    this.ctx.fillStyle = 'rgba(139, 0, 0, 0.8)'; // Dark red
    this.ctx.fillRect(x, y, size, size);

    // Button border
    this.ctx.strokeStyle = '#FF6666';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x, y, size, size);

    // Draw X icon
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';

    const centerX: number = x + size / 2;
    const centerY: number = y + size / 2;
    const xSize: number = size * 0.3;

    this.ctx.beginPath();
    this.ctx.moveTo(centerX - xSize, centerY - xSize);
    this.ctx.lineTo(centerX + xSize, centerY + xSize);
    this.ctx.moveTo(centerX + xSize, centerY - xSize);
    this.ctx.lineTo(centerX - xSize, centerY + xSize);
    this.ctx.stroke();
  }

  /**
   * Gets the bounds of the backspace button
   * @returns The bounds of the backspace button as an object with
   * x, y, width, and height properties.
   */
  private getBackspaceButtonBounds(): { x: number; y: number; width: number; height: number } {
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;
    return {
      x: boxX - this.backspaceButtonSize - 10,
      y: boxY + this.height - this.backspaceButtonSize,
      width: this.backspaceButtonSize,
      height: this.backspaceButtonSize,
    };
  }

  /**
   * Checks if coordinates are inside the backspace button
   * @param x - The x coordinate to check
   * @param y - The y coordinate to check
   * @returns True if the coordinates are inside the backspace button, otherwise false
   */
  public isInsideBackspaceButton(x: number, y: number): boolean {
    const bounds: {
      x: number;
      y: number;
      width: number;
      height: number;
    } = this.getBackspaceButtonBounds();
    return (
      x >= bounds.x &&
      x <= bounds.x + bounds.width &&
      y >= bounds.y &&
      y <= bounds.y + bounds.height
    );
  }

  /**
   * Handles a click and returns true if backspace was clicked
   * @param x - The x coordinate of the click
   * @param y - The y coordinate of the click
   * @returns True if the backspace button was clicked, otherwise false
   */
  public handleClick(x: number, y: number): boolean {
    if (this.isInsideBackspaceButton(x, y)) {
      if (this.backspaceCallback) {
        this.backspaceCallback();
      }
      return true;
    }
    return false;
  }

  public setSubmitCallback(callback: (digit: string) => void): void {
    this.submitCallback = callback;
  }

  public setBackspaceCallback(callback: () => void): void {
    this.backspaceCallback = callback;
  }

  public isInsideDrawingArea(x: number, y: number): boolean {
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;
    return x >= boxX && x <= boxX + this.width && y >= boxY && y <= boxY + this.height;
  }
}
