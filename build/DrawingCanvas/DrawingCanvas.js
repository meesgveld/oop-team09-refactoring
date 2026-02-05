import Vector2 from '../Vector2.js';
import DigitRecognizer from './DigitRecognizer.js';
import { DIGIT_TEMPLATES } from './DigitTemplates.js';
export default class DrawingCanvas {
    canvas;
    ctx;
    drawingCanvasElement;
    drawingCtx;
    backspaceElement;
    isDrawing = false;
    strokes = [];
    currentStroke = [];
    width = 200;
    height = 200;
    recognizedDigit = null;
    submitCallback = null;
    backspaceCallback = null;
    static hasDrawnOnce = false;
    hintAnimationProgress = 0;
    hintDigitIndex = 2;
    hintVariationIndex = 0;
    lastHintTime = 0;
    hintAnimationSpeed = 0.005;
    hintPauseDuration = 1500;
    hintPaused = false;
    hintPauseStartTime = 0;
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.drawingCanvasElement = document.getElementById('drawing-canvas');
        this.drawingCtx = this.drawingCanvasElement.getContext('2d');
        this.backspaceElement = document.getElementById('backspace-btn');
        this.setupEventListeners();
    }
    setupEventListeners() {
        this.drawingCanvasElement.addEventListener('mousedown', (e) => this.onDrawStart(e));
        this.drawingCanvasElement.addEventListener('mousemove', (e) => this.onDrawMove(e));
        this.drawingCanvasElement.addEventListener('mouseup', () => this.onDrawEnd());
        this.drawingCanvasElement.addEventListener('mouseleave', () => this.onDrawEnd());
        this.drawingCanvasElement.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            if (touch) {
                const mouseEvent = new MouseEvent('mousedown', {
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                });
                this.onDrawStart(mouseEvent);
            }
        });
        this.drawingCanvasElement.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            if (touch) {
                const mouseEvent = new MouseEvent('mousemove', {
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                });
                this.onDrawMove(mouseEvent);
            }
        });
        this.drawingCanvasElement.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.onDrawEnd();
        });
        if (this.backspaceElement) {
            this.backspaceElement.addEventListener('click', () => {
                if (this.backspaceCallback) {
                    this.backspaceCallback();
                }
            });
        }
    }
    onDrawStart(e) {
        const pos = this.getDrawingPosition(e);
        if (!pos) {
            return;
        }
        this.isDrawing = true;
        DrawingCanvas.hasDrawnOnce = true;
        this.currentStroke = [pos];
    }
    onDrawMove(e) {
        if (!this.isDrawing) {
            return;
        }
        const pos = this.getDrawingPosition(e);
        if (!pos) {
            return;
        }
        this.currentStroke.push(pos);
        this.redraw();
    }
    onDrawEnd() {
        if (!this.isDrawing) {
            return;
        }
        this.isDrawing = false;
        if (this.currentStroke.length > 5) {
            this.strokes.push([...this.currentStroke]);
            this.recognizeDigit();
        }
        this.currentStroke = [];
    }
    getDrawingPosition(e) {
        const rect = this.drawingCanvasElement.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x >= 0 && x <= this.width && y >= 0 && y <= this.height) {
            return new Vector2(x, y);
        }
        return null;
    }
    redraw() {
        this.drawingCtx.clearRect(0, 0, this.width, this.height);
        this.drawingCtx.strokeStyle = '#FFFFFF';
        this.drawingCtx.lineWidth = 4;
        this.drawingCtx.lineCap = 'round';
        this.drawingCtx.lineJoin = 'round';
        for (const stroke of this.strokes) {
            if (stroke.length < 2) {
                continue;
            }
            this.drawingCtx.beginPath();
            const firstPoint = stroke[0];
            if (!firstPoint) {
                continue;
            }
            this.drawingCtx.moveTo(firstPoint.x, firstPoint.y);
            for (let i = 1; i < stroke.length; i++) {
                const point = stroke[i];
                if (point) {
                    this.drawingCtx.lineTo(point.x, point.y);
                }
            }
            this.drawingCtx.stroke();
        }
        if (this.currentStroke.length > 1) {
            this.drawingCtx.beginPath();
            const firstPoint = this.currentStroke[0];
            if (firstPoint) {
                this.drawingCtx.moveTo(firstPoint.x, firstPoint.y);
                for (let i = 1; i < this.currentStroke.length; i++) {
                    const point = this.currentStroke[i];
                    if (point) {
                        this.drawingCtx.lineTo(point.x, point.y);
                    }
                }
                this.drawingCtx.stroke();
            }
        }
    }
    recognizeDigit() {
        if (this.strokes.length === 0) {
            return;
        }
        const stroke = this.strokes[this.strokes.length - 1];
        if (!stroke || stroke.length < 5) {
            return;
        }
        const digit = DigitRecognizer.recognize(stroke);
        if (digit !== null) {
            this.recognizedDigit = digit;
            setTimeout(() => {
                if (this.submitCallback) {
                    this.submitCallback(digit);
                }
                setTimeout(() => this.clear(), 500);
            }, 200);
        }
    }
    clear() {
        this.strokes = [];
        this.currentStroke = [];
        this.recognizedDigit = null;
        this.drawingCtx.clearRect(0, 0, this.width, this.height);
    }
    render() {
        this.drawingCanvasElement.style.display = 'block';
        if (this.backspaceElement) {
            this.backspaceElement.style.display = 'block';
        }
        if (!DrawingCanvas.hasDrawnOnce && this.strokes.length === 0 &&
            this.currentStroke.length === 0) {
            this.renderHintAnimation();
        }
        if (this.recognizedDigit !== null) {
            this.drawingCtx.fillStyle = '#00FF00';
            this.drawingCtx.font = 'bold 48px Arial';
            this.drawingCtx.textAlign = 'center';
            this.drawingCtx.textBaseline = 'middle';
            this.drawingCtx.fillText(this.recognizedDigit, this.width / 2, this.height / 2);
        }
        if (this.strokes.length > 0 || this.currentStroke.length > 0) {
            this.redraw();
        }
    }
    renderHintAnimation() {
        const currentTime = Date.now();
        if (this.hintPaused) {
            if (currentTime - this.hintPauseStartTime >= this.hintPauseDuration) {
                this.hintPaused = false;
                this.hintAnimationProgress = 0;
            }
            return;
        }
        const digitTemplates = DIGIT_TEMPLATES[this.hintDigitIndex];
        if (!digitTemplates) {
            return;
        }
        const template = digitTemplates[this.hintVariationIndex];
        if (!template || template.length < 2) {
            return;
        }
        this.drawingCtx.clearRect(0, 0, this.width, this.height);
        const totalProgress = this.hintAnimationProgress * (template.length - 1);
        const currentSegment = Math.floor(totalProgress);
        const segmentProgress = totalProgress - currentSegment;
        const padding = 20;
        const scale = (this.width - padding * 2) / 100;
        if (currentSegment >= 0) {
            this.drawingCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.drawingCtx.lineWidth = 4;
            this.drawingCtx.lineCap = 'round';
            this.drawingCtx.lineJoin = 'round';
            this.drawingCtx.beginPath();
            const firstPoint = template[0];
            if (firstPoint && firstPoint.length >= 2) {
                const startX = firstPoint[0] !== undefined ? firstPoint[0] * scale + padding : 0;
                const startY = firstPoint[1] !== undefined ? firstPoint[1] * scale + padding : 0;
                this.drawingCtx.moveTo(startX, startY);
                for (let i = 1; i <= currentSegment && i < template.length; i++) {
                    const point = template[i];
                    if (point && point.length >= 2) {
                        const px = point[0] !== undefined ? point[0] * scale + padding : 0;
                        const py = point[1] !== undefined ? point[1] * scale + padding : 0;
                        this.drawingCtx.lineTo(px, py);
                    }
                }
                if (currentSegment < template.length - 1) {
                    const fromPoint = template[currentSegment];
                    const toPoint = template[currentSegment + 1];
                    if (fromPoint && toPoint && fromPoint.length >= 2 && toPoint.length >= 2) {
                        const fromX = fromPoint[0] !== undefined ? fromPoint[0] : 0;
                        const fromY = fromPoint[1] !== undefined ? fromPoint[1] : 0;
                        const toX = toPoint[0] !== undefined ? toPoint[0] : 0;
                        const toY = toPoint[1] !== undefined ? toPoint[1] : 0;
                        const interpX = (fromX + (toX - fromX) * segmentProgress) * scale + padding;
                        const interpY = (fromY + (toY - fromY) * segmentProgress) * scale + padding;
                        this.drawingCtx.lineTo(interpX, interpY);
                    }
                }
                this.drawingCtx.stroke();
            }
        }
        this.hintAnimationProgress += this.hintAnimationSpeed;
        if (this.hintAnimationProgress >= 1) {
            this.hintPaused = true;
            this.hintPauseStartTime = currentTime;
        }
        this.lastHintTime = currentTime;
    }
    hide() {
        this.drawingCanvasElement.style.display = 'none';
        if (this.backspaceElement) {
            this.backspaceElement.style.display = 'none';
        }
    }
    isInsideBackspaceButton(_x, _y) {
        void this.backspaceElement;
        void _x;
        void _y;
        return false;
    }
    handleClick(_x, _y) {
        void this.backspaceElement;
        void _x;
        void _y;
        return false;
    }
    setSubmitCallback(callback) {
        this.submitCallback = callback;
    }
    setBackspaceCallback(callback) {
        this.backspaceCallback = callback;
    }
    isInsideDrawingArea(_x, _y) {
        void this.drawingCanvasElement;
        void _x;
        void _y;
        return false;
    }
}
//# sourceMappingURL=DrawingCanvas.js.map