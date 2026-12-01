import type { DriftWallItem } from '../../../components/DriftWall/DriftWall'
import yallaCookStart from '../../../assets/images/projects/yalla-cook-start.webp'
import aadityaRealtyDashboard from '../../../assets/images/projects/aaditya-realty-dashboard.webp'
import bmwWelcomeScreen from '../../../assets/images/projects/bmw-welcome-screen.webp'
import bmwInstrumentCluster from '../../../assets/images/projects/bmw-instrument-cluster.webp'
import freshSaladsLanding from '../../../assets/images/projects/fresh-salads-landing.webp'
import fairuzKeyAchievements from '../../../assets/images/projects/fairuz-key-achievements.webp'
import homexAbout from '../../../assets/images/projects/homex-about.webp'
import homexExhibitors from '../../../assets/images/projects/homex-exhibitors.webp'
import homex404 from '../../../assets/images/projects/homex-404.webp'
import kidsLettersLesson from '../../../assets/images/projects/kids-letters-lesson.webp'
import smartTvHome from '../../../assets/images/projects/smart-tv-home.webp'
import anghamiTv from '../../../assets/images/projects/anghami-tv.webp'
import appearanceSettingsLaptop from '../../../assets/images/projects/appearance-settings-laptop.webp'
import appearanceSettings from '../../../assets/images/projects/appearance-settings.webp'
import memoryGameBoard from '../../../assets/images/projects/memory-game-board.webp'
import memoryGameStory from '../../../assets/images/projects/memory-game-story.webp'
import watchNotifications from '../../../assets/images/projects/watch-notifications.webp'
import watchMessages from '../../../assets/images/projects/watch-messages.webp'

/** Reem's projects on the Home showcase wall, keyed by a short id. */
const PROJECTS = {
  'yalla-cook-start': {
    image: yallaCookStart,
    width: 720,
    height: 468,
    title: 'Yalla Cook game start screen',
  },
  'aaditya-realty-dashboard': {
    image: aadityaRealtyDashboard,
    width: 720,
    height: 944,
    title: 'Aaditya Realty property management dashboard',
    focus: '50% 0%',
  },
  'bmw-welcome-screen': {
    image: bmwWelcomeScreen,
    width: 720,
    height: 266,
    title: 'BMW in-car welcome screen with voice AI chat',
    focus: '62% 50%',
  },
  'bmw-instrument-cluster': {
    image: bmwInstrumentCluster,
    width: 720,
    height: 266,
    title: 'BMW digital instrument cluster',
  },
  'fresh-salads-landing': {
    image: freshSaladsLanding,
    width: 720,
    height: 435,
    title: 'Fresh Choices salad restaurant landing page on a laptop',
  },
  'fairuz-key-achievements': {
    image: fairuzKeyAchievements,
    width: 720,
    height: 415,
    title: 'Fairuz tribute site, key achievements timeline',
  },
  'homex-about': {
    image: homexAbout,
    width: 720,
    height: 339,
    title: 'Homex Egypt exhibition about section',
  },
  'homex-exhibitors': {
    image: homexExhibitors,
    width: 720,
    height: 381,
    title: 'Homex exhibitors page with an interactive living room',
  },
  'homex-404': { image: homex404, width: 720, height: 414, title: 'Homex 404 page lit by a pendant lamp' },
  'kids-letters-lesson': {
    image: kidsLettersLesson,
    width: 720,
    height: 450,
    title: 'Children’s letters learning game with an owl guide',
  },
  'smart-tv-home': {
    image: smartTvHome,
    width: 720,
    height: 436,
    title: 'Smart TV home screen with streaming apps',
  },
  'anghami-tv': {
    image: anghamiTv,
    width: 720,
    height: 436,
    title: 'Anghami music app for TV, For You page',
  },
  'appearance-settings-laptop': {
    image: appearanceSettingsLaptop,
    width: 720,
    height: 435,
    title: 'Desktop appearance settings concept on a laptop',
  },
  'appearance-settings': {
    image: appearanceSettings,
    width: 720,
    height: 468,
    title: 'Desktop appearance settings concept',
  },
  'memory-game-board': {
    image: memoryGameBoard,
    width: 720,
    height: 332,
    title: 'Ancient Egyptian memory game board',
  },
  'memory-game-story': {
    image: memoryGameStory,
    width: 720,
    height: 332,
    title: 'Ancient Egyptian memory game story scene with a robot',
  },
  'watch-notifications': {
    image: watchNotifications,
    width: 720,
    height: 568,
    title: 'Smartwatch notifications screen',
  },
  'watch-messages': { image: watchMessages, width: 720, height: 570, title: 'Smartwatch messages screen' },
} satisfies Record<string, DriftWallItem>

type ProjectId = keyof typeof PROJECTS

/**
 * Curated wall layouts, one per column count (desktop 7, tablet 5, mobile 3).
 * Each inner list is a column, top to bottom; it repeats endlessly as it drifts.
 *
 * Rules (found with a small layout search, then fixed here so the wall is curated):
 * - related projects (the three Homex shots, BMW, TV, watches, settings, memory
 *   game) never share neighbouring columns or stack in a column;
 * - light and dark screens alternate down each column, and black-frame device
 *   mockups (TVs, laptops, watches) never stack;
 * - every project appears; repeats are kept to the minimum, only in columns
 *   that are not side by side, and at different heights so no pattern shows.
 */
const LAYOUTS: Record<3 | 5 | 7, ProjectId[][]> = {
  7: [
    ['homex-about', 'watch-notifications', 'yalla-cook-start'],
    ['memory-game-story', 'aaditya-realty-dashboard', 'smart-tv-home'],
    ['fairuz-key-achievements', 'appearance-settings', 'homex-404'],
    ['memory-game-board', 'kids-letters-lesson', 'fresh-salads-landing'],
    ['homex-exhibitors', 'appearance-settings-laptop', 'bmw-instrument-cluster'],
    ['anghami-tv', 'fairuz-key-achievements', 'aaditya-realty-dashboard'],
    ['kids-letters-lesson', 'watch-messages', 'bmw-welcome-screen'],
  ],
  5: [
    ['fresh-salads-landing', 'homex-404', 'kids-letters-lesson', 'bmw-welcome-screen'],
    ['appearance-settings', 'aaditya-realty-dashboard', 'anghami-tv', 'fairuz-key-achievements'],
    ['memory-game-board', 'watch-notifications', 'homex-about', 'bmw-instrument-cluster'],
    ['fairuz-key-achievements', 'appearance-settings-laptop', 'aaditya-realty-dashboard', 'smart-tv-home'],
    ['yalla-cook-start', 'memory-game-story', 'homex-exhibitors', 'watch-messages'],
  ],
  3: [
    [
      'homex-404',
      'fairuz-key-achievements',
      'yalla-cook-start',
      'watch-notifications',
      'kids-letters-lesson',
      'smart-tv-home',
    ],
    [
      'appearance-settings-laptop',
      'bmw-instrument-cluster',
      'fresh-salads-landing',
      'appearance-settings',
      'bmw-welcome-screen',
      'aaditya-realty-dashboard',
    ],
    [
      'homex-about',
      'memory-game-story',
      'watch-messages',
      'homex-exhibitors',
      'memory-game-board',
      'anghami-tv',
    ],
  ],
}

/** The curated columns for a layout. */
export const showcaseColumns = (columnCount: 3 | 5 | 7): DriftWallItem[][] =>
  LAYOUTS[columnCount].map((column) => column.map((id) => PROJECTS[id]))

/** Every showcase image, for the preloader. */
export const SHOWCASE_IMAGE_URLS = Object.values(PROJECTS).map((project) => project.image)
