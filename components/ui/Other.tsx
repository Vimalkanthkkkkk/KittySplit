import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import React from 'react'


export const Dy = ({setnum, setpart, currentParticipants, participantIndex}: {
  setnum: React.Dispatch<React.SetStateAction<number>>, 
  setpart: React.Dispatch<React.SetStateAction<string[]>>,
  currentParticipants: string[],
  participantIndex: number
}) => {
  const [other, setother] = React.useState<string>('');
  const [show, setshow] = React.useState<boolean>(true);
  const [isAdded, setIsAdded] = React.useState<boolean>(false);

  const handleAdd = () => {
    if(other.trim() !== '' && !currentParticipants.includes(other.trim())){
      setnum(prev => prev + 1);
      setshow(false);
      setIsAdded(true);
      setpart(prev => [...prev, other.trim()]);
    }
  };

  const handleDelete = () => {
    if(other.trim() !== ''){
      setpart(previous => previous.filter(name => name !== other.trim()));
      setother("");
      setshow(true);
      setIsAdded(false);
      setnum(prev => prev - 1);
    }
  };

  return (
    <View style={{display:"flex", flexDirection:"row", marginVertical: 5}}>
      <TextInput 
        inputMode='text' 
        value={other} 
        onChangeText={setother} 
        style={styles.input3}
        placeholder={`Participant ${participantIndex + 2}`}
        editable={show}
      />
      {show ? (
        <Pressable onPress={handleAdd}>
          <Text style={{width:60, paddingTop:39, paddingLeft:25}}>Add</Text>
        </Pressable>
      ) : (
        <Pressable onPress={handleDelete}>
          <Text style={{width:90, paddingTop:39, paddingLeft:25}}>Delete</Text>
        </Pressable>
      )}
    </View>
  )
}


const styles = StyleSheet.create({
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