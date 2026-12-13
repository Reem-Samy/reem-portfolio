import mockupGrid from '../../../assets/images/projects/smart-watch/mockup-grid.webp'
import mockupGridSmall from '../../../assets/images/projects/smart-watch/mockup-grid-sm.webp'
import mockupHome from '../../../assets/images/projects/smart-watch/mockup-home.webp'
import mockupFavorites from '../../../assets/images/projects/smart-watch/mockup-favorites.webp'
import mockupControlCenter from '../../../assets/images/projects/smart-watch/mockup-control-center.webp'
import mockupHeartRate from '../../../assets/images/projects/smart-watch/mockup-heart-rate.webp'
import mockupWorkouts from '../../../assets/images/projects/smart-watch/mockup-workouts.webp'
import mockupVoiceMessage from '../../../assets/images/projects/smart-watch/mockup-voice-message.webp'
import mockupMessageSent from '../../../assets/images/projects/smart-watch/mockup-message-sent.webp'
import mockupVolume from '../../../assets/images/projects/smart-watch/mockup-volume.webp'
import mockupNotifications from '../../../assets/images/projects/smart-watch/mockup-notifications.webp'
import controlCenter from '../../../assets/images/projects/smart-watch/control-center.webp'
import favorites from '../../../assets/images/projects/smart-watch/favorites.webp'
import heartRate from '../../../assets/images/projects/smart-watch/heart-rate.webp'
import home from '../../../assets/images/projects/smart-watch/home.webp'
import messageSent from '../../../assets/images/projects/smart-watch/message-sent.webp'
import notifications from '../../../assets/images/projects/smart-watch/notifications.webp'
import voiceMessage from '../../../assets/images/projects/smart-watch/voice-message.webp'
import volume from '../../../assets/images/projects/smart-watch/volume.webp'
import workouts from '../../../assets/images/projects/smart-watch/workouts.webp'
import { asset } from '../asset'

export const smartWatchMedia = {
  home: asset(home, 560, 668),
  favorites: asset(favorites, 560, 668),
  controlCenter: asset(controlCenter, 560, 668),
  heartRate: asset(heartRate, 560, 895),
  workouts: asset(workouts, 560, 913),
  voiceMessage: asset(voiceMessage, 560, 668),
  messageSent: asset(messageSent, 560, 668),
  volume: asset(volume, 560, 668),
  notifications: asset(notifications, 560, 668),
  mockupGrid: asset(mockupGrid, 1122, 1402, mockupGridSmall, 720),
  mockupHome: asset(mockupHome, 374, 467),
  mockupFavorites: asset(mockupFavorites, 374, 467),
  mockupControlCenter: asset(mockupControlCenter, 374, 467),
  mockupHeartRate: asset(mockupHeartRate, 374, 468),
  mockupWorkouts: asset(mockupWorkouts, 374, 468),
  mockupVoiceMessage: asset(mockupVoiceMessage, 374, 468),
  mockupMessageSent: asset(mockupMessageSent, 374, 467),
  mockupVolume: asset(mockupVolume, 374, 467),
  mockupNotifications: asset(mockupNotifications, 374, 467),
}
