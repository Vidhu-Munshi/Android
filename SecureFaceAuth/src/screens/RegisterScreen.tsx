import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { PrimaryButton } from '@components/PrimaryButton';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import uuid from 'react-native-uuid';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [empId, setEmpId] = useState('');
  const [email, setEmail] = useState('');

  const onNext = () => {
    if (!fullName || !empId) {
      Alert.alert('Missing fields', 'Full name and employee ID are required.');
      return;
    }
    navigation.navigate('Enrollment', { userId: String(uuid.v4()) });
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Register</Text>
      <Text style={styles.subtitle}>Step 1 of 2 — basic information</Text>

      <TextInput
        placeholder="Full name"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        value={fullName}
        onChangeText={setFullName}
      />
      <TextInput
        placeholder="Employee ID"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        value={empId}
        onChangeText={setEmpId}
      />
      <TextInput
        placeholder="Email (optional)"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        value={email}
        keyboardType="email-address"
        autoCapitalize="none"
        onChangeText={setEmail}
      />

      <PrimaryButton title="Continue to face enrollment" onPress={onNext} />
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
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
});

export default RegisterScreen;
