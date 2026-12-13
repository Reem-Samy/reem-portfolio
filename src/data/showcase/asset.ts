export interface ShowcaseAsset {
  src: string
  width: number
  height: number
  srcSet?: string
}

export const asset = (src: string, width: number, height: number, small?: string, smallWidth?: number): ShowcaseAsset => ({
  src,
  width,
  height,
  srcSet: small && smallWidth ? `${small} ${smallWidth}w, ${src} ${width}w` : undefined,
})
