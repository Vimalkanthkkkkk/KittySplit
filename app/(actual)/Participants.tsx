import { BackHandler, Button, Pressable, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { AntDesign } from '@expo/vector-icons'
import { Dynamic } from '@/components/ui/Dynamic'
import { useDispatch, useSelector } from 'react-redux'
import { RootState , deleteKitty , addparticipants} from '@/components/ui/CombinedStore'

const Participants = () => {
  const {you , id} = useLocalSearchParams();
  const kittie = useSelector((state: RootState) => state?.kitty?.kittiesObjects)
  const currentId = useSelector((state: RootState) => state.selectedId.currentId);
  const kitty = kittie.find(k => k.id === Number(currentId));
  const user = String(kitty?.Name)
  const [arr, setarr] = React.useState<string[]>([user]);
  const [no, setno] = React.useState<number>(1);
  const num = Number(id);
  const dispatch = useDispatch();
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects)?.length > 1;

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if(kitties){
          dispatch(deleteKitty({id:num}))
          router.replace({pathname:"/vacation/[id]" , params:{id:String(0)}});
          return true
        }else{
          dispatch(deleteKitty({id:num}))
          router.replace("/");
        }
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
  }, [])
  );
  return (
    <SafeAreaProvider>
      <View style={[{paddingLeft:28 , paddingTop:6}]}>
        <Stack.Screen options={{
          headerShown:true,
          title:"Participants",
          headerLeft : () => {
            return (
              <Pressable onPress={()=>{router.replace("/create");dispatch(deleteKitty({id:num}))}}>
                <AntDesign name="arrowleft" size={24} color="black" />
              </Pressable>
            )
          },
          headerRight: () => {
            return (
              <Button 
                title={'Create'} 
                onPress={()=>{
                  if(arr?.length >= 1){
                    dispatch(addparticipants({id: id , participants : arr}))
                    router.replace({pathname:"/vacation/[id]" , params:{id: String(0)}});
                  }
                }}
              />)}}}/>
        <View style={[styles.flex]}>
          <Text style={styles.input2}>
            1. {you}(you)
          </Text>
          <Dynamic no={no} func={setno} participants={setarr} currentParticipants={arr}/>
        </View>
      </View>
    </SafeAreaProvider>
  )    
}


export default Participants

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
    padding: 8,
  },  
  input3: {
    height: 40,
    width:250,
    margin: 4,
    marginTop:17,
    padding: 8,
    borderRadius: 1 ,
    borderWidth:1 ,
    borderTopWidth:0 , 
    borderLeftWidth:0 ,
    borderRightWidth:0 ,
    marginLeft:24
  },

})