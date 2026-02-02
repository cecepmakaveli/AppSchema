import React from "react";
import { TouchableOpacity, StyleSheet, Text } from "react-native";

export default function CreatePostFAB({ onPress }) {
  return (
    <TouchableOpacity style={styles.fab} onPress={onPress}>
      <Text style={styles.plus}>＋</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#1877f2",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6, // Android shadow
  },
  plus: {
    color: "#fff",
    fontSize: 32,
    lineHeight: 32,
    marginBottom: 2,
  },
});
