// import React, { useEffect, useState } from 'react';
// import { 
//   View, 
//   Text, 
//   StyleSheet, 
//   TouchableOpacity, 
//   Alert, 
//   TextInput, 
//   ScrollView,
//   Image 
// } from 'react-native';
// import * as ImagePicker from 'expo-image-picker';
// import { Ionicons } from '@expo/vector-icons';
// import { useAuth } from '../context/AuthContext';
// import { supabase } from '../../lib/supabase';
// import { colors, spacing, borderRadius, fontSize, fontWeight, globalStyles } from '../constants/theme';

// export default function HomeScreen() {
//   const { user, signOut } = useAuth();
//   const [postContent, setPostContent] = useState('');
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [isPosting, setIsPosting] = useState(false);
//   const [posts, setPosts] = useState([]);

//   const fetchUserPosts = async () => {
//   try {
//     const { data, error } = await supabase
//       .from('posts')
//       .select('*')
//     //   .eq('user_id', user.id)  // Filter by current user
//       .order('created_at', { ascending: false });

//     if (error) throw error;
//     setPosts(data || []);
//   } catch (error) {
//     console.error('Error fetching user posts:', error);
//   }
// };

// useEffect(() => {
//     fetchUserPosts();
// }, [])

//   const handleSignOut = () => {
//     Alert.alert(
//       'Sign Out',
//       'Are you sure you want to sign out?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { text: 'Sign Out', onPress: signOut, style: 'destructive' }
//       ]
//     );
//   };

//   const pickImage = async () => {
//     // Request permission
//     const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
//     if (status !== 'granted') {
//       Alert.alert('Permission Needed', 'Sorry, we need camera roll permissions to upload images!');
//       return;
//     }

//     // Launch image picker
//     const result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ImagePicker.MediaTypeOptions.Images,
//       allowsEditing: true,
//       aspect: [1, 1], // Square aspect ratio for book covers
//       quality: 0.8,
//     });

//     if (!result.canceled && result.assets[0]) {
//       setSelectedImage(result.assets[0].uri);
//     }
//   };

//   const removeImage = () => {
//     setSelectedImage(null);
//   };

//   const uploadImage = async (imageUri) => {
//     try {
//       // Create a unique file name
//       const fileExt = imageUri.split('.').pop();
//       const fileName = `${user.id}_${Date.now()}.${fileExt}`;
      
//       // Read the image as array buffer (React Native compatible)
//       const response = await fetch(imageUri);
//       const arrayBuffer = await response.arrayBuffer();
      
//       // Upload to Supabase storage
//       const { data, error } = await supabase.storage
//         .from('post-images')
//         .upload(fileName, arrayBuffer, {
//           contentType: `image/${fileExt}`,
//           upsert: false
//         });

//       if (error) throw error;
      
//       // Get public URL
//       const { data: { publicUrl } } = supabase.storage
//         .from('post-images')
//         .getPublicUrl(fileName);
        
//       return publicUrl;
//     } catch (error) {
//       console.error('Image upload error:', error);
//       throw error;
//     }
//   };

//   const handleCreatePost = async () => {



//     if (!postContent.trim() && !selectedImage) {
//       Alert.alert('Error', 'Please write something or add an image to share!');
//       return;
//     }
    
//     setIsPosting(true);
    
//     try {
//       let imageUrl = null;
      
//       // Upload image if selected
//       if (selectedImage) {
//         imageUrl = await uploadImage(selectedImage);
//       }
      
//       // Save post to database
//       const { data, error } = await supabase
//         .from('posts')
//         .insert([
//           {
//             user_id: user.id,
//             content: postContent.trim() || null,
//             image_url: imageUrl
//           }
//         ])
//         .select();

//       if (error) throw error;
      
//       // Refresh posts to show the new one
//       await fetchUserPosts();
      
//       Alert.alert(
//         'Post Created!', 
//         selectedImage 
//           ? 'Your reading post with image has been shared!' 
//           : 'Your reading thoughts have been shared!',
//         [{ 
//           text: 'OK', 
//           onPress: () => {
//             setPostContent('');
//             setSelectedImage(null);
//           }
//         }]
//       );
      
//     } catch (error) {
//       console.error('Post creation error:', error);
//       Alert.alert(
//         'Error', 
//         'Failed to create post. Please try again.',
//         [{ text: 'OK' }]
//       );
//     } finally {
//       setIsPosting(false);
//     }
//   };

//   return (
//     <ScrollView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <Text style={styles.title}>Welcome to Readify!</Text>
//         <Text style={styles.subtitle}>
//           Hello, {user?.user_metadata?.full_name || user?.email}
//         </Text>
//       </View>

//       {/* Create Post Section */}
//       <View style={styles.postSection}>
//         <Text style={styles.sectionTitle}>📚 Share Your Reading Thoughts</Text>
        
//         <TextInput
//           style={styles.postInput}
//         //   placeholder="What book are you reading? Share your thoughts, quotes, or recommendations..."
//           value={postContent}
//           onChangeText={setPostContent}
//           multiline
//           numberOfLines={4}
//           textAlignVertical="top"
//         />

//         {/* Image Section */}
//         {selectedImage ? (
//           <View style={styles.imageContainer}>
//             <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
//             <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
//               <Ionicons name="close-circle" size={24} color="#e74c3c" />
//             </TouchableOpacity>
//           </View>
//         ) : (
//           <TouchableOpacity style={styles.addImageButton} onPress={pickImage}>
//             <Ionicons name="camera" size={20} color="#3498db" />
//             <Text style={styles.addImageText}>Add Book Cover or Photo</Text>
//           </TouchableOpacity>
//         )}
        
//         <TouchableOpacity 
//           style={[
//             styles.postButton, 
//             ((!postContent.trim() && !selectedImage) || isPosting) && styles.postButtonDisabled
//           ]}
//           onPress={handleCreatePost}
//           disabled={(!postContent.trim() && !selectedImage) || isPosting}
//         >
//           <Text style={styles.postButtonText}>
//             {isPosting ? 'Sharing...' : 'Share Post'}
//           </Text>
//         </TouchableOpacity>
//       </View>

//       {/* Feed Preview */}
//       <View style={styles.feedSection}>
//         <Text style={styles.sectionTitle}>Recent Posts</Text>
//       {
//         posts.length === 0 ? (
//           <View style={styles.emptyFeed}>
//             <Text style={styles.emptyText}>📖 No posts yet!</Text>
//           </View>
//         ) : (
//             posts.map((post) => (
//                 <View key={post.id} style={styles.postContainer}>
//                     <Text style={{ fontSize: fontSize.md, color: colors.textPrimary, marginBottom: spacing.xs }}>
//                         {post.content}
//                     </Text>
//                     {post.image_url && (
//                         <Image 
//                             source={{ uri: post.image_url }} 
//                             style={{ width: '100%', height: 200, borderRadius: borderRadius.md }}
//                         />
//                     )}
//                 </View>
//             ))
//         )
//       }
//       </View>

//       {/* Sign Out Button */}
//       <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
//         <Text style={styles.signOutText}>Sign Out</Text>
//       </TouchableOpacity>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: globalStyles.container,
  
//   header: {
//     backgroundColor: colors.secondary,
//     padding: spacing.lg,
//     paddingTop: spacing.xxl + 20, // Extra space for status bar
//     borderBottomWidth: 1,
//     borderBottomColor: colors.border,
//   },
  
//   title: {
//     ...globalStyles.headerTitle,
//     fontSize: fontSize.xxxl,
//   },
  
//   subtitle: {
//     ...globalStyles.subtitle,
//     marginTop: spacing.xs,
//   },
  
//   postSection: {
//     ...globalStyles.card,
//   },
//   sectionTitle: globalStyles.sectionTitle,
  
//   postInput: {
//     ...globalStyles.input,
//     minHeight: 100,
//     marginBottom: spacing.md,
//     textAlignVertical: 'top',
//   },
  
//   postButton: globalStyles.button,
  
//   postButtonDisabled: globalStyles.buttonDisabled,
  
//   postButtonText: globalStyles.buttonText,
  
//   feedSection: {
//     ...globalStyles.card,
//     marginTop: 0,
//     shadowOpacity: 0.1,
//   },
  
//   emptyFeed: {
//     alignItems: 'center',
//     paddingVertical: spacing.xl,
//   },
  
//   emptyText: {
//     fontSize: fontSize.lg,
//     color: colors.textSecondary,
//     marginBottom: spacing.xs,
//   },
  
//   emptySubtext: {
//     fontSize: fontSize.sm,
//     color: colors.textSecondary,
//   },
  
//   signOutButton: {
//     backgroundColor: colors.danger,
//     margin: spacing.md,
//     padding: spacing.md,
//     borderRadius: borderRadius.md,
//     alignItems: 'center',
//     marginBottom: spacing.xxl,
//   },
  
//   signOutText: {
//     color: colors.textPrimary,
//     fontSize: fontSize.md,
//     fontWeight: fontWeight.semiBold,
//   },
//   // Image Styles
//   imageContainer: {
//     position: 'relative',
//     marginBottom: spacing.md,
//     borderRadius: borderRadius.md,
//     overflow: 'hidden',
//   },
  
//   selectedImage: {
//     width: '100%',
//     height: 200,
//     borderRadius: borderRadius.md,
//   },
  
//   removeImageButton: {
//     position: 'absolute',
//     top: spacing.sm,
//     right: spacing.sm,
//     backgroundColor: colors.textPrimary,
//     borderRadius: borderRadius.lg,
//   },
  
//   addImageButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1,
//     borderColor: colors.accent,
//     borderStyle: 'dashed',
//     borderRadius: borderRadius.md,
//     padding: spacing.lg,
//     marginBottom: spacing.md,
//     backgroundColor: colors.tertiary,
//   },
  
//   postContainer: {
//     marginBottom: spacing.md,
//     borderRadius: borderRadius.md,
//     padding: spacing.md,
//     backgroundColor: colors.tertiary,
//     borderWidth: 1,
//     borderColor: colors.border,
//   },
  
//   addImageText: {
//     marginLeft: spacing.sm,
//     color: colors.accent,
//     fontSize: fontSize.md,
//     fontWeight: fontWeight.medium,
//   },
// });