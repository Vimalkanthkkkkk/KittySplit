import { StyleSheet, View , Animated, Dimensions} from 'react-native'
import React, { useRef } from 'react'

const Provider = () => { 
    const  state = {
    items: [
      { item :"Item 1", price: "blue", id: 1 },
      { item: "Item 2", price: "red", id: 2 },
      { item: "Item 3", price: "green", id: 3 },
      { item: "Item 4", price: "yellow", id: 4 },
      { item: "Item 5", price: "black", id: 5 },
      { item: "Item 6", price: "blue", id: 6 },
      { item: "Item 7", price: "red", id: 7 },
      { item: "Item 8", price: "green", id: 8 },
      { item: "Item 9", price: "yellow", id: 9 },
      { item: "Item 10", price: "pink", id: 10 },
    ],
  };
  const max_height = 400;
  const pan2 = useRef(new Animated.Value(0)).current;
  return (
        <Animated.ScrollView
            contentContainerStyle={[styles.contentContainer, {height:400}]}
            snapToInterval={400}
            decelerationRate={"fast"}
            scrollEventThrottle={16}
            onScroll={Animated.event([{nativeEvent :{
                contentOffset :{
                    y : pan2
                }
            }}])
            }>
            {state.items.map((item,index) => (
            <Animated.View
            style={{
            height : pan2.interpolate({pan2 ,
                inputRange: [(index-1)* max_height,index*max_height], 
                outputRange: [max_height/4, max_height],
                extrapolate:"clamp" }),
            }}>
                <View key={item.id}  style={
                    [styles.box , 
                    {backgroundColor:item.price ,
                     zIndex:-index , 
                     transform : [{
                        translateY : -index*20
                     }]
                    } 
                ]}>
                </View>
            </Animated.View>
            ))}
        </Animated.ScrollView>
  );
};

export default Provider;


const styles = StyleSheet.create({
    box:{
        height : 400,
        width:"100%",
        alignSelf:"center",
        justifyContent:"center",
        alignItems:"center",
        position:"absolute",
    } ,
    contentContainer: {
        paddingVertical: 20
  }
})