import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { getCurrentUser } from "@/services/auth";
import { loadWorkspace } from "@/services/hiring";
import type { ApplicationView, JobListing, Workspace } from "@/types/hiring";
import type { UserCategory } from "@/types/user";

export const ink = "#17243D";
export const mint = "#62E2C3";
export const orange = "#FF914D";
export const muted = "#58677B";

export function useWorkspace(category: UserCategory) {
  const [data, setData] = useState<Workspace>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++request.current;
    setError("");
    try {
      const user = await getCurrentUser();
      if (current !== request.current) return;
      if (!user || user.category !== category) {
        setData(undefined);
        router.replace("/");
        return;
      }
      if (!user.profileCompleted) {
        router.replace(category === "company" ? "/company-profile" : "/candidate-profile");
        return;
      }
      const workspace = await loadWorkspace(user);
      if (current === request.current) setData(workspace);
    } catch (reason) {
      if (current === request.current) setError(reason instanceof Error ? reason.message : "Unable to load data.");
    }
  }, [category]);
  useFocusEffect(useCallback(() => {
    setData(undefined);
    refresh();
    return () => { request.current++; };
  }, [refresh]));

  async function run(action: () => Promise<void>, done?: () => void) {
    setBusy(true);
    setError("");
    try {
      await action();
      done?.();
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return { data, error, setError, busy, refresh, run };
}

export function Page({ children, error, retry }: { children: ReactNode; error: string; retry: () => void }) {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={ui.page}>
      {error ? <Pressable onPress={retry}><Text style={ui.error}>{error} Tap to retry.</Text></Pressable> : null}
      {children ?? (!error && <ActivityIndicator style={{ marginTop: 40 }} color={ink} />)}
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle, company, notifications }: {
  title: string;
  subtitle: string;
  company?: boolean;
  notifications?: { unread: number; open: () => void };
}) {
  return (
    <View style={[ui.row, notifications && { alignItems: "flex-start" }]}>
      <View style={{ flex: 1 }}>
        <Text style={ui.sub}>{subtitle}</Text>
        <Text style={ui.title}>{title}</Text>
      </View>
      {notifications && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Notifications, ${notifications.unread} unread`}
          onPress={notifications.open}
          style={[ui.icon, { backgroundColor: "white" }]}
        >
          <Feather name="bell" size={22} color={ink} />
          {notifications.unread > 0 && (
            <Text style={ui.unreadCount}>{notifications.unread > 99 ? "99+" : notifications.unread}</Text>
          )}
        </Pressable>
      )}
      <Pressable accessibilityLabel="Open profile" style={[ui.icon, { backgroundColor: company ? "#D9F7EE" : "#FFE9D9" }]}
        onPress={() => router.navigate(company ? "/company/profile" : "/profile")}>
        <Feather name={company ? "briefcase" : "user"} size={22} color={ink} />
      </Pressable>
    </View>
  );
}

export function SearchBox({ value, onChange, placeholder }: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={ui.search}>
      <Feather name="search" size={20} color={muted} />
      <TextInput
        style={ui.searchInput}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={muted}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {!!value && (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search"
          onPress={() => onChange("")} style={ui.icon}>
          <Feather name="x" size={19} color={ink} />
        </Pressable>
      )}
    </View>
  );
}

export function Button({ title, onPress, color = ink, disabled, icon }: {
  title: string; onPress: () => void; color?: string; disabled?: boolean; icon?: keyof typeof Feather.glyphMap;
}) {
  const foreground = color === ink ? "white" : ink;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={[ui.button, { backgroundColor: color, opacity: disabled ? 0.55 : 1 }]}>
      {icon && <Feather name={icon} size={17} color={foreground} />}
      <Text style={[ui.label, { color: foreground }]}>{title}</Text>
    </Pressable>
  );
}

export function Sheet({ title, children, close, error, busy }: {
  title: string; children: ReactNode; close: () => void; error: string; busy: boolean;
}) {
  return (
    <Modal transparent animationType="slide" onRequestClose={() => { if (!busy) close(); }}>
      <KeyboardAvoidingView style={ui.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={StyleSheet.absoluteFill} disabled={busy} onPress={close} />
        <SafeAreaView edges={["bottom"]} style={ui.sheet}>
          <View style={ui.row}>
            <Text style={[ui.heading, { flex: 1 }]}>{title}</Text>
            <Pressable accessibilityLabel="Close" disabled={busy} onPress={close} style={ui.icon}>
              <Feather name="x" size={22} color={ink} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.stack}>
            {!!error && <Text style={ui.error}>{error}</Text>}
            {children}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function JobCard({ job, detail, onPress }: { job: JobListing; detail: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={ui.card}>
      <View style={ui.row}>
        <View style={ui.icon}>
          {job.logo ? <Image source={{ uri: job.logo }} style={ui.photo} resizeMode="contain" /> :
            <Text style={ui.heading}>{job.companyName[0]?.toUpperCase()}</Text>}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={ui.heading}>{job.title}</Text>
          <Text style={ui.sub}>{job.companyName}</Text>
        </View>
        <Feather name="chevron-right" color={muted} size={20} />
      </View>
      <Text style={ui.body}>{job.location} · {job.type}{job.salary ? " · " + job.salary : ""}</Text>
      <View style={ui.row}>
        <Text style={[ui.sub, { flex: 1 }]}>{new Date(job.createdAt).toLocaleDateString()}</Text>
        <Text style={ui.label}>{detail}</Text>
      </View>
    </Pressable>
  );
}

export function ApplicantCard({ item, onPress, company }: {
  item: ApplicationView; company?: boolean; onPress: () => void;
}) {
  const unread = !company && item.notices.some(notice => !notice.read);
  return (
    <Pressable onPress={onPress} style={ui.card}>
      <View style={ui.row}>
        <View style={ui.icon}>
          {item.candidate?.photo ? <Image source={{ uri: item.candidate.photo }} style={ui.photo} /> :
            <Feather name={company ? "user" : "briefcase"} color={ink} size={20} />}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={ui.heading}>{company ? item.candidate?.name ?? "Candidate" : item.job.title}</Text>
          <Text style={ui.sub}>{company ? item.job.title : item.job.companyName}</Text>
        </View>
        <Feather name="chevron-right" color={muted} size={20} />
      </View>
      <View style={ui.row}>
        <Text style={[ui.sub, { flex: 1 }]}>{new Date(item.appliedAt).toLocaleDateString()}</Text>
        {unread && <Feather name="bell" color="#B54809" size={17} />}
        <Text style={[ui.badge, { backgroundColor: item.status === "Rejected" ? "#FFE5E2" :
          item.status === "Shortlisted" ? "#D9F7EE" : "#E7ECF7" }]}>{item.status}</Text>
      </View>
    </Pressable>
  );
}

export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F6F8FC" },
  list: { padding: 20, paddingBottom: 36, gap: 14, maxWidth: 680, alignSelf: "center", width: "100%" },
  stack: { gap: 16, paddingVertical: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontWeight: "800", fontSize: 28, color: ink, letterSpacing: -0.8 },
  heading: { fontWeight: "800", fontSize: 18, color: ink, letterSpacing: -0.3 },
  label: { fontWeight: "700", color: ink, fontSize: 14 },
  body: { fontSize: 15, lineHeight: 23, color: ink },
  sub: { fontSize: 14, color: muted, lineHeight: 20 },
  card: { backgroundColor: "white", padding: 18, borderRadius: 20, gap: 14, borderWidth: 1, borderColor: "#E7EBF1" },
  icon: { width: 46, height: 46, borderRadius: 15, backgroundColor: "#EFF2F8", alignItems: "center", justifyContent: "center" },
  unreadCount: {
    position: "absolute", top: -5, right: -5, minWidth: 21, paddingHorizontal: 5,
    paddingVertical: 3, borderRadius: 12, backgroundColor: "#BF3F16", color: "white",
    textAlign: "center", fontWeight: "800", fontSize: 12,
  },
  photo: { width: 46, height: 46, borderRadius: 15 },
  badge: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, fontWeight: "700", color: ink, fontSize: 13 },
  button: { minHeight: 48, borderRadius: 15, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  input: { minHeight: 50, backgroundColor: "#F6F8FC", borderRadius: 14, padding: 14, fontSize: 16, color: ink },
  search: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "white",
    borderWidth: 1, borderColor: "#E7EBF1", borderRadius: 16, paddingLeft: 15, paddingRight: 4,
  },
  searchInput: { flex: 1, minHeight: 50, fontSize: 16, color: ink, paddingVertical: 10 },
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(13,22,40,0.5)" },
  sheet: { maxHeight: "90%", width: "100%", maxWidth: 680, alignSelf: "center", backgroundColor: "white", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22 },
  error: { color: "#B72F29", fontSize: 15, padding: 10 },
});
