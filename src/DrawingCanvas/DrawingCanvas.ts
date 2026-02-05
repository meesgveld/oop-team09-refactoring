import Vector2 from '../Vector2.js';
import DigitRecognizer from './DigitRecognizer.js';
import { DIGIT_TEMPLATES } from './DigitTemplates.js';

/**
 * Handles drawing input for digit recognition.
 * Uses a separate HTML canvas element positioned outside the game area.
 */
export default class DrawingCanvas {
  private canvas: HTMLCanvasElement;

  private ctx: CanvasRenderingContext2D;

  private drawingCanvasElement: HTMLCanvasElement;

  private drawingCtx: CanvasRenderingContext2D;

  private backspaceElement: HTMLElement | null;

  private isDrawing: boolean = false;

  private strokes: Vector2[][] = [];

  private currentStroke: Vector2[] = [];

  private readonly width: number = 200;

  private readonly height: number = 200;

  private recognizedDigit: string | null = null;

  private submitCallback: ((digit: string) => void) | null = null;

  private backspaceCallback: (() => void) | null = null;

  // Static flag to track if user has ever drawn (persists across levels)
  private static hasDrawnOnce: boolean = false;

  private hintAnimationProgress: number = 0;

  private readonly hintDigitIndex: number = 2;

  private readonly hintVariationIndex: number = 0;

  private lastHintTime: number = 0;

  private readonly hintAnimationSpeed: number = 0.005;

  private readonly hintPauseDuration: number = 1500;

  private hintPaused: boolean = false;

  private hintPauseStartTime: number = 0;

  public constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

    // Get the separate drawing canvas element
    this.drawingCanvasElement = document.getElementById('drawing-canvas') as HTMLCanvasElement;
    this.drawingCtx = this.drawingCanvasElement.getContext('2d') as CanvasRenderingContext2D;
    this.backspaceElement = document.getElementById('backspace-btn');

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Mouse events on the drawing canvas element
    this.drawingCanvasElement.addEventListener('mousedown', (e: MouseEvent) => this.onDrawStart(e));
    this.drawingCanvasElement.addEventListener('mousemove', (e: MouseEvent) => this.onDrawMove(e));
    this.drawingCanvasElement.addEventListener('mouseup', () => this.onDrawEnd());
    this.drawingCanvasElement.addEventListener('mouseleave', () => this.onDrawEnd());

    // Touch events for mobile support
    this.drawingCanvasElement.addEventListener('touchstart', (e: TouchEvent) => {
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

    this.drawingCanvasElement.addEventListener('touchmove', (e: TouchEvent) => {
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

    this.drawingCanvasElement.addEventListener('touchend', (e: TouchEvent) => {
      e.preventDefault();
      this.onDrawEnd();
    });

    // Backspace button click
    if (this.backspaceElement) {
      this.backspaceElement.addEventListener('click', () => {
        if (this.backspaceCallback) {
          this.backspaceCallback();
        }
      });
    }
  }

  private onDrawStart(e: MouseEvent): void {
    const pos: Vector2 | null = this.getDrawingPosition(e);
    if (!pos) {
      return;
    }

    this.isDrawing = true;
    DrawingCanvas.hasDrawnOnce = true; // Stop hint animation once user starts drawing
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
   * Gets drawing position relative to the drawing canvas element
   * @param e - The mouse event
   * @returns The position as a Vector2 or null if outside the canvas
   */
  private getDrawingPosition(e: MouseEvent): Vector2 | null {
    const rect: DOMRect = this.drawingCanvasElement.getBoundingClientRect();
    const x: number = e.clientX - rect.left;
    const y: number = e.clientY - rect.top;

    // Check if within bounds
    if (x >= 0 && x <= this.width && y >= 0 && y <= this.height) {
      return new Vector2(x, y);
    }

    return null;
  }

  private redraw(): void {
    // Clear the drawing canvas
    this.drawingCtx.clearRect(0, 0, this.width, this.height);

    // Redraw all strokes
    this.drawingCtx.strokeStyle = '#FFFFFF';
    this.drawingCtx.lineWidth = 4;
    this.drawingCtx.lineCap = 'round';
    this.drawingCtx.lineJoin = 'round';

    for (const stroke of this.strokes) {
      if (stroke.length < 2) {
        continue;
      }
      this.drawingCtx.beginPath();
      const firstPoint: Vector2 | undefined = stroke[0];
      if (!firstPoint) {
        continue;
      }
      this.drawingCtx.moveTo(firstPoint.x, firstPoint.y);
      for (let i: number = 1; i < stroke.length; i++) {
        const point: Vector2 | undefined = stroke[i];
        if (point) {
          this.drawingCtx.lineTo(point.x, point.y);
        }
      }
      this.drawingCtx.stroke();
    }

    // Draw current stroke
    if (this.currentStroke.length > 1) {
      this.drawingCtx.beginPath();
      const firstPoint: Vector2 | undefined = this.currentStroke[0];
      if (firstPoint) {
        this.drawingCtx.moveTo(firstPoint.x, firstPoint.y);
        for (let i: number = 1; i < this.currentStroke.length; i++) {
          const point: Vector2 | undefined = this.currentStroke[i];
          if (point) {
            this.drawingCtx.lineTo(point.x, point.y);
          }
        }
        this.drawingCtx.stroke();
      }
    }
  }

  private recognizeDigit(): void {
    if (this.strokes.length === 0) {
      return;
    }

    // Get the last stroke (the one just drawn)
    const stroke: Vector2[] | undefined = this.strokes[this.strokes.length - 1];
    if (!stroke || stroke.length < 5) {
      return;
    }

    // Use the DigitRecognizer to recognize the digit
    const digit: string | null = DigitRecognizer.recognize(stroke);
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

  public clear(): void {
    this.strokes = [];
    this.currentStroke = [];
    this.recognizedDigit = null;

    // Clear the separate drawing canvas
    this.drawingCtx.clearRect(0, 0, this.width, this.height);
  }

  public render(): void {
    // Show the HTML elements
    this.drawingCanvasElement.style.display = 'block';
    if (this.backspaceElement) {
      this.backspaceElement.style.display = 'block';
    }

    // Show hint animation if user hasn't drawn yet and canvas is empty
    if (!DrawingCanvas.hasDrawnOnce && this.strokes.length === 0 &&
       this.currentStroke.length === 0) {
      this.renderHintAnimation();
    }

    // Show recognized digit if available
    if (this.recognizedDigit !== null) {
      this.drawingCtx.fillStyle = '#00FF00';
      this.drawingCtx.font = 'bold 48px Arial';
      this.drawingCtx.textAlign = 'center';
      this.drawingCtx.textBaseline = 'middle';
      this.drawingCtx.fillText(this.recognizedDigit, this.width / 2, this.height / 2);
    }

    // Redraw strokes
    if (this.strokes.length > 0 || this.currentStroke.length > 0) {
      this.redraw();
    }
  }

  /**
   * Renders the hint animation showing how to draw digits
   */
  private renderHintAnimation(): void {
    const currentTime: number = Date.now();

    // Handle pause between loops
    if (this.hintPaused) {
      if (currentTime - this.hintPauseStartTime >= this.hintPauseDuration) {
        this.hintPaused = false;
        this.hintAnimationProgress = 0;
        // Loop the same digit (2) again
      }
      return;
    }

    // Get the template for the current hint digit
    const digitTemplates: number[][][] | undefined = DIGIT_TEMPLATES[this.hintDigitIndex];
    if (!digitTemplates) {
      return;
    }

    const template: number[][] | undefined = digitTemplates[this.hintVariationIndex];
    if (!template || template.length < 2) {
      return;
    }

    // Clear canvas for hint drawing
    this.drawingCtx.clearRect(0, 0, this.width, this.height);

    // Calculate smooth progress through the template
    const totalProgress: number = this.hintAnimationProgress * (template.length - 1);
    const currentSegment: number = Math.floor(totalProgress);
    const segmentProgress: number = totalProgress - currentSegment;

    // Scale template coordinates (0-100) to canvas size with padding
    const padding: number = 20;
    const scale: number = (this.width - padding * 2) / 100;

    if (currentSegment >= 0) {
      // Draw the hint stroke with low opacity
      this.drawingCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.drawingCtx.lineWidth = 4;
      this.drawingCtx.lineCap = 'round';
      this.drawingCtx.lineJoin = 'round';

      this.drawingCtx.beginPath();

      const firstPoint: number[] | undefined = template[0];
      if (firstPoint && firstPoint.length >= 2) {
        const startX: number = firstPoint[0] !== undefined ? firstPoint[0] * scale + padding : 0;
        const startY: number = firstPoint[1] !== undefined ? firstPoint[1] * scale + padding : 0;
        this.drawingCtx.moveTo(startX, startY);

        // Draw all complete segments
        for (let i: number = 1; i <= currentSegment && i < template.length; i++) {
          const point: number[] | undefined = template[i];
          if (point && point.length >= 2) {
            const px: number = point[0] !== undefined ? point[0] * scale + padding : 0;
            const py: number = point[1] !== undefined ? point[1] * scale + padding : 0;
            this.drawingCtx.lineTo(px, py);
          }
        }

        // Draw partial segment with interpolation for smooth animation
        if (currentSegment < template.length - 1) {
          const fromPoint: number[] | undefined = template[currentSegment];
          const toPoint: number[] | undefined = template[currentSegment + 1];
          if (fromPoint && toPoint && fromPoint.length >= 2 && toPoint.length >= 2) {
            const fromX: number = fromPoint[0] !== undefined ? fromPoint[0] : 0;
            const fromY: number = fromPoint[1] !== undefined ? fromPoint[1] : 0;
            const toX: number = toPoint[0] !== undefined ? toPoint[0] : 0;
            const toY: number = toPoint[1] !== undefined ? toPoint[1] : 0;
            // Interpolate between points
            const interpX: number = (fromX + (toX - fromX) * segmentProgress) * scale + padding;
            const interpY: number = (fromY + (toY - fromY) * segmentProgress) * scale + padding;
            this.drawingCtx.lineTo(interpX, interpY);
          }
        }

        this.drawingCtx.stroke();
      }
    }

    // Update animation progress
    this.hintAnimationProgress += this.hintAnimationSpeed;

    // Check if animation is complete
    if (this.hintAnimationProgress >= 1) {
      this.hintPaused = true;
      this.hintPauseStartTime = currentTime;
    }

    this.lastHintTime = currentTime;
  }

  /**
   * Hides the drawing canvas HTML elements
   */
  public hide(): void {
    this.drawingCanvasElement.style.display = 'none';
    if (this.backspaceElement) {
      this.backspaceElement.style.display = 'none';
    }
  }

  /**
   * Checks if coordinates are inside the backspace button
   * Note: With separate HTML elements, this is no longer used for click detection
   * but kept for compatibility
   * @param _x - The x coordinate to check (unused)
   * @param _y - The y coordinate to check (unused)
   * @returns Always false since backspace is now a separate HTML button
   */
  public isInsideBackspaceButton(_x: number, _y: number): boolean {
    // Backspace is now handled by the HTML button element
    // Reference this and params to satisfy linter
    void this.backspaceElement;
    void _x;
    void _y;
    return false;
  }

  /**
   * Handles a click and returns true if backspace was clicked
   * Note: With separate HTML elements, backspace is handled by the HTML button
   * @param _x - The x coordinate of the click (unused)
   * @param _y - The y coordinate of the click (unused)
   * @returns Always false since backspace is now a separate HTML button
   */
  public handleClick(_x: number, _y: number): boolean {
    // Backspace is now handled by the HTML button element
    // Reference this and params to satisfy linter
    void this.backspaceElement;
    void _x;
    void _y;
    return false;
  }

  public setSubmitCallback(callback: (digit: string) => void): void {
    this.submitCallback = callback;
  }

  public setBackspaceCallback(callback: () => void): void {
    this.backspaceCallback = callback;
  }

  /**
   * Checks if coordinates are inside the drawing area
   * Note: With separate HTML elements, this always returns false since
   * the drawing canvas is a separate element
   * @param _x - The x coordinate to check (unused)
   * @param _y - The y coordinate to check (unused)
   * @returns Always false since drawing canvas is now a separate HTML element
   */
  public isInsideDrawingArea(_x: number, _y: number): boolean {
    // Drawing canvas is now a separate HTML element
    // Reference this and params to satisfy linter
    void this.drawingCanvasElement;
    void _x;
    void _y;
    return false;
  }
}
