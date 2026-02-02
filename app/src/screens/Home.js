import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import Feed from "../components/Feed";
const { width } = Dimensions.get("window");
import CreatePostFAB from "../components/CreatePostFAB";
import CreatePostModal from "../components/CreatePostModal";

// inside Home component


export default function Home({ token, onLogout }) {
  const scrollRef = useRef(null);
  const [page, setPage] = useState(0);
  const [showPost, setShowPost] = useState(false);
  const onScrollEnd = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setPage(index);
  };


const createPost = async ({ content }) => {
  const form = new FormData();
  form.append("content", content);

  await fetch("http://localhost:3000/v1/users/post", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });
};

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>facebook</Text>
      </View>

      {/* Page indicators */}
      <View style={styles.indicatorRow}>
        <Indicator active={page === 0} />
        <Indicator active={page === 1} />
        <Indicator active={page === 2} />
      </View>

      {/* Swipe pages */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
      >
        {/* Home */}
        <View style={styles.page}>
          <Text style={styles.title}>Hello world 👋</Text>
          <View style={styles.page}>
  <Feed token={token} />
  <CreatePostFAB onPress={() => setShowPost(true)} />
</View>
          <CreatePostFAB onPress={() => setShowPost(true)} />

<CreatePostModal
  visible={showPost}
  onClose={() => setShowPost(false)}
  onSubmit={createPost}
/>
          <Text style={styles.text}>Authenticated ✅</Text>
        </View>

        {/* Profile */}
        <View style={styles.page}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.text}>Profile screen coming soon</Text>
        </View>

        {/* Settings */}
        <View style={styles.page}>
          <Text style={styles.title}>Settings</Text>

          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function Indicator({ active }) {
  return <View style={[styles.dot, active && styles.dotActive]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  header: {
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
    marginTop:30
  },

  logo: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  indicatorRow: {
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 10,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#444",
    marginHorizontal: 4,
  },

  dotActive: {
    backgroundColor: "#1877f2",
  },

  page: {
    width,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  title: {
    color: "#fff",
    fontSize: 22,
    marginBottom: 10,
  },

  text: {
    color: "#aaa",
    marginBottom: 24,
  },

  logoutBtn: {
    borderWidth: 1,
    borderColor: "#1877f2",
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 28,
  },

  logoutText: {
    color: "#1877f2",
    fontWeight: "600",
  },
});