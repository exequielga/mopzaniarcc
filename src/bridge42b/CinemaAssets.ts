import raw from './cinema.generated.json?raw';
import {validateCinemaManifest} from './CinemaClock';

export const cinemaManifest=validateCinemaManifest(JSON.parse(raw));
