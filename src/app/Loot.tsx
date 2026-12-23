import {useId} from 'react';
const shapes=[
 'M5 19V12Q16 -3 27 12V25L21 28V18H11V28L5 25ZM5 15H27M16 5V20',
 'M11 4L4 8L1 20L7 22L10 15L7 29L16 26L25 29L22 15L25 22L31 20L28 8L21 4L16 10ZM16 10V26M9 19H23',
 'M7 27L6 19L2 12L5 9L9 12V5H14V3H19V5H24V8H28V17L23 24V28ZM9 21H23M14 5V12M19 5V12M24 7V13',
 'M6 4H19L17 14L21 19L29 22V28H3V20L6 16ZM5 9H19M3 24H29M12 14H18M12 18H20',
 'M4 29L18 11L13 5L22 2L29 10L23 17L21 14L7 30ZM18 11L25 5',
 'M6 17A10 11 0 1 0 26 17A10 11 0 1 0 6 17M11 17A5 6 0 1 1 21 17A5 6 0 1 1 11 17M8 7L16 1L24 7L16 13Z',
 'M13 6V2H19V6M5 18A11 11 0 1 0 27 18A11 11 0 1 0 5 18M16 10V18L22 21',
 'M14 5V2H18V5Q25 7 25 18L29 23H3L7 18Q7 7 14 5ZM12 24Q16 33 20 24M7 18H25',
 'M7 18Q0 10 12 7L10 13Q18 7 16 1Q30 11 24 18A9 9 0 1 1 7 18M11 21A5 5 0 1 0 21 21A5 5 0 1 0 11 21',
 'M16 29L2 14L6 5H12L16 9L20 5H26L30 14ZM2 14H30M12 14L16 29L20 14L16 9Z',
 'M6 26L2 6L10 13L16 2L22 13L30 6L26 26ZM6 21H26M16 12L19 16L16 19L13 16Z',
 'M16 2L28 8V23L16 30L4 23V8ZM16 7L23 16L16 25L9 16Z',
 'M4 14Q16 -3 28 14L26 20H6ZM6 20Q16 32 26 20M5 15H27',
 'M3 24L21 4L28 10L10 30ZM17 9L24 15M2 17H5M15 27H20',
 'M13 7V2H19V7L24 13V29H8V13ZM8 15H24M8 24H24',
 'M16 29L2 12L8 4L16 9L24 4L30 12ZM2 12H30M16 9V29',
 'M6 17A10 11 0 1 0 26 17A10 11 0 1 0 6 17M10 5H22V12L16 16L10 12Z',
 'M4 5H28V17Q27 24 16 30Q5 24 4 17ZM16 6V28M5 14H28',
 'M2 16A14 14 0 1 0 30 16A14 14 0 1 0 2 16M7 16A9 9 0 1 0 25 16A9 9 0 1 0 7 16M12 12H20L14 21',
 'M16 2L28 9L24 21L16 30L8 21L4 9ZM4 9L16 16L28 9M16 16V30',
 'M4 2H12L21 17L15 21ZM28 2H20L11 17L17 21ZM8 22A8 8 0 1 0 24 22A8 8 0 1 0 8 22',
 'M17 11A7 7 0 1 1 21 15L8 29L2 23L6 19L9 22ZM20 9H24',
 'M20 2L25 7L20 13L23 16L16 23L13 20L6 29L2 25L10 16L8 14ZM12 10L19 17M15 7L22 14',
 'M2 6H30V13Q25 16 30 19V26H2V19Q7 16 2 13ZM21 6V26M8 13H16M8 18H13',
 'M2 6L11 3L21 7L30 4V26L21 29L11 25L2 28ZM11 3V25M21 7V29M5 19L15 12L24 18',
 'M2 5L16 10L30 5L27 20L16 28L5 20ZM7 13L13 15L11 18ZM25 13L19 15L21 18Z',
 'M5 29V11L16 2L27 11V29H21V14L16 10L11 14V29Z',
 'M2 5H30V27H2ZM5 21L11 14L15 18L21 10L27 21ZM8 10H11V12H8Z',
 'M7 2H25V30L20 26L16 30L12 26L7 30ZM11 8H21M11 14H21M11 20H18',
 'M2 16A14 14 0 1 0 30 16A14 14 0 1 0 2 16M16 7L22 16L16 25L10 16Z',
 'M10 2H22V30H10ZM13 7H19M13 13H19M13 19H19',
 'M6 12A10 10 0 1 0 26 12A10 10 0 1 0 6 12M14 22V30H18V22M11 13L16 7',
 'M2 6H30V26H2ZM7 10H25V20H7ZM10 23H21'
];
const tones=['#86caff','#53e0da','#f45e49','#64a6ff','#c17bff','#ffbf48','#e4bc81','#64edbe','#ff652f','#6ddaff','#ad75ff','#ffd465'];
export function ItemArt({index}:{index:number}){
 const id=useId(),tone=tones[index%12];
 return <svg viewBox="0 0 32 32" className="item-art" aria-hidden="true">
  <defs><linearGradient id={id} x2=".35" y2="1"><stop stopColor="#fffde1"/><stop offset=".37" stopColor={tone}/><stop offset=".42" stopColor="#41385b"/><stop offset=".83" stopColor={tone}/><stop offset="1" stopColor="#21152f"/></linearGradient></defs>
  <path d={shapes[index]} fill={'url(#'+id+')'} stroke="#17112b" strokeWidth="2" strokeLinejoin="round" fillRule="evenodd"/>
  <path d={shapes[index]} fill="none" stroke="#fff1ba" strokeWidth=".65" strokeLinejoin="round"/>
 </svg>
}
export function Chest({loot,label}:{loot:number;label:string}){
 const [item,grade]=label.split(' · ');
 return <div className="treasure" style={{color:tones[6+loot]}}>
  <div className="vault">
   <div className="rays"/>
   <div className="coffer"/>
   {Array.from({length:28},(_,i)=><span key={i} style={{transform:'rotate('+i*137+'deg)'}}><i style={{animationDelay:(.85+i%7*.05)+'s',height:(3+i%5)+'px'}}/></span>)}
   <div className="drop"><ItemArt index={6+loot}/></div>
  </div>
  <div className="treasure-name"><strong>{grade}</strong><h3>{item}</h3></div>
 </div>
}
