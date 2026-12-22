'use client';

import {useState} from 'react';
import {FIGHTERS} from '@/lib/fighters';
import type {CampaignProgress} from '@/lib/campaign-shop';
import {boxes,items,type Bag,type Item} from '@/lib/items';
import Image from 'next/image';
import {Gift,ArrowRight,Check,Coins,Hand,LockSimple,ShoppingBag,TShirt} from '@phosphor-icons/react';
import './shop-panel.css';

const PRICE = 500;
const BOTTLE_PRICE = 250;

type ShopPanelProps = {
 inventory:boolean;
 progress:CampaignProgress|null;
 fighter:number;
 openBox:(price:number)=>void;
 goShop:()=>void;
 equipClassic:(item:'airpods-pro'|'broken-bottle',flag:boolean)=>void;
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

export default function ShopPanel({inventory,progress,fighter,openBox,goShop,equipClassic,bag={},trade,coins,onLogin,owned=false,busy=false,feedback,onBuy,onFighters,bottleOwned=false,onBuyBottle}:ShopPanelProps){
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
   <div><p className="tek-shop-overline"><ShoppingBag weight="duotone" aria-hidden="true"/> TEKME / AUSRÜSTUNG</p><h2 id="tek-shop-title">{inventory?'Inventar':'Shop'}</h2></div>
   <div className="tek-shop-wallet" aria-label="Dein Münzstand">
    <Coins weight="duotone" aria-hidden="true"/>
    <div><small>DEIN MÜNZSTAND</small><strong>{guest?'Gast':`${coins.toLocaleString('de-DE')} Coins`}</strong></div>
   </div>
  </header>
  {inventory?<div className="stash">
   <div className="stash-row"><strong>{FIGHTERS[fighter].name}</strong><button onClick={guest?onLogin:goShop}>{guest?'Anmelden':'Zum Shop'}</button></div>
   {guest?<p>Melde dich für dein Inventar an.</p>:!owned&&!bottleOwned&&!Object.values(bag).some(Boolean)&&<p>Dein Inventar ist leer.</p>}
   {(['airpods-pro','broken-bottle'] as const).map(item=>{
    const head=item==='airpods-pro';
    if(!(head?owned:bottleOwned))return null;
    const active=!!(head?progress?.airpodsFighters:progress?.bottleFighters)?.includes(fighter)&&(head||bag.sword!==1);
    return <div className="stash-row" key={item}>
     <Image unoptimized src={'/animation/'+(head?'airpods-pro':'bottle')+'-icon.webp'} width={52} height={52} alt=""/>
     <span>{head?'AirPods Pro':'Bierflasche'}<small>{FIGHTERS[fighter].name}</small></span>
     <button disabled={busy} aria-pressed={active} onClick={()=>equipClassic(item,!active)}>{active?'Ablegen':'Anlegen'}</button>
    </div>;
   })}
   {(Object.keys(items) as Item[]).map(k=>{
    if(!bag[k])return null;
    const gear=k==='sword'||k==='halo'||k==='launcher';
    return <div className="stash-row" key={k}>
     <Image unoptimized src={'/gear/'+k+'.svg'} width={52} height={52} alt=""/>
     <span>{k==='ammo'?'Raketen':items[k][0]}<small>{gear?'Alle Kämpfer':'Im Kampf einsetzbar'}</small></span>
     {gear?<button disabled={busy} aria-pressed={bag[k]===1} onClick={()=>trade('equip',k)}>{bag[k]===1?'Ablegen':'Anlegen'}</button>:<b>× {bag[k]}</b>}
    </div>;
   })}
  </div>:<>
  <nav className="gear-tabs">{['Tränke','Raketen','Licht','Klassiker','Mystery-Boxen'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}</nav>
  {tab===4&&<div className="stash">{boxes.map(box=><div key={box.name} className="stash-row">
   <Gift size={42} weight="duotone"/>
   <span>{box.name}<small>{box.itemChance}% Item · {100-box.itemChance-box.miss}% Coins · {box.miss}% Niete</small></span>
   <button disabled={busy||coins!==null&&coins<box.price} onClick={()=>guest?onLogin():openBox(box.price)}>{guest?'Anmelden':'Öffnen'} · {box.price} Coins</button>
  </div>)}</div>}
  {groups[tab]?.map(k=>{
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
  </>}</>}<footer className="tek-shop-footer">
   <p>{inventory||tab===4?'':guest?'Zum Kaufen bitte anmelden.':tab===3?'Unter Kämpfer anlegen.':'Für alle Kämpfer. Tränke und Raketen im Kampf unten antippen.'}</p>
   <span role="status" aria-live="polite">{feedback}</span>
  </footer>
 </section>;
}
