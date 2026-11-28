// /governments/ loads Cesium from cesium.com like /aspen/, so it takes
// Aspen's explorer CSP in place of the site's strict one. It needs no
// imagery or terrain hosts, but sharing one policy keeps them in step.
export {onRequest} from '../aspen/_middleware.js';
