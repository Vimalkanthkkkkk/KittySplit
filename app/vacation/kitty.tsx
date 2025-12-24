import { View, Text , StyleSheet, Button} from 'react-native'
import React from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/components/ui/CombinedStore';

const mykitties = () => {
  const convert = (date : string) : string=> {
      const timestampNumber = Number(date);
      const dateObject = new Date(timestampNumber); 
      return `${dateObject.toDateString()}`
  }
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);

  return (
    <View style={styles.view}> 
          {kitties?.map((arr , index) => (
            <View key={index}>
              <Text>{arr?.initial?.EventName ?? "no kitties created"}</Text>
              <Text>{arr?.initial?.id ?? "no kitties created"}</Text>
              <Text>{arr?.initial?.Currency ?? "no kitties created"}</Text>
              <Text>{convert(arr?.initial.CreatedAt)}</Text>   
              <Text>{arr?.Name ?? "no kitties created"}</Text>
              <Text>{arr?.Email ?? "no kitties created"}</Text>
              {arr?.Participants.map((name , i) => {
                return <Text key={i}>{name ?? ''}</Text>
              })}                             
            </View>
            
          ))}
    </View>
  )
}

export default mykitties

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


