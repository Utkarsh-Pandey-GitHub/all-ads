import React,{useEffect,useId,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,StyleSheet,View} from 'react-native';
import Svg,{Defs,LinearGradient,Path,Stop} from 'react-native-svg';
const AnimatedPath=Animated.createAnimatedComponent(Path);
const phases=Array.from({length:13},(_,i)=>i/12);
// Original sampled geometry: thin, phase-shifted strands with quadratic smoothing.
// REA's static inspection established the reference's strand/gradient/smoothing design.
function curve(index:number,phase:number){
 const time=phase*Math.PI*2;
 const points=Array.from({length:33},(_,sample)=>{
  const u=sample/32;
  const strand=index-11.5;
  const envelope=.6+.4*Math.sin(u*Math.PI);
  const wave=Math.sin(u*Math.PI*1.5+strand*.14+time)*32;
  const twist=Math.sin(u*Math.PI*.75-strand*.28+time)*16;
  return {x:-90+u*890,y:245-u*195+strand*2.8+(wave+twist)*envelope};
 });
 let path=`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
 for(let i=1;i<points.length-1;i++){
  const p=points[i],next=points[i+1];
  path+=` Q ${p.x.toFixed(2)} ${p.y.toFixed(2)} ${((p.x+next.x)/2).toFixed(2)} ${((p.y+next.y)/2).toFixed(2)}`;
 }
 const end=points[points.length-1];return path+` L ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}
const strandColor=(index:number)=>`rgb(${Math.round(24+162*index/23)},${Math.round(226+29*index/23)},${Math.round(153-117*index/23)})`;
export default function FlowField({panoramic=false}:{panoramic?:boolean}){
 const progress=useRef(new Animated.Value(0)).current;
 const [reduceMotion,setReduceMotion]=useState(true);
 const [active,setActive]=useState(AppState.currentState==='active');
 const gradient=useId().replace(/:/g,'')+'flow';
 useEffect(()=>{let alive=true;AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(alive)setReduceMotion(value);}).catch(()=>{});const preference=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);const state=AppState.addEventListener('change',value=>setActive(value==='active'));return()=>{alive=false;preference.remove();state.remove();};},[]);
 useEffect(()=>{if(reduceMotion||!active){progress.stopAnimation();progress.setValue(0);return;}const loop=Animated.loop(Animated.timing(progress,{toValue:1,duration:22000,easing:Easing.linear,useNativeDriver:false,isInteraction:false}));loop.start();return()=>loop.stop();},[progress,reduceMotion,active]);
 return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox="0 0 720 280" preserveAspectRatio={panoramic?"none":"xMidYMid slice"}><Defs><LinearGradient id={gradient} x1="0%" y1="100%" x2="100%" y2="0%"><Stop offset="0%" stopColor="#18e299"/><Stop offset="48%" stopColor="#baff24"/><Stop offset="100%" stopColor="#39755a"/></LinearGradient></Defs>{Array.from({length:24},(_,i)=>{const d=progress.interpolate({inputRange:phases,outputRange:phases.map(phase=>curve(i,phase))});return <AnimatedPath key={i} d={d} fill="none" stroke={strandColor(i)} strokeWidth={.75} strokeLinecap="round" strokeLinejoin="round" opacity={.7}/>;})}{[3,10,17].map(i=><AnimatedPath key={`signal-${i}`} d={progress.interpolate({inputRange:phases,outputRange:phases.map(phase=>curve(i,phase))})} fill="none" stroke="#baff24" strokeWidth={1.15} strokeDasharray="26 920" strokeDashoffset={progress.interpolate({inputRange:[0,1],outputRange:[940,-940]})} opacity={.6}/>)}</Svg></View>;
}
