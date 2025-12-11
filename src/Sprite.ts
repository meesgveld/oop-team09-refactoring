export default class Sprite {
  public x: number;

  public y: number;

  public width: number;

  public height: number;

  public image: HTMLImageElement;

  public constructor(x:number, y:number, width:number, height:number, image:HTMLImageElement) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.image = image;
  }
}
