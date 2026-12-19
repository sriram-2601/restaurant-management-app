import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import MenuScreen from './src/screens/MenuScreen';
import OrderScreen from './src/screens/OrderScreen';
import LoginScreen from './src/screens/LoginScreen';
import StaffScreen from './src/screens/StaffScreen';
import AdminScreen from './src/screens/AdminScreen';

const Tab = createBottomTabNavigator();

function RootTabs() {
  const { user } = useAuth();
  const role = user?.role;

  return (
    <Tab.Navigator>
      <Tab.Screen name="Menu" component={MenuScreen} />
      <Tab.Screen name="Order" component={OrderScreen} />
      {(role === 'staff' || role === 'admin') && (
        <Tab.Screen name="Staff" component={StaffScreen} />
      )}
      {role === 'admin' && <Tab.Screen name="Admin" component={AdminScreen} />}
      <Tab.Screen
        name="Account"
        component={LoginScreen}
        options={{ title: user ? 'Profile' : 'Login' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <RootTabs />
        </NavigationContainer>
      </CartProvider>
    </AuthProvider>
  );
}
