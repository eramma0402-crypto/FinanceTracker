import React, {useEffect,useState} from 'react';
import {View,Text,TouchableOpacity} from 'react-native';
export default function ApiSettings(){
 const [rates,setRates]=useState(null),[status,setStatus]=useState('Loading...');
 async function refresh(){setStatus('Loading...');try{const res=await fetch('https://open.er-api.com/v6/latest/USD');if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(data.result!=='success'||!data.rates)throw Error('Invalid response');setRates(data.rates);setStatus('API data loaded successfully');}catch(e){setStatus(e.message);}}
 useEffect(()=>{refresh();},[]);
 return <View style={{padding:18,backgroundColor:'white',borderRadius:16,marginTop:16}}><Text style={{fontSize:22,fontWeight:'bold'}}>Exchange Rates</Text><Text>{status}</Text><Text>Base currency: USD</Text>{rates&&['KZT','EUR','GBP','JPY'].map(c=><Text key={c} style={{padding:10}}>{c}: {rates[c]?.toFixed(2)}</Text>)}<TouchableOpacity onPress={refresh}><Text style={{color:'#15803D',padding:12}}>Refresh API Data</Text></TouchableOpacity><Text>Source: ExchangeRate-API</Text></View>;
}