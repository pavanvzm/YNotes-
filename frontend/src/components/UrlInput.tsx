/**
 * URL Input Component
 * Clean input field for pasting YouTube URLs with validation feedback
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { validateYouTubeUrl } from '../utils/urlValidation';

interface UrlInputProps {
  onSubmit: (url: string) => void;
  loading?: boolean;
  placeholder?: string;
}

export const UrlInput: React.FC<UrlInputProps> = ({
  onSubmit,
  loading = false,
  placeholder = 'Paste YouTube URL here...',
}) => {
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleValidate = useCallback((text: string) => {
    setUrl(text);
    
    if (!text.trim()) {
      setValidationError(null);
      return;
    }

    const result = validateYouTubeUrl(text);
    setValidationError(result.isValid ? null : result.error || null);
  }, []);

  const handleSubmit = () => {
    if (!url.trim() || validationError || loading) return;
    
    const result = validateYouTubeUrl(url);
    if (result.isValid) {
      onSubmit(url);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[
        styles.inputContainer,
        isFocused && styles.inputFocused,
        validationError && styles.inputError,
      ]}>
        <TextInput
          style={styles.input}
          value={url}
          onChangeText={handleValidate}
          onSubmitEditing={handleSubmit}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          editable={!loading}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="go"
        />
        
        {loading && (
          <ActivityIndicator size="small" color="#3B82F6" style={styles.loader} />
        )}
        
        {!loading && url.trim() && !validationError && (
          <TouchableOpacity
            onPress={handleSubmit}
            style={styles.submitButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.submitButtonText}>→</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {validationError && (
        <Text style={styles.errorText}>{validationError}</Text>
      )}
      
      {!validationError && url.trim() && validateYouTubeUrl(url).isValid && (
        <Text style={styles.validText}>✓ Valid YouTube URL</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  inputFocused: {
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    paddingVertical: 12,
    paddingRight: 8,
  },
  loader: {
    padding: 8,
  },
  submitButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 8,
    marginLeft: 4,
  },
  validText: {
    color: '#10B981',
    fontSize: 14,
    marginTop: 8,
    marginLeft: 4,
  },
});

export default UrlInput;
