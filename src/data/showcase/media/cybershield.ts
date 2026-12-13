import mockupLaptop from '../../../assets/images/projects/cybershield/mockup-laptop.webp'
import mockupLaptopSmall from '../../../assets/images/projects/cybershield/mockup-laptop-sm.webp'
import empty from '../../../assets/images/projects/cybershield/empty.webp'
import emptySmall from '../../../assets/images/projects/cybershield/empty-sm.webp'
import error from '../../../assets/images/projects/cybershield/error.webp'
import errorSmall from '../../../assets/images/projects/cybershield/error-sm.webp'
import incident from '../../../assets/images/projects/cybershield/incident.webp'
import incidentSmall from '../../../assets/images/projects/cybershield/incident-sm.webp'
import loading from '../../../assets/images/projects/cybershield/loading.webp'
import loadingSmall from '../../../assets/images/projects/cybershield/loading-sm.webp'
import overview from '../../../assets/images/projects/cybershield/overview.webp'
import overviewSmall from '../../../assets/images/projects/cybershield/overview-sm.webp'
import partialData from '../../../assets/images/projects/cybershield/partial-data.webp'
import partialDataSmall from '../../../assets/images/projects/cybershield/partial-data-sm.webp'
import vulnerabilities from '../../../assets/images/projects/cybershield/vulnerabilities.webp'
import vulnerabilitiesSmall from '../../../assets/images/projects/cybershield/vulnerabilities-sm.webp'
import { asset } from '../asset'

export const cybershieldMedia = {
  overview: asset(overview, 1728, 1117, overviewSmall, 960),
  incident: asset(incident, 1728, 1310, incidentSmall, 960),
  vulnerabilities: asset(vulnerabilities, 1728, 1118, vulnerabilitiesSmall, 960),
  loading: asset(loading, 1728, 1160, loadingSmall, 960),
  error: asset(error, 1728, 1179, errorSmall, 960),
  partialData: asset(partialData, 1728, 1117, partialDataSmall, 960),
  empty: asset(empty, 1728, 1117, emptySmall, 960),
  mockupLaptop: asset(mockupLaptop, 1448, 1086, mockupLaptopSmall, 960),
}
