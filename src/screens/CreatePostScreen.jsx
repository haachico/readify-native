import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert, 
  TextInput, 
  ScrollView,
  Image 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { colors, spacing, borderRadius, fontSize, fontWeight, globalStyles } from '../constants/theme';

export default function CreatePostScreen({ navigation }) {
  const { user } = useAuth();
  const [postContent, setPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  const uploadImage = async (uri) => {
    try {
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      
      const fileName = `${Date.now()}_${user.id}.jpg`;
      
      const { error } = await supabase.storage
        .from('post-images')
        .upload(fileName, arrayBuffer, {
          contentType: 'image/jpeg'
        });

      if (error) throw error;
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('post-images')
        .getPublicUrl(fileName);
        
      return publicUrl;
    } catch (error) {
      console.error('Image upload error:', error);
      throw error;
    }
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() && !selectedImage) {
      Alert.alert('Error', 'Please write something or add an image to share!');
      return;
    }
    
    setIsPosting(true);
    
    try {
      let imageUrl = null;
      
      // Upload image if selected
      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage);
      }
      
      // Save post to database
      const { data, error } = await supabase
        .from('posts')
        .insert([
          {
            user_id: user.id,
            content: postContent.trim() || null,
            image_url: imageUrl
          }
        ])
        .select();

      if (error) throw error;
      
      Alert.alert(
        'Post Created!', 
        'Your post has been shared with the Readify community!',
        [
          { 
            text: 'Great!', 
            onPress: () => {
              // Reset form
              setPostContent('');
              setSelectedImage(null);
              // Navigate back to feed
              navigation.goBack();
            }
          }
        ]
      );
      
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Share with Readify</Text>
        <Text style={styles.subtitle}>What are you reading today?</Text>
      </View>

      {/* Post Creation Section */}
      <View style={styles.postSection}>
        <Text style={styles.sectionTitle}>Create Post</Text>
        
        <TextInput
          style={styles.postInput}
          placeholder="Share your thoughts about a book, quote, or reading experience..."
          placeholderTextColor={colors.textSecondary}
          multiline
          value={postContent}
          onChangeText={setPostContent}
          maxLength={500}
        />
        
        {selectedImage ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
            <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
              <Ionicons name="close-circle" size={24} color="#e74c3c" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.addImageButton} onPress={pickImage}>
            <Ionicons name="camera" size={20} color="#3498db" />
            <Text style={styles.addImageText}>Add Book Cover or Photo</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[
            styles.postButton, 
            ((!postContent.trim() && !selectedImage) || isPosting) && styles.postButtonDisabled
          ]}
          onPress={handleCreatePost}
          disabled={(!postContent.trim() && !selectedImage) || isPosting}
        >
          <Text style={styles.postButtonText}>
            {isPosting ? 'Sharing...' : 'Share Post'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: globalStyles.container,
  
  header: {
    backgroundColor: colors.secondary,
    padding: spacing.lg,
    paddingTop: spacing.xxl + 20, // Extra space for status bar
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  
  title: {
    ...globalStyles.headerTitle,
    fontSize: fontSize.xxxl,
  },
  
  subtitle: {
    ...globalStyles.subtitle,
    marginTop: spacing.xs,
  },
  
  postSection: {
    ...globalStyles.card,
  },
  
  sectionTitle: globalStyles.sectionTitle,
  
  postInput: {
    ...globalStyles.input,
    minHeight: 120,
    marginBottom: spacing.md,
    textAlignVertical: 'top',
  },
  
  postButton: globalStyles.button,
  
  postButtonDisabled: globalStyles.buttonDisabled,
  
  postButtonText: globalStyles.buttonText,
  
  // Image Styles
  imageContainer: {
    position: 'relative',
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.md,
  },
  
  removeImageButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.textPrimary,
    borderRadius: borderRadius.lg,
  },
  
  addImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
    borderStyle: 'dashed',
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.tertiary,
  },
  
  addImageText: {
    marginLeft: spacing.sm,
    color: colors.accent,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
});