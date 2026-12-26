export function season(date=new Date()){const m=date.getMonth();return m===11||m<2?'winter':m<5?'spring':m<8?'summer':'autumn'}
export const festive=(date=new Date())=>date.getMonth()===11||date.getMonth()===0&&date.getDate()<7;
