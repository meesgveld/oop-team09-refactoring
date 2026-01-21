/**
 * Stores the global input mode setting (keyboard vs drawing)
 */
export default class InputMode {
  public static readonly KEYBOARD: string = 'keyboard';

  public static readonly DRAWING: string = 'drawing';

  private static currentMode: string = InputMode.KEYBOARD;

  /**
   * Gets the current input mode
   * @returns The current input mode ('keyboard' or 'drawing')
   */
  public static getMode(): string {
    return InputMode.currentMode;
  }

  /**
   * Sets the input mode
   * @param mode - The mode to set ('keyboard' or 'drawing')
   */
  public static setMode(mode: string): void {
    InputMode.currentMode = mode;
  }

  /**
   * Toggles between keyboard and drawing modes
   * @returns The new mode after toggling
   */
  public static toggle(): string {
    if (InputMode.currentMode === InputMode.KEYBOARD) {
      InputMode.currentMode = InputMode.DRAWING;
    } else {
      InputMode.currentMode = InputMode.KEYBOARD;
    }
    return InputMode.currentMode;
  }

  /**
   * Checks if the current mode is keyboard
   * @returns True if keyboard mode is active
   */
  public static isKeyboard(): boolean {
    return InputMode.currentMode === InputMode.KEYBOARD;
  }

  /**
   * Checks if the current mode is drawing
   * @returns True if drawing mode is active
   */
  public static isDrawing(): boolean {
    return InputMode.currentMode === InputMode.DRAWING;
  }
}
