import React,{useEffect,useState} from 'react';
import {View,Text,Switch,TouchableOpacity} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
export default function SettingsScreen({onBack}){
 const [reminders,setReminders]=useState(true),[compact,setCompact]=useState(false),[ready,setReady]=useState(false),[status,setStatus]=useState('');
 useEffect(()=>{AsyncStorage.getItem('finance_preferences').then(v=>{if(v){const p=JSON.parse(v);setReminders(!!p.reminders);setCompact(!!p.compact);}}).catch(e=>setStatus(e.message)).finally(()=>setReady(true));},[]);
 async function save(){try{await AsyncStorage.setItem('finance_preferences',JSON.stringify({reminders,compact}));setStatus('Preferences saved');}catch(e){setStatus(e.message);}}
 return <View style={{padding:20,backgroundColor:'white',borderRadius:16}}><Text style={{fontSize:24,fontWeight:'bold'}}>Settings Screen</Text>{[['Budget reminder preference',reminders,setReminders],['Compact display preference',compact,setCompact]].map(([label,value,change])=><View key={label} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:16}}><Text style={{flex:1}}>{label}</Text><Switch value={value} onValueChange={change}/></View>)}<TouchableOpacity disabled={!ready} onPress={save}><Text style={{color:'#15803D',padding:12}}>Save Preferences</Text></TouchableOpacity><Text>{status}</Text><Text>FinanceTracker • Version 1.0.0</Text><TouchableOpacity onPress={onBack}><Text style={{color:'#15803D',padding:12}}>Back to Settings</Text></TouchableOpacity></View>;
}