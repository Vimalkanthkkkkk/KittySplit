import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import {  Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import {   useRouter } from 'expo-router';
import AntDesign from '@expo/vector-icons/AntDesign';
import {useSelector , Provider, useDispatch} from "react-redux";
import {  RootState , setuserId , store} from '@/components/ui/CombinedStore';

function DrawerLayout() {
  const router  = useRouter();
  const [selectedId, setSelectedId] = useState<number | null>(0);
  const dispatch = useDispatch();
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  return (
  <Provider store={store}>
    <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Drawer
            drawerContent={(props) => (
                <SafeAreaView style={{ flex: 1 }}>
                <Text>Kitty Split</Text>
                <DrawerContentScrollView {...props}>
                    <DrawerItem
                    label="+ Start new Kitty"
                    onPress={() => {props.navigation.navigate('create'); }}
                    focused={props.state.index === 3}
                    labelStyle={{ color: props.state.index === 3 ? 'gray' : 'blue' }}
                    />
                    <DrawerItem
                      label="my kitties"
                      onPress={() => {props.navigation.navigate('mykitties');}}
                      focused={props.state.index === 5}
                      labelStyle={{ color: props.state.index === 5 ? 'gray' : 'blue' }}
                    />
                    <Text>-----------------------------------------</Text>
                    {kitties?.length !== 0 ? <Text>Recent Kitties</Text> : ''}
                    {kitties?.map((arr , index)=> {
                    return  <DrawerItem
                      key={arr?.id+1}
                      label={`${arr?.initial?.EventName}`}
                      onPress={() => {
                        setSelectedId(arr?.id);
                        dispatch(setuserId(String(arr?.id)))
                        router.push({pathname: "/vacation/[id]",params: { id: String(arr?.id) }});
                      }}
                      focused={selectedId === arr?.id}
                      labelStyle={{ color: selectedId === arr?.id ? "blue" : "gray" }}
                      />
                    })}
                </DrawerContentScrollView>
                </SafeAreaView>)
            }>
            <Drawer.Screen 
            name="index" 
            options={{
              title: "Hi",
              headerShown: true ,
            }}/>          

            <Drawer.Screen 
            name="vacation" 
            options={{
              title: "KittySplit",
              headerShown: true ,
            }}/>          
            <Drawer.Screen 
            name="(actual)" 
            options={{ 
              title: "Your details",
              headerShown: false ,
              headerLeft : () =>{
                return <Text onPress={()=>{router.replace("/(actual)")}}><AntDesign name="arrowleft" size={24} color="black" /></Text>},
            }} 
          />
          </Drawer>
        </GestureHandlerRootView>
    </SafeAreaProvider>
  </Provider>
);
}


export default function Layout() {
  return (
    <Provider store={store}>
      <DrawerLayout />
    </Provider>
  );
}
