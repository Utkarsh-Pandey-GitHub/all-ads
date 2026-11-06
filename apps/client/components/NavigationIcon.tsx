import React from 'react';
import Svg,{Path,Rect,Circle} from 'react-native-svg';
export default function NavigationIcon({name,color='#fff',size=19}:{name:string;color?:string;size?:number}){
 let icon:React.ReactNode;
 switch(name){
 case 'More':icon=<><Circle cx="5" cy="12" r="1"/><Circle cx="12" cy="12" r="1"/><Circle cx="19" cy="12" r="1"/></>;break;
 case 'collapse':case 'expand':icon=<><Rect x="3" y="4" width="18" height="16" rx="2"/><Path d="M9 4v16"/><Path d={name==='collapse'?'m16 9-3 3 3 3':'m14 9 3 3-3 3'}/></>;break;
 case 'Overview':icon=<><Rect x="3" y="3" width="7" height="7" rx="1"/><Rect x="14" y="3" width="7" height="7" rx="1"/><Rect x="3" y="14" width="7" height="7" rx="1"/><Rect x="14" y="14" width="7" height="7" rx="1"/></>;break;
 case 'Business':icon=<Path d="M4 21V5h11v16M15 10h5v11M2 21h20M8 9h3M8 13h3M8 17h3"/>;break;
 case 'Strategy':icon=<Path d="M4 20V4m0 0c5-4 11 4 16 0v10c-5 4-11-4-16 0"/>;break;
 case 'Campaigns':icon=<Path d="m3 11 14-6v14L3 14zM6 15l2 6h4l-2-5M21 9v6"/>;break;
 case 'Creatives':icon=<><Rect x="3" y="3" width="18" height="18" rx="3"/><Circle cx="8" cy="8" r="1.5"/><Path d="m3 17 6-5 4 4 4-6 4 4"/></>;break;
 case 'Analytics':icon=<Path d="M4 3v18h17M8 16v-5M13 16V7M18 16V4"/>;break;
 case 'Weekly review':icon=<><Rect x="4" y="3" width="16" height="18" rx="2"/><Path d="M8 8h8M8 12h8M8 16h4"/></>;break;
 default:icon=<Path d="m9 15 6-6M8 17l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 7l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>;
 }
 return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">{icon}</Svg>;
}
