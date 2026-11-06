import React from 'react';
import { Stack } from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {View,ActivityIndicator} from 'react-native';
import {useFonts} from 'expo-font';
import {Inter_400Regular} from '@expo-google-fonts/inter/400Regular';
import {InstrumentSerif_400Regular} from '@expo-google-fonts/instrument-serif/400Regular';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {colors} from '../components/ui';
const queryClient=new QueryClient({defaultOptions:{queries:{retry:1}}});
export default function Layout(){const[loaded,error]=useFonts({Inter:Inter_400Regular,Display:InstrumentSerif_400Regular});if(!loaded&&!error)return <View style={{flex:1,backgroundColor:colors.bg,justifyContent:'center'}}><ActivityIndicator color={colors.accent}/></View>;return <QueryClientProvider client={queryClient}><StatusBar style="light"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.bg}}}/></QueryClientProvider>}
