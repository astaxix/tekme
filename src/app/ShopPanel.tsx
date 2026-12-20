'use client';

import {ArrowRight,Check,Coins,LockSimple,ShoppingBag,TShirt} from '@phosphor-icons/react';
import './shop-panel.css';

const PRICE = 500;

type ShopPanelProps = {
 coins: number | null;
 onLogin: () => void;
 owned?: boolean;
 busy?: boolean;
 feedback?: string | null;
 onBuy?: () => void;
 onFighters?: () => void;
};

function EarbudsArtwork(){
 return <svg className="tek-shop-pixel" viewBox="0 0 112 86" role="img" aria-label="Zwei weiße AirPods Pro in Pixeloptik" shapeRendering="crispEdges">
  <path fill="#101118" opacity=".8" d="M25 75h62v4H75v3H36v-3H25z"/>
  {/* Rear bud: straight stem and the tall vent facing the camera. */}
  <path fill="#161925" d="M26 13h18v2h7v4h5v6h3v11h-3v7h-5v7h-4v18h-3v7H31v-5h-3V45h-5v-4h-4V26h3v-8h4z"/>
  <path fill="#8791a3" d="M27 16h18v3h6v5h4v11h-3v7h-5v8h-4v17h-3v5h-7v-4h-2V43h-5v-4h-4V27h3v-7h2z"/>
  <path fill="#eef2f8" d="M29 17h15v3h6v5h3v9h-3v7h-5v8h-4v17h-2v4h-5v-5h-1V42h-5v-4h-4V27h3v-7h2z"/>
  <path fill="#fff" d="M31 18h11v3h6v4h3v6h-3v-4h-4v-3H30v8h-3v-7h2v-5h2zM35 47h3v18h-3z"/>
  <path fill="#343a4b" d="M36 24h6v3h2v11h-2v3h-6v-3h-2V27h2z"/>
  <path fill="#181c25" d="M37 27h4v11h-4z"/><path fill="#626a7b" d="M37 28h1v7h-1z"/>
  <path fill="#a5adbf" d="M32 41h12v3h-4v3h-5v-3h-3zM34 68h5v2h-5z"/>
  {/* Near bud: diagonally angled shell, silicone tip, and a long stem. */}
  <path fill="#161925" d="M69 27h17v4h8v4h5v9h-3v7h-5v5h-7v5h-5v5h-5v9h-4v5H57v-4h-4v-8h3V54h4v-9h-5v-7h5v-6h9z"/>
  <path fill="#8c96aa" d="M68 30h17v4h8v4h4v5h-3v7h-5v4h-7v5h-5v5h-5v9h-4v4H59v-4h-3v-5h3V54h4v-8h-5v-6h5v-6h5z"/>
  <path fill="#f3f5fb" d="M68 33h16v3h8v4h3v4h-3v5h-5v3h-7v5h-5v5h-5v9h-4v4h-6v-4h-2v-2h3V54h4v-9h-5v-4h5v-5h3z"/>
  <path fill="#c6cedd" d="M84 34h8v3h4v4h3v5h-4v4h-5v2h-6v-3h-4v-9h4z"/>
  <path fill="#f8faff" d="M86 35h5v3h4v4h2v3h-4v3h-5v2h-3v-3h-3v-6h4z"/>
  <path fill="#fff" d="M87 36h4v2h3v4h-2v-2h-7v-2h2zM65 41h4v-5h8v3h-7v4h-5zM63 59h4v-5h4v5h-4v10h-4z"/>
  <path fill="#343a4b" d="M63 45h5v-3h10v3h-2v3h-5v2h-8z"/>
  <path fill="#181c25" d="M64 46h6v-2h7v2h-3v2h-5v1h-5z"/>
  <path fill="#a5adbf" d="M61 70h5v5h-6v-3h1z"/>
  <path fill="#ede5d8" opacity=".65" d="M14 37h2v2h-2zM103 54h2v2h-2z"/>
 </svg>;
}

export default function ShopPanel({coins,onLogin,owned=false,busy=false,feedback,onBuy,onFighters}:ShopPanelProps){
 const guest=coins===null;
 const purchased=owned;
 const shortfall=coins===null?0:Math.max(0,PRICE-coins);
 const title=guest?'Anmelden':busy?'Wird gespeichert …':purchased?'Zu den Kämpfern':shortfall?'Zu wenig Coins':'Für 500 Coins kaufen';
 const unavailable=!guest&&(busy||(!purchased&&shortfall>0)||(purchased?!onFighters:!onBuy));
 const action=guest?onLogin:purchased?onFighters:onBuy;
 return <section className="tek-shop" aria-labelledby="tek-shop-title">
  <header className="tek-shop-header">
   <div><p className="tek-shop-overline"><ShoppingBag weight="duotone" aria-hidden="true"/> KOSMETIK</p><h2 id="tek-shop-title">Shop</h2></div>
   <div className="tek-shop-wallet" aria-label="Dein Münzstand">
    <Coins weight="duotone" aria-hidden="true"/>
    <div><small>DEIN MÜNZSTAND</small><strong>{guest?'Gast':`${coins.toLocaleString('de-DE')} Coins`}</strong></div>
   </div>
  </header>
  <div className="tek-shop-category"><span><TShirt weight="duotone" aria-hidden="true"/> Hüte</span><span>01 ITEM</span></div>
  <article className="tek-shop-card" aria-labelledby="tek-shop-airpods">
   <div className="tek-shop-stage"><span aria-hidden="true">01</span><EarbudsArtwork/></div>
   <div className="tek-shop-copy">
    <div className="tek-shop-item-meta">
     <span>ACCESSOIRE</span>
     {purchased&&<span className="tek-shop-owned"><Check weight="bold" aria-hidden="true"/> IM BESITZ</span>}
    </div>
    <h3 id="tek-shop-airpods">AirPods Pro</h3>
    <p>Weiße Pixel-Ohrhörer für deinen Kämpfer. Rein kosmetisch, ohne Kampfbonus.</p>
    <div className="tek-shop-purchase">
     <span className="tek-shop-price"><Coins weight="duotone" aria-hidden="true"/> {PRICE} <small>Coins</small></span>
     <button type="button" className="tek-shop-action" disabled={unavailable} onClick={action} aria-busy={busy||undefined}>
      {guest&&<LockSimple weight="fill" aria-hidden="true"/>}{title}
      {!guest&&!busy&&(purchased||!shortfall)&&<ArrowRight weight="bold" aria-hidden="true"/>}
     </button>
    </div>
   </div>
  </article>
  <footer className="tek-shop-footer">
   <p>{guest?'Melde dich an, um Items zu kaufen.':!purchased&&shortfall>0?`Dir fehlen noch ${shortfall.toLocaleString('de-DE')} Coins.`:purchased?'Ausrüsten kannst du das Item beim jeweiligen Kämpfer.':'Nur Spielmünzen, kein Echtgeld.'}</p>
   <span role="status" aria-live="polite">{feedback}</span>
  </footer>
 </section>;
}
