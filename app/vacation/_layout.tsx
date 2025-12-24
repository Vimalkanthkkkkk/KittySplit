import React, { useState } from 'react';
import { Tabs } from 'expo-router';

export default function Layout() {
  return <Tabs >
            <Tabs.Screen name='[id]'  options={{
                tabBarLabel:"Home",
                headerShown:false,
                }}/>
            <Tabs.Screen name='expenses' options={{
              tabBarLabel:"Expenses",
              headerShown:false ,
              
            }} 
            />
            <Tabs.Screen name='kitty' options={{
              tabBarLabel:"Kitty",
              headerShown:false
            }}/>
            <Tabs.Screen name='index' options={{
              tabBarLabel:"Home",
              headerShown:false,
              href:null
            }}/>

         </Tabs>
}
