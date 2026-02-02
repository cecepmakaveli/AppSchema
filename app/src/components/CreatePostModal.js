import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function CreatePostModal({ visible, onClose, onSubmit }) {
  const [content, setContent] = useState("");

  const submit = () => {
    if (!content.trim()) return;
    onSubmit({ content });
    setContent("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Create post</Text>

          <TextInput
            style={styles.input}
            placeholder="What's on your mind?"
            placeholderTextColor="#777"
            multiline
            value={content}
            onChangeText={setContent}
          />

          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.postBtn} onPress={submit}>
              <Text style={styles.postText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },

  modal: {
    backgroundColor: "#121212",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 12,
  },

  input: {
    minHeight: 100,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cancel: {
    color: "#aaa",
  },

  postBtn: {
    backgroundColor: "#1877f2",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },

  postText: {
    color: "#fff",
    fontWeight: "600",
  },
});
