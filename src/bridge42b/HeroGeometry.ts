import type {Basket} from '../gameplay/types';
export const HERO_GEOMETRY=Object.freeze({scale:1.25,frameSize:384,footBaseline:365,groundY:1020,minX:210,maxX:1710,objectSize:96,objectRadius:42,shadowWidth:175});
export const heroSpriteY=():number=>HERO_GEOMETRY.groundY+(HERO_GEOMETRY.frameSize-HERO_GEOMETRY.footBaseline)*HERO_GEOMETRY.scale;
export function heroBasket(x:number,b:Basket):Basket {const g=HERO_GEOMETRY;return {x:x+(b.x-g.frameSize/2)*g.scale,y:heroSpriteY()+(b.y-g.frameSize)*g.scale,width:b.width*g.scale,height:b.height*g.scale};}
