import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import RecognitionModeScreen from './src/screens/RecognitionModeScreen';
import ReverseModeScreen from './src/screens/ReverseModeScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'SignBridge' }}
        />
        <Stack.Screen 
          name="RecognitionMode" 
          component={RecognitionModeScreen}
          options={{ title: 'Recognition Mode' }}
        />
        <Stack.Screen 
          name="ReverseMode" 
          component={ReverseModeScreen}
          options={{ title: 'Reverse Mode' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
