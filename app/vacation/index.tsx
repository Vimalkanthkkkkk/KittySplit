import { router } from 'expo-router';
import { StyleSheet, View , Text, Pressable} from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function index(){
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