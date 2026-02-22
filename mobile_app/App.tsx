import React from 'react';
import { StatusBar, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import RecognitionModeScreen from './src/screens/RecognitionModeScreen';
import ReverseModeScreen from './src/screens/ReverseModeScreen';
import { colors } from './src/theme';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: {
    backgroundColor: colors.background,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTintColor: colors.text,
  headerTitleStyle: {
    fontWeight: '600',
    fontSize: 18,
  },
  headerBackTitleVisible: false,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
  cardStyle: { backgroundColor: colors.background },
};

export default function App() {
  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.background}
      />
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: colors.primary,
            background: colors.background,
            card: colors.background,
            text: colors.text,
            border: colors.surfaceElevated,
            notification: colors.primary,
          },
        }}
      >
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={screenOptions}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="RecognitionMode"
            component={RecognitionModeScreen}
            options={{
              title: 'Recognition Mode',
              headerLargeTitle: false,
            }}
          />
          <Stack.Screen
            name="ReverseMode"
            component={ReverseModeScreen}
            options={{
              title: 'Reverse Mode',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
