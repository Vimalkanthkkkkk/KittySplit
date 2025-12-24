import {  BackHandler, StyleSheet, Text, View } from 'react-native'
import React, { useCallback } from 'react'
import { Stack, useFocusEffect, useRouter } from 'expo-router'
import AntDesign from '@expo/vector-icons/AntDesign';
import { useSelector } from 'react-redux';
import { Finalobject } from '@/components/ui/types';

const index = () => {
  const value = useSelector((state : Finalobject) => state?.kittiesObjects)
  const firstkitty = value?.[0]?.id ?? 0;

    const router = useRouter();
        useFocusEffect(
        useCallback(() => {
          const onBackPress = () => {
            router.replace("/vacation/");
            return true;
          };
          const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    
          return () => subscription.remove();
        }, [])
    );

  return (
    <View style={{display:"flex" , flexDirection:"column" , justifyContent:"space-evenly"}}>
      <Stack.Screen options={{headerShown:true,title:"Select Item type",
        headerLeft : () =>{
        return <Text onPress={()=>{router.replace({pathname:"/vacation/[id]" , params:{id:String(firstkitty)}})}}><AntDesign name="arrowleft" size={24} color="black" /></Text>},
      }}/>
        <Text onPress={() => router.replace({pathname:"/(actual)/ExpensesLayout" , params:{type : "Expenses"}})} style={[styles.input]}>Expense</Text>
        <Text onPress={() => router.replace("/(actual)/Transfer")} style={[styles.input]}>Transfer</Text>
        <Text onPress={() => router.replace({pathname:"/(actual)/ExpensesLayout" , params:{type : "Income"}})} style={[styles.input]}>Income</Text>   
    </View>
  )
}

export default index;

const styles = StyleSheet.create({
input: {
    height: 60,
    margin: 12,
    padding: 16,
    fontSize:22,
    backgroundColor:"lightgray",
    borderRadius:12,
  },
})