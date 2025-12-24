import { View, Text, TextInput, Keyboard, BackHandler, Button } from 'react-native'
import React, { useCallback, useRef } from 'react'
import {StyleSheet} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Bottom, { bottomprop } from '@/components/ui/Bottom';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Drawer from 'expo-router/drawer';
import { AntDesign } from '@expo/vector-icons';
import {useDispatch, useSelector } from "react-redux";
import { RootState , addKitty} from '@/components/ui/CombinedStore';
import { Owedlist } from '@/components/ui/types';

const  create = () => {
  const [name, setname] = React.useState('');
  const [id, setid] = React.useState(0);
  const [currency, setcurrency] = React.useState<string>('Select Currency');
  const ref = useRef<bottomprop>(null);
  const dispatch = useDispatch();
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const firstkitty = kitties?.[0]?.id ?? 0;
  const scrollto = useCallback(()=>{
    Keyboard.dismiss();
    const isactive = ref?.current?.isactive();
    if(isactive){
      ref?.current?.scrollto(100);
    }else{
      ref?.current?.scrollto(-376); 
    }
  },[])
useFocusEffect(
  useCallback(() => {
    return () => {
      ref?.current?.scrollto(100); 
    };
  }, [])
);
useFocusEffect(
useCallback(() => {
  const onBackPress = () => {
    router.replace({pathname:"/vacation/[id]" , params:{id:String(firstkitty)}});
    setname("");
    return true;
  };
  const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
  return () => subscription.remove();
}, [])
);

  return (
    <SafeAreaProvider>
      <Drawer.Screen 
      name="create" 
      options={{
        title: "Create a Kitty",
        headerShown: true ,
        headerLeft : () =>{
          return <Text onPress={()=>{
            if(kitties?.length){
              router.replace({pathname :"/vacation/[id]" , params:{id : String(firstkitty)}}); 
              setname("");
            }else{
              router.replace("/");
            }
          }
          }><AntDesign name="arrowleft" size={24} color="black" /></Text>},
        headerRight: ()=>{
          return <Button title={'Next'} onPress={()=>{
            if(name.trim() != ''){
              dispatch(addKitty({id:id , kitties : [] , initial : {id:id, EventName : name , Currency : currency , CreatedAt : Date.now().toString() , TotalCostofGroup :0 , Costme:0 , IPaid :0 , IReceived:0,Iowe:0 , OwedList:[]} , Name : "" , Participants : []}));
              setid(prev => prev+1);
              setname('');
              router.push({pathname : "/(actual)/Name" , params:{id :id }});
            }
          }}/>
        }}}/>
    <GestureHandlerRootView style={[{flex:1}]}>
    <View style={[styles.vv]} 
    onResponderGrant={()=>{
      ref?.current?.scrollto(100);
    }}>
      <View>      
        <Text> Easily split group expenses </Text>
        <Text> 
        Create a Kitty for any event or group of friends for 
        which you want to track expenses. Quickly see who 
        owes what at the end
        </Text>
      </View>
      <View>
        <TextInput style={styles.input} value={name} onChangeText={setname} onSubmitEditing={Keyboard.dismiss}/>
        <Text
          style={styles.input}
          onPress={scrollto}
        >{currency}</Text>
      </View>
    </View>
      <View style={styles.bottomWrapper}>
        <Bottom ref = {ref} setcurrency={setcurrency} />
      </View>
    </GestureHandlerRootView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },

  vv:{
    height:"100%",
    width:"100%",
  },
    bottomWrapper: {
    position: 'absolute',
    bottom: 550,
    left: 0,
    right: 0,
  },

});



export default  create;