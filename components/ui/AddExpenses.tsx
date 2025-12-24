import {  StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'

const AddExpenses = () => {
    const router = useRouter();
  return (
    <View style = {styles.button}>
      <Text onPress={(e)=>{
        router.replace("/(actual)")
      }}>+ AddExpenses</Text>
    </View>
  )
}

export default AddExpenses

const styles = StyleSheet.create({
    button:{
        height : 30,
        backgroundColor : "blue" ,
        width:120 ,
        padding : 5 ,
        borderRadius:10 ,
        position : "absolute" ,
        right : 0 ,
        bottom:150 ,
    }
})
