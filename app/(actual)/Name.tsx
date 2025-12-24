import { BackHandler, Button, StyleSheet, Text, TextInput, View } from 'react-native'
import React, { useCallback } from 'react'
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { AntDesign } from '@expo/vector-icons'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import { RootState , deleteKitty , addName } from '@/components/ui/CombinedStore'

const Name = () => {
  const [person, setperson] = React.useState('');
  const [email, setemail] = React.useState('');
  const {id} = useLocalSearchParams();
  const num = Number(id);
  const dispatch = useDispatch();
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const firstkitty = kitties?.[0]?.id ?? 0;
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        dispatch(deleteKitty({id:num}))
        router.replace({pathname:"/vacation/[id]" , params:{id:String(firstkitty)}});
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
  }, [])
  );
  return (
    <SafeAreaProvider>
    <View style={[{paddingLeft:28 , paddingTop:6}]}>
      <Stack.Screen options={{headerShown:true,title:"Your Details",
        headerLeft : () =>{
        return <Text onPress={()=>{dispatch(deleteKitty({id:num}));router.replace("/create");}}><AntDesign name="arrowleft" size={24} color="black" /></Text>},
        headerRight: () => {
          return <Button title={'Next'} 
          onPress={()=>{
            if(person.trim() != ''){
              router.replace({pathname :"/(actual)/Participants" , params:{you : person , id : id}}); 
              dispatch(addName({id:id , person : person , email : email})) }}
            }
            ></Button>
          }}}/>
    <View style={[styles.flex]}>
      <TextInput
      inputMode='text'
      placeholder='Your name?'
      value={person}
      onChangeText={setperson}
      style={styles.input2}
      />
      <TextInput
      inputMode='text'
      placeholder='Your email?'
      value={email}
      onChangeText={setemail}
      style={styles.input2}
      />
      </View>
    </View>
    </SafeAreaProvider>
  )
}

export default Name

const styles = StyleSheet.create({
    flex:{
    display:"flex",
    flexDirection:"column",
  },
  input2: {
    height: 40,
    width:360,
    margin: 4,
    marginTop:17,
    borderWidth: 1,
    borderRadius:4,
    padding: 8,
  },

})