import type { Metadata, Viewport } from 'next';
import './globals.css';
import './battle.css';
import './mobile.css';
import './hud.css';
export const metadata: Metadata = {
  title: 'TekMe — Deine Crew. Deine Arena.',
  description: 'Zwölf Fighter. 36 Specials. Fordere deine Freunde zum 1v1 heraus — direkt im Browser.',
  manifest: '/manifest.webmanifest',
  icons: {icon:'/icon.svg',apple:'/icon.svg'},
  appleWebApp: {capable:true, statusBarStyle:'black-translucent',title:'TekMe'},
};
export const viewport: Viewport = {width:'device-width',initialScale:1,maximumScale:1,userScalable:false,viewportFit:'cover',themeColor:'#0e0e12'};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="de"><body>{children}</body></html>;
}
