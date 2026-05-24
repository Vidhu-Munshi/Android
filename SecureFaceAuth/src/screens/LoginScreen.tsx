import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { PrimaryButton } from '@components/PrimaryButton';
import RealmService from '@database/RealmService';
import { Colors, Spacing, Typography, Radius } from '@theme/index';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [empId, setEmpId] = useState('');

  const onAuthenticate = () => {
    const users = RealmService.getAllUsers();
    if (users.length === 0) {
      Alert.alert('No users enrolled', 'Please register first.');
      return;
    }
    navigation.navigate('Authenticate');
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Authenticate with your face — no password needed.</Text>

      <TextInput
        placeholder="Employee ID (optional)"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        value={empId}
        onChangeText={setEmpId}
      />

      <PrimaryButton title="Authenticate with Face" onPress={onAuthenticate} />
      <PrimaryButton title="Register new user" variant="ghost" onPress={() => navigation.navigate('Register')} style={{ marginTop: Spacing.md }} />
      <PrimaryButton title="Settings" variant="ghost" onPress={() => navigation.navigate('Settings')} style={{ marginTop: Spacing.sm }} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: Spacing.lg, backgroundColor: Colors.background },
  title: { ...Typography.h1, marginTop: Spacing.lg },
  subtitle: { ...Typography.caption, marginBottom: Spacing.xl },
  input: {
    backgroundColor: Colors.surface, color: Colors.textPrimary,
    padding: Spacing.md, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.lg,
  },
});

export default LoginScreen;
