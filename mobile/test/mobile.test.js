const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const mobileRoot = path.resolve(__dirname, '..');

test('Expo mobile app contains required entrypoints and screens', () => {
  const requiredFiles = [
    'package.json',
    'app.json',
    'babel.config.js',
    'index.js',
    'App.js',
    'src/config/api.js',
    'src/context/AuthContext.js',
    'src/context/CartContext.js',
    'src/screens/MenuScreen.js',
    'src/screens/OrderScreen.js',
    'src/screens/LoginScreen.js',
    'src/screens/StaffScreen.js',
    'src/screens/AdminScreen.js',
  ];

  for (const file of requiredFiles) {
    assert.ok(fs.existsSync(path.join(mobileRoot, file)), `Missing ${file}`);
  }
});

test('mobile package.json includes navigation, axios, and expo dependencies', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(mobileRoot, 'package.json'), 'utf8'));
  assert.ok(pkg.dependencies['@react-navigation/native']);
  assert.ok(pkg.dependencies['@react-navigation/bottom-tabs']);
  assert.ok(pkg.dependencies['axios']);
  assert.ok(pkg.dependencies['expo']);
  assert.ok(pkg.dependencies['expo-web-browser']);
});
