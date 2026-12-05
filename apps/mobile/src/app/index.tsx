import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

// 暫時的首頁；底部導覽與正式畫面由各功能的 ticket 建立。
export default function Index() {
  return (
    <View style={styles.container}>
      <Text>pet-app</Text>
      {__DEV__ && <Link href="/dev/connection">連線檢查（開發用）</Link>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
});
