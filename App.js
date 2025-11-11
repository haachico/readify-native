import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#3498db',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
          options={{ 
            title: 'Welcome to Readify',
            headerShown: false // Hide header for cleaner login
          }}
        />
        <Stack.Screen 
          name="Signup" 
          component={SignupScreen}
          options={{ 
            title: 'Create Account',
            headerShown: false // Hide header for cleaner signup
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}