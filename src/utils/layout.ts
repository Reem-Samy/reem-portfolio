export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export function boxWithin(element: HTMLElement, ancestor: HTMLElement): Box {
  let left = 0
  let top = 0
  let node: HTMLElement | null = element
  while (node && node !== ancestor) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  if (node !== ancestor) {
    const a = ancestor.getBoundingClientRect()
    const e = element.getBoundingClientRect()
    return { left: e.left - a.left, top: e.top - a.top, width: e.width, height: e.height }
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight }
}
