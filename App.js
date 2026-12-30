
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, Button,
  StyleSheet, ScrollView, ActivityIndicator
} from 'react-native';
import * as Network from 'expo-network';

export default function App() {
  const [myIP, setMyIP] = useState('Loading...');
  const [mac, setMac] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMyIP();
  }, []);

  async function getMyIP() {
    try {
      const ip = await Network.getIpAddressAsync();
      setMyIP(ip);
    } catch {
      setMyIP('Could not detect IP');
    }
  }

  async function lookupMAC() {
    if (!mac.trim()) {
      setManufacturer('Enter a MAC address first');
      return;
    }

    setLoading(true);
    setManufacturer('');

    try {
      const cleanMAC = mac.replace(/[^a-fA-F0-9]/g, '');
      if (cleanMAC.length !== 12) {
        throw new Error('Invalid MAC address');
      }

      const formatted = cleanMAC.match(/.{2}/g).join(':');

      const response = await fetch(
        'https://api.macvendors.com/' + formatted
      );

      if (!response.ok) {
        throw new Error('Manufacturer not found');
      }

      const result = await response.text();
      setManufacturer(result);
    } catch (error) {
      setManufacturer(error.message);
    }

    setLoading(false);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>WiFi Network Scanner</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>My Device</Text>
        <Text style={styles.label}>My IP Address:</Text>
        <Text style={styles.ip}>{myIP}</Text>
        <Button title="Refresh IP" onPress={getMyIP} />
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>MAC Manufacturer Lookup</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter MAC address"
          placeholderTextColor="#888"
          value={mac}
          onChangeText={setMac}
          autoCapitalize="characters"
        />

        <Button
          title="Find Manufacturer"
          onPress={lookupMAC}
        />

        {loading && <ActivityIndicator style={{margin: 15}} />}

        {manufacturer !== '' && (
          <View style={styles.result}>
            <Text style={styles.label}>Manufacturer:</Text>
            <Text style={styles.ip}>{manufacturer}</Text>
          </View>
        )}
      </View>

      <Text style={styles.footer}>
        WiFi Scanner - Version 1.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
    padding: 18
  },
  title: {
    color: '#00D9FF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 45,
    marginBottom: 25,
    textAlign: 'center'
  },
  card: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20
  },
  heading: {
    color: '#00D9FF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15
  },
  label: {
    color: '#FFFFFF',
    marginBottom: 8
  },
  ip: {
    color: '#00FF9D',
    fontSize: 17,
    marginBottom: 15
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 8,
    marginBottom: 15,
    color: '#000000'
  },
  result: {
    marginTop: 20
  },
  footer: {
    color: '#888',
    textAlign: 'center',
    margin: 20
  }
});
