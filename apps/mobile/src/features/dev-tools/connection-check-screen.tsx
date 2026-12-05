import { useCallback, useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';

import { apiUrl, supabaseUrl } from '@/lib/config';

import { checkApi, checkSupabase, type CheckResult } from './check-connection';

type Status = 'checking' | CheckResult;

interface ServiceRow {
  name: string;
  url: string;
  status: Status;
}

// 開發用頁面：只確認連線，不套正式 UI 規則；design tokens 建好後再改用 theme。
export function ConnectionCheckScreen() {
  const [supabaseStatus, setSupabaseStatus] = useState<Status>('checking');
  const [apiStatus, setApiStatus] = useState<Status>('checking');

  const applyResults = useCallback((results: [CheckResult, CheckResult]) => {
    setSupabaseStatus(results[0]);
    setApiStatus(results[1]);
  }, []);

  const recheck = () => {
    setSupabaseStatus('checking');
    setApiStatus('checking');
    void runAllChecks().then(applyResults);
  };

  useEffect(() => {
    let cancelled = false;
    void runAllChecks().then((results) => {
      if (!cancelled) applyResults(results);
    });
    return () => {
      cancelled = true;
    };
  }, [applyResults]);

  const rows: ServiceRow[] = [
    { name: 'Supabase', url: supabaseUrl, status: supabaseStatus },
    { name: 'FastAPI', url: apiUrl, status: apiStatus },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {rows.map((row) => (
        <View key={row.name} style={styles.row} accessible>
          <Text style={styles.name}>
            {row.name}：{describeStatus(row.status)}
          </Text>
          <Text selectable>{row.url}</Text>
          {row.status !== 'checking' && !row.status.ok && (
            <Text selectable>{row.status.reason}</Text>
          )}
        </View>
      ))}
      <Button title="重新檢查" onPress={recheck} />
    </ScrollView>
  );
}

function runAllChecks(): Promise<[CheckResult, CheckResult]> {
  return Promise.all([checkSupabase(), checkApi()]);
}

function describeStatus(status: Status): string {
  if (status === 'checking') return '檢查中…';
  return status.ok ? '正常' : '失敗';
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  row: { gap: 4 },
  name: { fontWeight: '600' },
});
