import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

export default function Feed({ token }) {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const res = await fetch("http://localhost:3000/v1/feed", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      setPosts(json.feed || []);
    } catch (e) {
      console.log("Feed error:", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color="#1877f2" />
      </View>
    );
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <PostCard post={item} />}
      contentContainerStyle={styles.list}
    />
  );
}

/* ---------------- POST CARD ---------------- */

function PostCard({ post }) {
  const hasText = post.content && post.content.trim().length > 0;
  const hasImages = post.attachments && post.attachments.length > 0;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar} />
        <View>
          <Text style={styles.author}>User</Text>
          <Text style={styles.date}>
            {new Date(post.createdAt).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Text */}
      {hasText && <Text style={styles.content}>{post.content}</Text>}

      {/* Images */}
      {hasImages && (
        <Image
          source={{ uri: post.attachments[0].url }}
          style={styles.image}
        />
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.reaction}>👍 {post.reactions.like}</Text>
        <Text style={styles.reaction}>💬 {post.commentsCount}</Text>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  list: {
    paddingVertical: 8,
  },

  card: {
    backgroundColor: "#fff",
    marginVertical: 6,
    marginHorizontal: 12,
    borderRadius: 10,
    padding: 12,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ccc",
    marginRight: 10,
  },

  author: {
    fontWeight: "600",
    fontSize: 14,
  },

  date: {
    fontSize: 12,
    color: "#666",
  },

  content: {
    fontSize: 15,
    marginBottom: 8,
  },

  image: {
    width: "100%",
    height: 220,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#eee",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 8,
  },

  reaction: {
    fontSize: 13,
    color: "#555",
  },
});
