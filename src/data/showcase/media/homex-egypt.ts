import about from '../../../assets/images/projects/homex-egypt/about.webp'
import aboutSmall from '../../../assets/images/projects/homex-egypt/about-sm.webp'
import booking from '../../../assets/images/projects/homex-egypt/booking.webp'
import bookingSmall from '../../../assets/images/projects/homex-egypt/booking-sm.webp'
import exhibitors from '../../../assets/images/projects/homex-egypt/exhibitors.webp'
import exhibitorsSmall from '../../../assets/images/projects/homex-egypt/exhibitors-sm.webp'
import homeArabic from '../../../assets/images/projects/homex-egypt/home-arabic.webp'
import homeArabicFull from '../../../assets/images/projects/homex-egypt/home-arabic-full.webp'
import homeArabicFullSmall from '../../../assets/images/projects/homex-egypt/home-arabic-full-sm.webp'
import homeArabicSmall from '../../../assets/images/projects/homex-egypt/home-arabic-sm.webp'
import homePopup from '../../../assets/images/projects/homex-egypt/home-popup.webp'
import homePopupSmall from '../../../assets/images/projects/homex-egypt/home-popup-sm.webp'
import { asset } from '../asset'

export const homexEgyptMedia = {
  homePopup: asset(homePopup, 2400, 1385, homePopupSmall, 960),
  homeArabic: asset(homeArabic, 2400, 1219, homeArabicSmall, 960),
  exhibitors: asset(exhibitors, 2400, 1385, exhibitorsSmall, 960),
  booking: asset(booking, 2400, 1383, bookingSmall, 960),
  about: asset(about, 2400, 1133, aboutSmall, 960),
  homeArabicFull: asset(homeArabicFull, 1600, 2580, homeArabicFullSmall, 960),
}
