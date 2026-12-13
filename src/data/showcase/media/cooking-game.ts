import mockupLaptop from '../../../assets/images/projects/cooking-game/mockup-laptop.webp'
import mockupLaptopSmall from '../../../assets/images/projects/cooking-game/mockup-laptop-sm.webp'
import cooking from '../../../assets/images/projects/cooking-game/cooking.webp'
import ingredients from '../../../assets/images/projects/cooking-game/ingredients.webp'
import menu from '../../../assets/images/projects/cooking-game/menu.webp'
import pantry from '../../../assets/images/projects/cooking-game/pantry.webp'
import result from '../../../assets/images/projects/cooking-game/result.webp'
import start from '../../../assets/images/projects/cooking-game/start.webp'
import { asset } from '../asset'

export const cookingGameMedia = {
  start: asset(start, 1280, 832),
  menu: asset(menu, 1280, 832),
  ingredients: asset(ingredients, 1280, 832),
  pantry: asset(pantry, 1280, 832),
  cooking: asset(cooking, 1280, 832),
  result: asset(result, 1280, 832),
  mockupLaptop: asset(mockupLaptop, 1536, 1024, mockupLaptopSmall, 960),
}
