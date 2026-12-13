import renderDepth from '../../../assets/images/projects/3d-glass-bottles/render-depth.webp'
import renderDepthSmall from '../../../assets/images/projects/3d-glass-bottles/render-depth-sm.webp'
import renderStudio from '../../../assets/images/projects/3d-glass-bottles/render-studio.webp'
import renderStudioSmall from '../../../assets/images/projects/3d-glass-bottles/render-studio-sm.webp'
import { asset } from '../asset'

export const glassBottlesMedia = {
  renderDepth: asset(renderDepth, 1920, 1080, renderDepthSmall, 960),
  renderStudio: asset(renderStudio, 1920, 1080, renderStudioSmall, 960),
}
