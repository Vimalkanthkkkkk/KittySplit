import React from 'react'
import { Stack } from 'expo-router'
import {Provider} from 'react-redux';
import { store } from '@/components/ui/CombinedStore';


export default function _layout() {
  return <Provider store={store}>
          <Stack screenOptions={{headerShown:false}}></Stack>
        </Provider>
}

