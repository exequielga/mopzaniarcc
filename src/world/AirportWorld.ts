import type Phaser from 'phaser';
import {CeremonialWorksite} from '../ceremony/CeremonialWorksite';
import {airportCinema,AIRPORT_FLIGHT_KEY} from '../airport43/assets';
import {AircraftFlight} from '../airport43/AircraftFlight';

/** Airport presentation on the shared film, actors and construction engine. */
export class AirportWorld extends CeremonialWorksite {
 constructor(airportScene:Phaser.Scene){
  super(airportScene,airportCinema(airportScene),{environment:'airport',backgroundKey:'airport43-background',standaloneMachinery:false},'airport','aircraft',new AircraftFlight(airportScene,airportScene.cache.json.get(AIRPORT_FLIGHT_KEY)));
 }
}
