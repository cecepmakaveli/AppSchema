import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
} from "react-native";

export default function PostCard({ post }) {
  const {
    content,
    attachments = [],
    createdAt,
  } = post;

  const hasText = typeof content === "string" && content.trim().length > 0;
  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar} />
        <View>
          <Text style={styles.name}>User</Text>
          <Text style={styles.time}>
            {new Date(createdAt).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Text content */}
      {hasText && (
        <Text style={styles.content}>
          {content}
        </Text>
      )}

      {/* Attachments */}
      {hasAttachments && (
        <FlatList
          data={attachments}
          keyExtractor={(_, i) => i.toString()}
          numColumns={attachments.length > 1 ? 2 : 1}
          renderItem={({ item }) => {
            if (item.type === "image") {
              return (
                <Image
                  source={{ uri: item.url }}
                  style={[
                    styles.image,
                    attachments.length > 1 && styles.imageGrid,
                  ]}
                  resizeMode="cover"
                />
              );
            }
            return null;
          }}
        />
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Text style={styles.action}>Like</Text>
        <Text style={styles.action}>Comment</Text>
        <Text style={styles.action}>Share</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#121212",
    marginBottom: 12,
    paddingVertical: 10,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 6,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#333",
    marginRight: 10,
  },

  name: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  time: {
    color: "#888",
    fontSize: 12,
  },

  content: {
    color: "#fff",
    fontSize: 15,
    paddingHorizontal: 12,
    paddingBottom: 8,
    lineHeight: 20,
  },

  image: {
    width: "100%",
    height: 220,
    marginBottom: 2,
  },

  imageGrid: {
    width: "50%",
    height: 180,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingTop: 8,
    marginTop: 6,
  },

  action: {
    color: "#aaa",
    fontWeight: "500",
  },
});
