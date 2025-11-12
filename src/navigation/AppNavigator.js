import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import FeedScreen from '../screens/FeedScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import { colors } from '../constants/theme';

// TODO: Create these screens later
// import ExploreScreen from '../screens/ExploreScreen';
// import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Tab Navigator Component
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Explore') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.secondary,
          borderTopColor: colors.border,
        },
        headerShown: false, // We'll handle headers in individual screens
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={FeedScreen}
        options={{ title: 'Readify Feed' }}
      />
      
      {/* TODO: Uncomment these when screens are created
      <Tab.Screen 
        name="Explore" 
        component={ExploreScreen}
        options={{ title: 'Explore Books' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'My Profile' }}
      />
      */}
    </Tab.Navigator>
  );
}

// Main App Navigator with Stack + Tabs
export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main app with tabs */}
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      
      {/* Standalone screens (no tabs visible) */}
      <Stack.Screen 
        name="CreatePost" 
        component={CreatePostScreen}
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: colors.secondary },
          headerTintColor: colors.textPrimary,
          title: 'Create Post',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          }
        }}
      />
      
      {/* TODO: Uncomment when screens are created
      <Stack.Screen 
        name="PostDetails" 
        component={PostDetailsScreen}
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: colors.secondary },
          headerTintColor: colors.textPrimary,
          title: 'Post Details' 
        }}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: colors.secondary },
          headerTintColor: colors.textPrimary,
          title: 'Edit Profile' 
        }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: colors.secondary },
          headerTintColor: colors.textPrimary,
          title: 'Settings' 
        }}
      />
      */}
    </Stack.Navigator>
  );
}