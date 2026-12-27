export interface Picture {
  readonly src: string;
  /** Left empty when the words beside it already say what it shows. */
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}
