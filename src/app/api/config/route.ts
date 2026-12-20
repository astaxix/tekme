import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export function GET(){return NextResponse.json({transport:'vercel-websocket',revision:'ready-and-royal-23',rules:{roundLimit:null,winsToMatch:3,specialCost:50},configured:Boolean(process.env.DATABASE_URL)},{headers:{'Cache-Control':'no-store'}});}
