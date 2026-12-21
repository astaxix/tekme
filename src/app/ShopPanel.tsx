'use client';

import {useState} from 'react';
import {items,type Bag,type Item} from '@/lib/items';
import Image from 'next/image';
import {ArrowRight,Check,Coins,Hand,LockSimple,ShoppingBag,TShirt} from '@phosphor-icons/react';
import './shop-panel.css';

const PRICE = 500;
const BOTTLE_PRICE = 250;

type ShopPanelProps = {
 bag?:Bag;
 trade:(action:'buy'|'equip',item:Item)=>void;
 coins: number | null;
 onLogin: () => void;
 owned?: boolean;
 busy?: boolean;
 feedback?: string | null;
 onBuy?: () => void;
 onFighters?: () => void;
 bottleOwned?: boolean;
 onBuyBottle?: () => void;
};

export default function ShopPanel({bag={},trade,coins,onLogin,owned=false,busy=false,feedback,onBuy,onFighters,bottleOwned=false,onBuyBottle}:ShopPanelProps){
 const [tab,setTab]=useState(0);
 const groups:Item[][]=[['heal','power'],['launcher','ammo'],['sword','halo'],[]];
 const guest=coins===null;
 const purchased=owned;
 const shortfall=coins===null?0:Math.max(0,PRICE-coins);
 const title=guest?'Anmelden':busy?'Wird gespeichert …':purchased?'Zu den Kämpfern':shortfall?'Zu wenig Coins':'Für 500 Coins kaufen';
 const unavailable=!guest&&(busy||(!purchased&&shortfall>0)||(purchased?!onFighters:!onBuy));
 const action=guest?onLogin:purchased?onFighters:onBuy;
 const bottleShortfall=coins===null?0:Math.max(0,BOTTLE_PRICE-coins);
 const bottleBlocked=!guest&&(busy||(bottleOwned?!onFighters:bottleShortfall>0||!onBuyBottle));
 const bottleAction=guest?onLogin:bottleOwned?onFighters:onBuyBottle;
 const bottleTitle=guest?'Für Bierflasche anmelden':busy?'Wird gespeichert …':bottleOwned?'Bierflasche ausrüsten':bottleShortfall?'Zu wenig Coins für Bierflasche':'Bierflasche für 250 Coins kaufen';
 return <section className="tek-shop" aria-labelledby="tek-shop-title">
  <header className="tek-shop-header">
   <div><p className="tek-shop-overline"><ShoppingBag weight="duotone" aria-hidden="true"/> TEKME / AUSRÜSTUNG</p><h2 id="tek-shop-title">Shop</h2></div>
   <div className="tek-shop-wallet" aria-label="Dein Münzstand">
    <Coins weight="duotone" aria-hidden="true"/>
    <div><small>DEIN MÜNZSTAND</small><strong>{guest?'Gast':`${coins.toLocaleString('de-DE')} Coins`}</strong></div>
   </div>
  </header>
  <nav className="gear-tabs">{['Tränke','Raketen','Licht','Klassiker'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}</nav>
  {groups[tab].map(k=>{
   const [label,cost,description]=items[k],n=bag[k]??0,gear=k==='halo'||k==='sword',toggle=gear&&n>0;
   const locked=k==='ammo'&&!bag.launcher,short=coins!==null&&coins<cost;
   const caption=guest?'Anmelden':busy?'Speichern …':toggle?n===1?'Ablegen':'Anlegen':k==='launcher'&&n?'Im Besitz':locked?'Werfer nötig':short?'Zu wenig Coins':'Kaufen';
   return <article className="tek-shop-card" key={k}>
    <div className="tek-shop-stage"><Image unoptimized className="tek-shop-pixel" src={'/gear/'+k+'.svg'} width={240} height={240} alt=""/></div>
    <div className="tek-shop-copy">
     <div className="tek-shop-item-meta">{gear?n===1?'AKTIV':n?'IM BESITZ':'AUSRÜSTUNG':k==='launcher'||k==='ammo'?(bag.ammo??0)+' SCHUSS':n+' IM VORRAT'}</div>
     <h3>{label}</h3><p>{description}</p>
     <div className="tek-shop-purchase"><span className="tek-shop-price"><Coins/>{cost} Coins</span>
      <button className="tek-shop-action" disabled={!guest&&(busy||(!toggle&&(short||locked||!!(k==='launcher'&&n))))} onClick={()=>guest?onLogin():trade(toggle?'equip':'buy',k)}>{caption}</button>
     </div>
    </div>
   </article>;
  })}
  {tab===3&&<><div className="tek-shop-category"><span><TShirt weight="duotone" aria-hidden="true"/> Hüte</span><span>01 ITEM</span></div>
  <article className="tek-shop-card" aria-labelledby="tek-shop-airpods">
   <div className="tek-shop-stage"><span aria-hidden="true">AUSRÜSTUNG / 001</span><Image className="tek-shop-pixel" src="/animation/airpods-pro-icon.webp" alt="Zwei weiße AirPods Pro in Pixeloptik" width={384} height={384} unoptimized/><small aria-hidden="true">PIXEL-KOLLEKTION</small></div>
   <div className="tek-shop-copy">
    <div className="tek-shop-item-meta">
     <span>ACCESSOIRE</span>
     {purchased&&<span className="tek-shop-owned"><Check weight="bold" aria-hidden="true"/> IM BESITZ</span>}
    </div>
    <h3 id="tek-shop-airpods">AirPods Pro</h3>
    <p>Zwei weiße Pixel-Ohrhörer für deinen Kämpfer. Rein kosmetisch, ohne Kampfbonus.</p>
    <dl className="tek-shop-spec"><div><dt>Slot</dt><dd>Kopf</dd></div><div><dt>Ausrüsten</dt><dd>In der Kämpferauswahl</dd></div></dl>
    <div className="tek-shop-purchase">
     <span className="tek-shop-price"><Coins weight="duotone" aria-hidden="true"/> {PRICE} <small>Coins</small></span>
     <button type="button" className="tek-shop-action" disabled={unavailable} onClick={action} aria-busy={busy||undefined}>
      {guest&&<LockSimple weight="fill" aria-hidden="true"/>}{title}
      {!guest&&!busy&&(purchased||!shortfall)&&<ArrowRight weight="bold" aria-hidden="true"/>}
     </button>
    </div>
   </div>
  </article>
  <div className="tek-shop-category"><span><Hand weight="duotone" aria-hidden="true"/> Hand</span><span>01 ITEM</span></div>
  <article className="tek-shop-card tek-shop-card--bottle" aria-labelledby="tek-shop-bottle">
   <div className="tek-shop-stage"><span aria-hidden="true">AUSRÜSTUNG / 002</span><Image className="tek-shop-pixel" src="/animation/bottle-icon.webp" alt="Kaputte Bierflasche in Pixeloptik" width={384} height={384} unoptimized/><small aria-hidden="true">PIXEL-KOLLEKTION</small></div>
   <div className="tek-shop-copy">
    <div className="tek-shop-item-meta">
     <span>HAND-ACCESSOIRE</span>
     {bottleOwned&&<span className="tek-shop-owned"><Check weight="bold" aria-hidden="true"/> IM BESITZ</span>}
    </div>
    <h3 id="tek-shop-bottle">Kaputte Bierflasche</h3>
    <p>Wird pro Kämpfer ausgerüstet. Dein Standardschlag nutzt die Flasche, ohne zusätzlichen Schaden.</p>
    <dl className="tek-shop-spec"><div><dt>Slot</dt><dd>Hand</dd></div><div><dt>Ausrüsten</dt><dd>In der Kämpferauswahl</dd></div></dl>
    <div className="tek-shop-purchase">
     <span className="tek-shop-price"><Coins weight="duotone" aria-hidden="true"/> {BOTTLE_PRICE} <small>Coins</small></span>
     <button type="button" className="tek-shop-action" disabled={bottleBlocked} onClick={bottleAction} aria-busy={busy||undefined}>
      {guest&&<LockSimple weight="fill" aria-hidden="true"/>}{bottleTitle}
      {!guest&&!busy&&(bottleOwned||!bottleShortfall)&&<ArrowRight weight="bold" aria-hidden="true"/>}
     </button>
    </div>
    {!guest&&!bottleOwned&&bottleShortfall>0&&<p className="tek-shop-item-note">Für die Bierflasche fehlen dir {bottleShortfall.toLocaleString('de-DE')} Coins.</p>}
   </div>
  </article>
  </>}<footer className="tek-shop-footer">
   <p>{guest?'Zum Kaufen bitte anmelden.':tab===3?'Unter Kämpfer anlegen.':'Für alle Kämpfer. Tränke und Raketen im Kampf unten antippen.'}</p>
   <span role="status" aria-live="polite">{feedback}</span>
  </footer>
 </section>;
}
