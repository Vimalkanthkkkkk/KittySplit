import {  Dimensions,  SafeAreaView,  StyleSheet, Text} from 'react-native'
import React, { useCallback, useImperativeHandle } from 'react'
import { Gesture, GestureDetector, Pressable, ScrollView } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { countries } from './types';


const {height : screenheight} = Dimensions.get('window');

type bottom ={
    setcurrency : React.Dispatch<React.SetStateAction<string>>  
};

export type bottomprop = {
    scrollto : (val : number)=>void;
    isactive: ()=> boolean;
}

const Bottom = React.forwardRef<bottomprop,bottom>(({setcurrency} , ref) => {


const transy = useSharedValue(950);
const cont = useSharedValue({y:0});
const active = useSharedValue(false);
const scrollto = useCallback((val : number)=>{
    'worklet'
    active.value = val ! == 0 ;
    transy.value = withTiming(val);
} , []);

const isactive = useCallback(() => {
    return active.value;
}, []);

useImperativeHandle(ref , ()=> ({scrollto , isactive}) , [scrollto , isactive]);

const gesture = Gesture.Pan().onStart(()=>{
    cont.value = { y: transy.value}
}).onUpdate((e) =>{
    transy.value = e.translationY + cont.value.y
    transy.value = Math.max(transy.value , -screenheight/2.5)
}).onEnd(()=>{
    if(transy.value > -340 ){
        scrollto(100) ;
    }
});

const bottomstyle =useAnimatedStyle(()=>{
    return {
        transform : [{
            translateY:transy.value 
        }],
    }
})

const onPress = (value:string)=>{
    setcurrency(value);
    scrollto(100);
}

  return (
    <SafeAreaProvider>
        <SafeAreaView>
    <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.bottom  , bottomstyle]} >
            <Text style={[styles.text]}></Text>
  <ScrollView 
    style={[{ flex: 1 , overflow:"scroll" , zIndex:22}]} 
    contentContainerStyle={{ padding: 5 }}
    nestedScrollEnabled={true}>
          {countries.map((cntry, i) => (
            <Pressable key={i} onPress={()=>{onPress(`${cntry.country}-${cntry.code}`)}}>
                <Text key={i} style={styles.item}>
                {cntry.country} - {cntry.code}
                </Text>
            </Pressable>
          ))}
  </ScrollView>
        </Animated.View>
    </GestureDetector>
        </SafeAreaView>
    </SafeAreaProvider>
  )
});

export default Bottom

const styles = StyleSheet.create({
    bottom :{
        height:screenheight/2 ,    
        width:"100%" ,
        backgroundColor:"blue",
        position:"absolute",
        top:screenheight/2,
        borderRadius:22 ,
        overflow:"scroll",
    } ,
    text:{
        fontSize:16,
        paddingTop:9,
        alignSelf:"center" ,
        width:100,
    } ,
    item: {
        padding: 10,
        backgroundColor: "white",
        marginVertical: 2,
        marginBottom:25,
        zIndex:88
  },

})