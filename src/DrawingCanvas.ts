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

  private recognizedDigit: string | null = null;

  private submitCallback: ((digit: string) => void) | null = null;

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
          clientY: touch.clientY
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
          clientY: touch.clientY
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
    if (this.currentStroke.length > 5) { // Need at least 5 points for meaningful recognition
      this.strokes.push([...this.currentStroke]);
      this.recognizeDigit();
    }
    this.currentStroke = [];
  }

  private getDrawingPosition(e: MouseEvent): Vector2 | null {
    const rect: DOMRect = this.canvas.getBoundingClientRect();
    const scaleX: number = this.canvas.width / rect.width;
    const scaleY: number = this.canvas.height / rect.height;
    const x: number = (e.clientX - rect.left) * scaleX;
    const y: number = (e.clientY - rect.top) * scaleY;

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
      DrawingCanvas.createTemplate([ // 2
        [20, 20], [50, 10], [80, 20], [80, 40], [50, 60], [20, 80], [80, 90]
      ]),
      DrawingCanvas.createTemplate([ // 3
        [20, 10], [70, 10], [80, 30], [50, 50], [80, 70], [70, 90], [20, 90]
      ]),
      DrawingCanvas.createTemplate([ // 4
        [70, 10], [20, 60], [90, 60], [70, 60], [70, 90]
      ]),
      DrawingCanvas.createTemplate([ // 5
        [80, 10], [20, 10], [20, 50], [70, 50], [80, 70], [70, 90], [20, 90]
      ]),
      DrawingCanvas.createTemplate([ // 6
        [70, 10], [30, 30], [20, 60], [30, 85], [70, 85], [80, 60], [70, 40], [30, 40], [20, 60]
      ]),
      DrawingCanvas.createTemplate([ // 7
        [10, 10], [80, 10], [90, 20], [30, 90]
      ]),
      DrawingCanvas.createTemplate([ // 8
        [50, 10], [20, 30], [50, 50], [80, 30], [50, 10],
        [50, 50], [20, 70], [50, 90], [80, 70], [50, 50]
      ]),
      DrawingCanvas.createTemplate([ // 9
        [70, 60], [30, 40], [20, 20], [50, 10], [80, 20], [80, 50], [70, 80], [40, 90]
      ])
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

  public setSubmitCallback(callback: (digit: string) => void): void {
    this.submitCallback = callback;
  }

  public isInsideDrawingArea(x: number, y: number): boolean {
    const boxX: number = this.canvas.width - this.width - this.padding;
    const boxY: number = this.canvas.height - this.height - this.padding;
    return x >= boxX && x <= boxX + this.width && y >= boxY && y <= boxY + this.height;
  }
}
