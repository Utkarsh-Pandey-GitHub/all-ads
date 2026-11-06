import React from 'react';
import {Text,View,useWindowDimensions} from 'react-native';
import {colors,s} from './ui';

export default function PageHeading({title,subtitle}:{title:string;subtitle:string}){const {width}=useWindowDimensions();return <View style={{paddingVertical:width<700?12:24,paddingBottom:width<700?16:32,marginBottom:6,minHeight:width<700?150:210,justifyContent:'center'}}><View style={{gap:16,maxWidth:680}}><Text style={{fontFamily:'Inter',fontSize:11,letterSpacing:1.6,color:colors.accent}}>ADOPS AI / MARKETING INTELLIGENCE</Text><Text style={[s.title,{fontSize:width>1000?52:width<420?34:40,lineHeight:width>1000?56:width<420?39:45}]}>{title}</Text><Text style={[s.body,{maxWidth:530}]}>{subtitle}</Text></View></View>}
