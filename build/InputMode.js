export default class InputMode {
    static KEYBOARD = 'keyboard';
    static DRAWING = 'drawing';
    static currentMode = InputMode.KEYBOARD;
    static getMode() {
        return InputMode.currentMode;
    }
    static setMode(mode) {
        InputMode.currentMode = mode;
    }
    static toggle() {
        if (InputMode.currentMode === InputMode.KEYBOARD) {
            InputMode.currentMode = InputMode.DRAWING;
        }
        else {
            InputMode.currentMode = InputMode.KEYBOARD;
        }
        return InputMode.currentMode;
    }
    static isKeyboard() {
        return InputMode.currentMode === InputMode.KEYBOARD;
    }
    static isDrawing() {
        return InputMode.currentMode === InputMode.DRAWING;
    }
}
//# sourceMappingURL=InputMode.js.map