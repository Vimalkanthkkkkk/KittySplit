import { RootState } from '@/components/ui/CombinedStore';
import { Redirect, router } from 'expo-router';
import { StyleSheet, View , Text, Pressable} from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {  useSelector } from 'react-redux';

export default function index(){
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);

  if (kitties?.length > 0) {
    const firstkitty = kitties?.[0]?.id ?? 0;
    return <Redirect href={{pathname:"/vacation/[id]" , params:{id :firstkitty}}}/>;
  }
  return (
    <SafeAreaProvider>
    <View style={styles.containerz}> 
        <View style={[styles.containerz]}>
        <Pressable style={{display:"flex" , justifyContent:"center" ,alignItems:"center" , width:"100%"}}
        onPressIn={()=>{router.replace("/create")}}>
        <Text style={{width:150 , position:"absolute" , top:350 , fontSize:20 , backgroundColor:"lightblue" , borderRadius:12 , padding:8}}>
        Create a kitty
        </Text>
        </Pressable>      
        </View>
   </View>
   </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
    containerz:{
        height:"100%",
        width:"100%",
    }
    ,
    view : {
      height : "100%" ,
      width : "100%"
    }
})