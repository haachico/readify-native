import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert, 
  ScrollView,
  Image,
  RefreshControl 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { colors, spacing, borderRadius, fontSize, fontWeight, globalStyles } from '../constants/theme';

export default function FeedScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [displayName, setDisplayName] = useState({});
  const [selectedPostId, setSelectedPostId] = useState(null);

  console.log({user})

  // Debug function to check profiles table
  const checkProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*');
      
      console.log('Profiles data:', data);
      console.log('Profiles error:', error);
      if (data) {
        let displayName = data.find(el => el.id === user.id)?.display_name;
        setDisplayName(displayName);
        console.log('Current user display name:', displayName);
      }
    } catch (err) {
      console.log('Profiles table error:', err);
    }
  };

  const fetchAllPosts = async () => {
    try {
      console.log('Fetching posts...');
      
      // Fetch posts
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) {
        console.error('Posts error:', postsError);
        throw postsError;
      }
      
      console.log('Posts data:', postsData);

      // Fetch profiles separately
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, display_name, username, avatar_url');

      if (profilesError) {
        console.error('Profiles error:', profilesError);
        // If profiles fails, just use posts without names
        setPosts(postsData || []);
        return;
      }

      // Fetch likes data
      const { data: likesData, error: likesError } = await supabase
        .from('likes')
        .select('post_id, user_id');

      if (likesError) {
        console.error('Likes error:', likesError);
      }

      console.log('Profiles data in fetch:', profilesData);
      console.log('Likes data:', likesData);

      // Join posts with profiles and likes
      const postsWithData = postsData.map(post => {
        const profile = profilesData.find(p => p.id === post.user_id);
        
        // Calculate like count and user like status
        const postLikes = likesData ? likesData.filter(like => like.post_id === post.id) : [];
        const like_count = postLikes.length;
        const isLiked = postLikes.some(like => like.user_id === user.id);
        
        return {
          ...post,
          profile: profile,
          like_count: like_count,
          isLiked: isLiked
        };
      });

      console.log('Final posts with all data:', postsWithData);
      setPosts(postsWithData || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchAllPosts();
    setIsRefreshing(false);
  };

  useEffect(() => {
    checkProfiles(); // Debug profiles first
    fetchAllPosts();
    
    // Set up real-time updates for posts and likes
    const subscription = supabase
      .channel('posts_and_likes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchAllPosts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => {
        fetchAllPosts();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', onPress: signOut, style: 'destructive' }
      ]
    );
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffInMs = now - postTime;
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${diffInDays}d ago`;
  };

  const handlePostOptionsPress = (postId) => {
    setSelectedPostId(selectedPostId === postId ? null : postId);
  };

  const handleEditPost = (postId) => {
    setSelectedPostId(null);
    // TODO: Navigate to edit screen
    Alert.alert('Edit Post', 'Edit functionality coming soon!');
  };

  const handleDeletePost = (postId) => {
    setSelectedPostId(null);
    // TODO: Implement delete functionality
    Alert.alert('Delete Post', 'Delete functionality coming soon!');
  };

  const closePostOptions = () => {
    setSelectedPostId(null);
  };

  const handleLikePress = async (postId) => {
  try {
    // Optimistic update - update UI immediately
    setPosts(prevPosts => 
      prevPosts.map(post => 
        post.id === postId 
          ? { ...post, isLiked: !post.isLiked, like_count: post.isLiked ? post.like_count - 1 : post.like_count + 1 }
          : post
      )
    );

    // Then sync with database
    const { data: existingLike, error: checkError } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }

    if (existingLike) {
      // Unlike
      await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);
    } else {
      // Like
      await supabase
        .from('likes')
        .insert([{
          post_id: postId,
          user_id: user.id
        }]);
    }

    // Fetch fresh data to ensure accuracy
    fetchAllPosts();
    
  } catch (error) {
    console.error('Error handling like:', error);
    // Revert optimistic update on error
    fetchAllPosts();
    Alert.alert('Error', 'Failed to update like. Please try again.');
  }
};

  if (isLoading) {
    return (  
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading feed...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>Readify</Text>
            <Text style={styles.subtitle}>Welcome back, {displayName}!</Text>
          </View>
          <TouchableOpacity onPress={handleSignOut} style={styles.signOutIcon}>
            <Ionicons name="log-out-outline" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.feedContainer}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        onTouchStart={closePostOptions}
      >
        {posts.length === 0 ? (
          <View style={styles.emptyFeed}>
            <Ionicons name="book-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyText}>No posts yet!</Text>
            <Text style={styles.emptySubtext}>Be the first to share something with the community</Text>
            <TouchableOpacity 
              style={styles.createFirstPostButton}
              onPress={() => navigation.navigate('CreatePost')}
            >
              <Text style={styles.createFirstPostText}>Create First Post</Text>
            </TouchableOpacity>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              {/* Post Header */}
              <View style={styles.postHeader}>
                <View style={styles.postUserInfo}>
                  <View style={styles.avatar}>
                    <Ionicons name="person" size={20} color={colors.textSecondary} />
                  </View>
                  <View>
                    <Text style={styles.username}>
                      {post.profile?.display_name || post.profile?.username || `Reader #${post.user_id.slice(-4)}`}
                    </Text>
                    <Text style={styles.timestamp}>{formatTimeAgo(post.created_at)}</Text>
                  </View>
                </View>
                {post.user_id === user.id && (
                  <View style={styles.postOptionsContainer}>
                    <TouchableOpacity 
                      style={styles.postOptions}
                      onPress={() => handlePostOptionsPress(post.id)}
                    >
                      <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                    
                    {selectedPostId === post.id && (
                      <View style={styles.postOptionsMenu}>
                        <TouchableOpacity 
                          style={styles.menuOption}
                          onPress={() => handleEditPost(post.id)}
                        >
                          <Ionicons name="create-outline" size={16} color={colors.textPrimary} />
                          <Text style={styles.menuOptionText}>Edit Post</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.menuOption}
                          onPress={() => handleDeletePost(post.id)}
                        >
                          <Ionicons name="trash-outline" size={16} color="#e74c3c" />
                          <Text style={[styles.menuOptionText, {color: "#e74c3c"}]}>Delete Post</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}
              </View>

              {/* Post Content */}
              {post.content && (
                <Text style={styles.postContent}>{post.content}</Text>
              )}

              {/* Post Image */}
              {post.image_url && (
                <Image source={{ uri: post.image_url }} style={styles.postImage} />
              )}

              {/* Post Actions */}
              <View style={styles.postActions}>
                <TouchableOpacity style={styles.actionButton} onPress={() => handleLikePress(post.id)}>
                  <Ionicons 
                    name={post.isLiked ? "heart" : "heart-outline"} 
                    size={20} 
                    color={post.isLiked ? "#e74c3c" : colors.textSecondary} 
                  />
                  <Text style={[styles.actionText, post.isLiked && {color: "#e74c3c"}]}>
                    {post.like_count || 0} {post.like_count === 1 ? 'Like' : 'Likes'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
                  <Text style={styles.actionText}>Comment</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
                  <Text style={styles.actionText}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        
        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost')}
      >
        <Ionicons name="add" size={28} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  loadingText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
  
  header: {
    backgroundColor: colors.secondary,
    paddingTop: spacing.xxl + 20, // Extra space for status bar
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  
  title: {
    ...globalStyles.headerTitle,
    fontSize: fontSize.xxxl,
  },
  
  subtitle: {
    ...globalStyles.subtitle,
    marginTop: spacing.xs,
  },
  
  signOutIcon: {
    padding: spacing.sm,
  },
  
  feedContainer: {
    flex: 1,
  },
  
  emptyFeed: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xxxl,
  },
  
  emptyText: {
    fontSize: fontSize.xl,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    fontWeight: fontWeight.semiBold,
  },
  
  emptySubtext: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  
  createFirstPostButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  
  createFirstPostText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semiBold,
  },
  
  postCard: {
    backgroundColor: colors.secondary,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  
  postUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  
  username: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semiBold,
    color: colors.textPrimary,
  },
  
  timestamp: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  
  postOptionsContainer: {
    position: 'relative',
  },
  
  postOptions: {
    padding: spacing.sm,
  },
  
  postOptionsMenu: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
    minWidth: 120,
  },
  
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  
  menuOptionText: {
    marginLeft: spacing.sm,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    fontWeight: fontWeight.medium,
  },
  
  postContent: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    lineHeight: 22,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  
  postImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  
  postActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    // backgroundColor: 'yellow'
  },
  
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    // backgroundColor: 'red'
  },
  
  actionText: {
    marginLeft: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },
  
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  
  bottomSpacing: {
    height: 100, // Space for FAB
  },
});