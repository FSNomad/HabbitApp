import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <ScrollView style={styles.root} contentContainerStyle={styles.content}>
          <Text style={styles.title}>App Error</Text>
          <Text style={styles.message}>{this.state.error.message}</Text>
          <Text style={styles.stack}>{this.state.error.stack}</Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F0A1E' },
  content: { padding: 20, paddingTop: 60 },
  title: { color: '#EF4444', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  message: { color: '#fff', fontSize: 14, marginBottom: 16, fontFamily: 'monospace' },
  stack: { color: '#888', fontSize: 11, fontFamily: 'monospace', lineHeight: 16 },
});
