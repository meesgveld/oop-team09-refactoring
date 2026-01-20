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
      const touch = e.touches[0];
      if (touch) {
        const mouseEvent = new MouseEvent('mousedown', {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        this.onDrawStart(mouseEvent);
      }
    });

    this.canvas.addEventListener('touchmove', (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      if (touch) {
        const mouseEvent = new MouseEvent('mousemove', {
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
    const pos = this.getDrawingPosition(e);
    if (!pos) return;

    this.isDrawing = true;
    this.currentStroke = [pos];
  }

  private onDrawMove(e: MouseEvent): void {
    if (!this.isDrawing) return;

    const pos = this.getDrawingPosition(e);
    if (!pos) return;

    this.currentStroke.push(pos);
    this.redraw();
  }

  private onDrawEnd(): void {
    if (!this.isDrawing) return;

    this.isDrawing = false;
    if (this.currentStroke.length > 5) { // Need at least 5 points for meaningful recognition
      this.strokes.push([...this.currentStroke]);
      this.recognizeDigit();
    }
    this.currentStroke = [];
  }

  private getDrawingPosition(e: MouseEvent): Vector2 | null {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if click is within the drawing box
    const boxX = this.canvas.width - this.width - this.padding;
    const boxY = this.canvas.height - this.height - this.padding;

    if (x >= boxX && x <= boxX + this.width && y >= boxY && y <= boxY + this.height) {
      // Return position relative to the drawing box
      return new Vector2(x - boxX, y - boxY);
    }

    return null;
  }

  private redraw(): void {
    // Don't clear the entire canvas, just redraw the drawing box
    const boxX = this.canvas.width - this.width - this.padding;
    const boxY = this.canvas.height - this.height - this.padding;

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
      if (stroke.length < 2) continue;
      this.ctx.beginPath();
      const firstPoint = stroke[0];
      if (!firstPoint) continue;
      this.ctx.moveTo(firstPoint.x, firstPoint.y);
      for (let i = 1; i < stroke.length; i++) {
        const point = stroke[i];
        if (point) {
          this.ctx.lineTo(point.x, point.y);
        }
      }
      this.ctx.stroke();
    }

    // Draw current stroke
    if (this.currentStroke.length > 1) {
      this.ctx.beginPath();
      const firstPoint = this.currentStroke[0];
      if (firstPoint) {
        this.ctx.moveTo(firstPoint.x, firstPoint.y);
        for (let i = 1; i < this.currentStroke.length; i++) {
          const point = this.currentStroke[i];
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
    if (this.strokes.length === 0) return;

    // Simple pattern matching for digit recognition
    const digit = this.simpleDigitRecognition();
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
    if (this.strokes.length === 0) return null;

    // Get the last stroke (the one just drawn)
    const stroke = this.strokes[this.strokes.length - 1];
    if (!stroke || stroke.length < 5) return null;

    // Normalize the stroke (scale to fixed size and center)
    const normalized = this.normalizeStroke(stroke);

    // Compare to each digit template and find best match
    let bestDigit = '0';
    let bestScore = Infinity;

    for (let digit = 0; digit <= 9; digit++) {
      const template = this.getDigitTemplate(digit.toString());
      const score = this.compareStrokes(normalized, template);

      if (score < bestScore) {
        bestScore = score;
        bestDigit = digit.toString();
      }
    }

    return bestDigit;
  }

  private normalizeStroke(stroke: Vector2[]): Vector2[] {
    if (stroke.length === 0) return [];

    // Get bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const point of stroke) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    const width = maxX - minX;
    const height = maxY - minY;
    const scale = 100; // Normalize to 100x100 box

    // Scale and center the stroke
    const normalized: Vector2[] = [];
    for (const point of stroke) {
      const x = ((point.x - minX) / Math.max(width, 1)) * scale;
      const y = ((point.y - minY) / Math.max(height, 1)) * scale;
      normalized.push(new Vector2(x, y));
    }

    // Resample to fixed number of points (30) for consistent comparison
    return this.resampleStroke(normalized, 30);
  }

  private resampleStroke(stroke: Vector2[], numPoints: number): Vector2[] {
    if (stroke.length === 0) return [];

    const resampled: Vector2[] = [stroke[0]!];

    // Calculate total path length
    let totalLength = 0;
    for (let i = 1; i < stroke.length; i++) {
      const p1 = stroke[i - 1];
      const p2 = stroke[i];
      if (p1 && p2) {
        totalLength += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
      }
    }

    const segmentLength = totalLength / (numPoints - 1);
    let currentLength = 0;
    let targetLength = segmentLength;

    for (let i = 1; i < stroke.length; i++) {
      const p1 = stroke[i - 1];
      const p2 = stroke[i];
      if (!p1 || !p2) continue;

      const dist = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));

      while (currentLength + dist >= targetLength && resampled.length < numPoints) {
        const t = (targetLength - currentLength) / dist;
        const x = p1.x + t * (p2.x - p1.x);
        const y = p1.y + t * (p2.y - p1.y);
        resampled.push(new Vector2(x, y));
        targetLength += segmentLength;
      }

      currentLength += dist;
    }

    // Ensure we have exactly numPoints
    while (resampled.length < numPoints) {
      const last = stroke[stroke.length - 1];
      if (last) resampled.push(new Vector2(last.x, last.y));
    }

    return resampled.slice(0, numPoints);
  }

  private compareStrokes(stroke1: Vector2[], stroke2: Vector2[]): number {
    if (stroke1.length !== stroke2.length) return Infinity;

    let totalDistance = 0;
    for (let i = 0; i < stroke1.length; i++) {
      const p1 = stroke1[i];
      const p2 = stroke2[i];
      if (p1 && p2) {
        totalDistance += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
      }
    }

    return totalDistance / stroke1.length;
  }

  private getDigitTemplate(digit: string): Vector2[] {
    // Pre-defined templates for digits 0-9 (normalized to 100x100)
    // These represent typical drawing patterns
    const templates: { [key: string]: Vector2[] } = {
      '0': this.createCircleTemplate(),
      '1': this.createLineTemplate(50, 10, 50, 90), // Vertical line
      '2': this.createTemplate([
        [20, 20], [50, 10], [80, 20], [80, 40], [50, 60], [20, 80], [80, 90]
      ]),
      '3': this.createTemplate([
        [20, 10], [70, 10], [80, 30], [50, 50], [80, 70], [70, 90], [20, 90]
      ]),
      '4': this.createTemplate([
        [70, 10], [20, 60], [90, 60], [70, 60], [70, 90]
      ]),
      '5': this.createTemplate([
        [80, 10], [20, 10], [20, 50], [70, 50], [80, 70], [70, 90], [20, 90]
      ]),
      '6': this.createTemplate([
        [70, 10], [30, 30], [20, 60], [30, 85], [70, 85], [80, 60], [70, 40], [30, 40], [20, 60]
      ]),
      '7': this.createTemplate([
        [10, 10], [80, 10], [90, 20], [30, 90]
      ]),
      '8': this.createTemplate([
        [50, 10], [20, 30], [50, 50], [80, 30], [50, 10], [50, 50], [20, 70], [50, 90], [80, 70], [50, 50]
      ]),
      '9': this.createTemplate([
        [70, 60], [30, 40], [20, 20], [50, 10], [80, 20], [80, 50], [70, 80], [40, 90]
      ])
    };

    const template = templates[digit];
    if (!template) return [];

    // Resample template to 30 points for consistent comparison
    return this.resampleStroke(template, 30);
  }

  private createCircleTemplate(): Vector2[] {
    const points: Vector2[] = [];
    const centerX = 50;
    const centerY = 50;
    const radius = 40;

    for (let angle = 0; angle <= Math.PI * 2; angle += Math.PI / 16) {
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      points.push(new Vector2(x, y));
    }

    return points;
  }

  private createLineTemplate(x1: number, y1: number, x2: number, y2: number): Vector2[] {
    const points: Vector2[] = [];
    const steps = 30;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x1 + t * (x2 - x1);
      const y = y1 + t * (y2 - y1);
      points.push(new Vector2(x, y));
    }

    return points;
  }

  private createTemplate(coords: number[][]): Vector2[] {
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

    const boxX = this.canvas.width - this.width - this.padding;
    const boxY = this.canvas.height - this.height - this.padding;
    this.ctx.clearRect(boxX, boxY, this.width, this.height);
  }

  public render(): void {
    const boxX = this.canvas.width - this.width - this.padding;
    const boxY = this.canvas.height - this.height - this.padding;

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
    const boxX = this.canvas.width - this.width - this.padding;
    const boxY = this.canvas.height - this.height - this.padding;
    return x >= boxX && x <= boxX + this.width && y >= boxY && y <= boxY + this.height;
  }
}
