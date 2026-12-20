export const THIRD = [
 {kind:'sigma',name:'SIGMA',description:'Verzieht das Gesicht, legt das Shirt ab und wird 5 Sekunden lang größer und stärker.',active:.43,duration:.85},
 {kind:'smoke',name:'EINEN RAUCHEN',description:'Zündet einen Joint an. Die Wolke benebelt, hält fest und verursacht Giftschaden.',active:.60,duration:1.04},
 {kind:'monkey',name:'AFFEN RUFEN',description:'Ein Affe springt den Gegner an.',active:.57,duration:.93},
 {kind:'royal',name:'KÖNIGLICH',description:'Ein ungeschützter Gegner kniet 2 Sekunden lang nieder.',active:.44,duration:.92},
 {kind:'tyson',name:'TYSON RUFEN',description:'Der kleine schwarze Chihuahua rennt den Gegner um.',active:.49,duration:.91},
 {kind:'coffee',name:'KAFFEE TRINKEN',description:'Karin trinkt Kaffee: kurzzeitig größer, stärker und mit Extra-Leben.',active:.56,duration:.98},
 {kind:'money',name:'REICHTUM',description:'Ein Fächer aus Geldscheinen trifft auf mittlere Distanz.',active:.43,duration:.88},
 {kind:'sniper',name:'SNIPER',description:'Ein gezielter Arcade-Fernangriff, den man blocken oder überspringen kann.',active:.58,duration:1.04},
 {kind:'bitchLook',name:'Bitch-Blick',description:'Ein eiskalter Blick friert einen ungeschützten Gegner 2 Sekunden lang ein. Ein Block verhindert das Einfrieren.',active:.43,duration:.87},
{"kind": "joke", "name": "SCHLECHTER WITZ", "description": "Friert den Gegner für 2 Sekunden ein.", "active": 0.42, "duration": 0.98},
{"kind": "finger", "name": "FINGERWURF", "description": "Zieht seinen Finger ab und wirft ihn für 22 Schaden auf den Gegner.", "active": 0.42, "duration": 0.98},
{"kind": "fury", "name": "AUSRASTEN", "description": "Schlägt um sich und schleudert den Gegner zurück.", "active": 0.42, "duration": 0.98},
 {kind:'fame',name:'FAME',description:'Strahlt in Gold, wächst und verursacht 6 Sekunden lang 40 % mehr Schaden.',active:.43,duration:1},
 {kind:'bettina',name:'BETTINA RUFEN',description:'Bettina stürmt mit ihrer Spritze heran und rennt den Gegner um.',active:.52,duration:1.04},
] as const;
export type ThirdKind=typeof THIRD[number]['kind'];
