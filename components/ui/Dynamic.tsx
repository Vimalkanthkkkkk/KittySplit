import { StyleSheet, View } from 'react-native'
import React from 'react'
import { Dy } from './Other';

export const Dynamic = ({no, func, participants, currentParticipants}: {
  no: number, 
  func: React.Dispatch<React.SetStateAction<number>>, 
  participants: React.Dispatch<React.SetStateAction<string[]>>,
  currentParticipants: string[]
}) => {
  const arr = new Array(no).fill(0); 
  return (
    <>
      {arr.map((item, index) => {
        return (
          <View key={index}>
            <Dy 
              setnum={func} 
              setpart={participants} 
              currentParticipants={currentParticipants}
              participantIndex={index}
            />
          </View>
        )
      })}
    </>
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