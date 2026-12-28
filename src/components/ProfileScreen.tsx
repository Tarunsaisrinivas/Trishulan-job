import { useEffect, useState, type ComponentProps } from "react";
import {
  ActivityIndicator, Image, Modal, KeyboardAvoidingView, Linking, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";

import { getCurrentUser, signOutUser } from "@/services/auth";
import { experienceOptions, loadProfile, saveProfile, type Profile } from "@/services/profile";
import { openResume } from "@/services/storage";
import { useAppTheme } from "@/themes/ThemeProvider";
import type { User, UserCategory } from "@/types/user";

type Icon = ComponentProps<typeof Feather>["name"];
const ink = "#17243D";
const paper = "#FFFFFF";

function Field({ label, ...props }: ComponentProps<typeof TextInput> & { label: string }) {
  const { theme: { colors } } = useAppTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        {...props}
        style={[styles.input, {
          backgroundColor: colors.surface, borderColor: colors.border, color: colors.text,
        }, props.multiline && styles.multiline]}
      />
    </View>
  );
}

function Detail({ icon, value, onPress }: { icon: Icon; value: string; onPress?: () => void }) {
  const { theme: { colors } } = useAppTheme();
  return (
    <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
      <Feather name={icon} color={colors.textSecondary} size={18} />
      <Text style={[styles.body, { flex: 1, color: colors.text }]}>{value}</Text>
      {onPress && <Feather name="arrow-up-right" size={18} color={colors.textSecondary} />}
    </Pressable>
  );
}

export default function ProfileScreen({ category, setup = false }: {
  category: UserCategory;
  setup?: boolean;
}) {
  const { theme: { colors } } = useAppTheme();
  const company = category === "company";
  const accent = company ? "#62E2C3" : "#FF914D";
  const tint = company ? "#D9F7EE" : "#FFE9D9";
  const role = company ? "Company" : "Candidate";
  const [user, setUser] = useState<User>();
  const [saved, setSaved] = useState<Profile>();
  const [draft, setDraft] = useState<Profile>();
  const [editing, setEditing] = useState(setup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const account = await getCurrentUser();
      if (!active) return;
      if (!account || account.category !== category) {
        router.replace("/");
        return;
      }
      const profile = await loadProfile(account);
      if (!active) return;
      setUser(account);
      setSaved(profile);
      setDraft(profile);
      setEditing(setup || !account.profileCompleted);
    }
    load().catch(() => {
      if (active) setError("Unable to load this profile.");
    });
    return () => { active = false; };
  }, [category, setup]);

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const logout = () => run(async () => {
    await signOutUser();
    setConfirmExit(false);
    router.replace("/");
  });

  if (!user || !draft || !saved) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        {error ? (
          <Pressable onPress={logout}>
            <Text style={{ color: colors.error }}>{error} Return to sign in</Text>
          </Pressable>
        ) : <ActivityIndicator color={colors.primary} />}
      </SafeAreaView>
    );
  }

  const firstSave = !user.profileCompleted;
  const name = draft.name.trim() || saved.name;
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const update = (values: Partial<Profile>) => {
    setError("");
    setDraft({ ...draft, ...values });
  };
  const pickImage = () => run(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled) update({ image: result.assets[0].uri });
  });
  const pickResume = () => run(async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf", "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled) return;
    const file = result.assets[0];
    if (!/\.(pdf|docx?)$/i.test(file.name)) throw new Error("Choose a PDF, DOC or DOCX file.");
    update({ resume: file.uri, resumeName: file.name });
  });
  const save = () => run(async () => {
    const profile = await saveProfile(user, draft);
    setDraft(profile);
    setSaved(profile);
    setUser({ ...user, name: profile.name, profileCompleted: true });
    setEditing(false);
    if (setup) router.replace(company ? "/(dashboard)/company" : "/(candidate-tabs)/home");
  });

  return (
    <SafeAreaView edges={["top", "left", "right", ...(setup ? ["bottom" as const] : [])]}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
          <View pointerEvents={busy ? "none" : "auto"}>
            <View style={styles.cover}>
              <View style={[styles.arc, { borderColor: accent }]} />
              <View style={[styles.arc, styles.innerArc, { borderColor: tint }]} />
              <View style={styles.row}>
                <Feather name={company ? "briefcase" : "user"} size={17} color={accent} />
                <Text style={[styles.kicker, { color: accent }]}>{role.toUpperCase()}</Text>
              </View>
              <Text style={styles.title}>{firstSave ? "Set up profile" : editing ? "Edit profile" : "My profile"}</Text>
            </View>
            <View style={styles.identity}>
              <Pressable onPress={pickImage} disabled={!editing} accessibilityLabel={company ? "Choose logo" : "Choose photo"}
                style={[styles.avatar, { borderColor: colors.background, backgroundColor: tint }, company && styles.logo]}>
                {draft.image ? (
                  <Image source={{ uri: draft.image }} style={[styles.picture, !company && { borderRadius: 42 }]} resizeMode={company ? "contain" : "cover"} />
                ) : <Text style={styles.initials}>{initials}</Text>}
                {editing && <View style={[styles.camera, { backgroundColor: accent }]}>
                  <Feather name="camera" size={17} color={ink} />
                </View>}
              </Pressable>
              {editing ? (
                <View style={styles.row}>
                  <Pressable onPress={pickImage} style={styles.action}>
                    <Text style={[styles.label, { color: colors.text }]}>{company ? "Change logo" : "Change photo"}</Text>
                  </Pressable>
                  {draft.image && <Pressable accessibilityLabel="Remove image" onPress={() => update({ image: null })} style={styles.action}>
                    <Feather name="trash-2" size={18} color={colors.error} />
                  </Pressable>}
                </View>
              ) : (
                <Pressable onPress={() => { setEditing(true); setConfirmExit(false); setError(""); }}
                  style={[styles.edit, { backgroundColor: tint }]}>
                  <Feather name="edit-2" size={15} color={ink} />
                  <Text style={styles.editText}>Edit profile</Text>
                </Pressable>
              )}
            </View>
            <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{user.email}</Text>

            {editing ? (
              <View style={styles.section}>
                <Field label={company ? "Company name" : "Full name"} value={draft.name}
                  onChangeText={name => update({ name })} />
                {company ? (
                  <>
                    <Field label="Industry" placeholder="e.g. Technology" value={draft.industry}
                      onChangeText={industry => update({ industry })} />
                    <Field label="Head office" placeholder="City, country" value={draft.location}
                      onChangeText={location => update({ location })} />
                    <Field label="Website" placeholder="example.com" autoCapitalize="none"
                      keyboardType="url" value={draft.website} onChangeText={website => update({ website })} />
                    <Field label="About the company" multiline placeholder="What does your team do?"
                      value={draft.about} onChangeText={about => update({ about })} />
                  </>
                ) : (
                  <>
                    <Field label="Phone number *" keyboardType="phone-pad" placeholder="+91 98765 43210"
                      value={draft.phone} onChangeText={phone => update({ phone })} />
                    <Text style={[styles.label, { color: colors.text }]}>Experience</Text>
                    <View style={styles.chips}>
                      {experienceOptions.map(experience => {
                        const selected = draft.experience === experience;
                        return (
                          <Pressable key={experience} onPress={() => update({ experience })}
                            accessibilityRole="radio" accessibilityState={{ selected }}
                            style={[styles.chip, { backgroundColor: selected ? ink : colors.surface }]}>
                            {selected && <Feather name="check" color={accent} size={16} />}
                            <Text style={[styles.label, { color: selected ? paper : colors.text }]}>{experience}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    <Field label="Skills" placeholder="Add skills separated by commas" value={draft.skills}
                      onChangeText={skills => update({ skills })} />
                  </>
                )}
              </View>
            ) : (
              <View style={[styles.section, styles.details, { borderColor: colors.border }]}>
                <Text style={[styles.heading, { color: colors.text }]}>{company ? "Company details" : "Experience & skills"}</Text>
                {company ? (
                  <>
                    {!!draft.industry && <Detail icon="layers" value={draft.industry} />}
                    {!!draft.location && <Detail icon="map-pin" value={draft.location} />}
                    {!!draft.website && <Detail icon="globe" value={draft.website}
                      onPress={() => run(() => Linking.openURL(draft.website))} />}
                    {!!draft.about && <Text style={[styles.body, { color: colors.text }]}>{draft.about}</Text>}
                    {!draft.about && !draft.website && !draft.location && !draft.industry &&
                      <Text style={{ color: colors.textSecondary }}>Add your industry, location and website in Edit profile.</Text>}
                  </>
                ) : (
                  <>
                    <Detail icon="briefcase" value={draft.experience} />
                    <Detail icon="phone" value={draft.phone} />
                    <View style={styles.chips}>
                      {draft.skills ? draft.skills.split(", ").map(skill => (
                        <View key={skill} style={[styles.chip, { backgroundColor: tint }]}>
                          <Text style={[styles.label, { color: ink }]}>{skill}</Text>
                        </View>
                      )) : <Text style={{ color: colors.textSecondary }}>No skills added yet</Text>}
                    </View>
                  </>
                )}
              </View>
            )}
            {!company && (
              <View style={styles.section}>
                <Text style={[styles.heading, { color: colors.text }]}>Resume</Text>
                <View style={[styles.document, { backgroundColor: colors.surface }]}>
                  <Pressable style={[styles.row, { flex: 1 }]} disabled={!editing && !draft.resume}
                    onPress={editing ? pickResume : () => run(() => openResume(draft.resume!, draft.resumeName))}>
                    <View style={[styles.fileIcon, { backgroundColor: tint }]}>
                      <Feather name="file-text" size={22} color={ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={2} style={[styles.label, { color: colors.text }]}>
                        {draft.resumeName || (editing ? "Upload resume" : "No resume uploaded")}
                      </Text>
                      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
                        {draft.resume ? (editing ? "Replace file" : "Open resume") : "PDF, DOC or DOCX"}
                      </Text>
                    </View>
                    {editing || draft.resume ? <Feather name={editing ? "upload" : "arrow-up-right"} size={19} color={colors.text} /> : null}
                  </Pressable>
                  {editing && draft.resume && <Pressable style={styles.action} accessibilityLabel="Remove resume"
                    onPress={() => update({ resume: null, resumeName: "" })}>
                    <Feather name="trash-2" size={18} color={colors.error} />
                  </Pressable>}
                </View>
              </View>
            )}
            {error !== "" && <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text>}
            {editing && (
              <Pressable disabled={busy} onPress={save} style={[styles.save, { backgroundColor: accent }]}>
                {busy ? <ActivityIndicator color={ink} /> : <>
                  <Text style={styles.saveText}>{firstSave ? "Save & continue" : "Save changes"}</Text>
                  <Feather name={firstSave ? "arrow-right" : "check"} size={20} color={ink} />
                </>}
              </Pressable>
            )}
            {editing && !firstSave ? (
              <Pressable style={styles.footer} onPress={() => { setDraft(saved); setEditing(false); setError(""); }}>
                <Text style={[styles.label, { color: colors.text }]}>Cancel</Text>
              </Pressable>
            ) : (
              <View style={styles.footer}>
                <Pressable style={styles.action} onPress={() => { setError(""); setConfirmExit(true); }}>
                  <Feather name="log-out" size={17} color={colors.error} />
                  <Text style={[styles.label, { color: colors.error }]}>Sign out</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={confirmExit} transparent animationType="fade"
        onRequestClose={() => { if (!busy) setConfirmExit(false); }}>
        <View style={[styles.center, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setConfirmExit(false)} disabled={busy} />
          <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: colors.background }]}>
            <View style={[styles.fileIcon, { backgroundColor: "#FFE7E3" }]}>
              <Feather name="log-out" color="#B72F29" size={23} />
            </View>
            <Text style={[styles.heading, { color: colors.text }]}>Sign out of Trishulan?</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              You’ll need to sign in again to access your {company ? "hiring dashboard" : "applications"}.
            </Text>
            {!!error && <Text style={{ color: colors.error }}>{error}</Text>}
            <View style={styles.row}>
              <Pressable disabled={busy} style={[styles.choice, { backgroundColor: colors.surfaceSecondary }]}
                onPress={() => setConfirmExit(false)}>
                <Text style={[styles.label, { color: colors.text }]}>Cancel</Text>
              </Pressable>
              <Pressable disabled={busy} style={[styles.choice, { backgroundColor: "#BF332B" }]} onPress={logout}>
                {busy ? <ActivityIndicator color={paper} /> : <Text style={[styles.label, { color: paper }]}>Sign out</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dialog: { width: "100%", maxWidth: 380, padding: 24, borderRadius: 26, gap: 16 },
  choice: { flex: 1, minHeight: 50, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  page: { width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 22, paddingBottom: 24 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  cover: {
    backgroundColor: ink, borderRadius: 26, overflow: "hidden", padding: 24,
    paddingBottom: 62, marginTop: 12, gap: 10,
  },
  arc: {
    position: "absolute", width: 240, height: 240, borderRadius: 120,
    borderWidth: 30, right: -115, top: -106,
  },
  innerArc: { width: 154, height: 154, borderRadius: 77, borderWidth: 15, right: -72, top: -63 },
  kicker: { fontWeight: "800", letterSpacing: 2, fontSize: 12 },
  title: { color: paper, fontWeight: "800", fontSize: 30, letterSpacing: -1 },
  identity: {
    marginTop: -43, paddingHorizontal: 16, flexDirection: "row", alignItems: "flex-end",
    justifyContent: "space-between", gap: 8, flexWrap: "wrap",
  },
  avatar: {
    width: 94, height: 94, borderRadius: 47, borderWidth: 5, alignItems: "center",
    justifyContent: "center",
  },
  logo: { borderRadius: 26 },
  picture: { width: "100%", height: "100%", borderRadius: 20 },
  initials: { color: ink, fontWeight: "800", fontSize: 30 },
  camera: {
    position: "absolute", bottom: -5, right: -5, width: 34, height: 34,
    borderRadius: 17, alignItems: "center", justifyContent: "center",
  },
  action: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingHorizontal: 6 },
  edit: {
    minHeight: 44, paddingHorizontal: 16, gap: 8, flexDirection: "row",
    alignItems: "center", borderRadius: 22,
  },
  editText: { fontWeight: "700", color: ink, fontSize: 14 },
  name: { marginTop: 14, fontSize: 26, fontWeight: "800", letterSpacing: -0.6 },
  body: { fontSize: 15, lineHeight: 23 },
  section: { marginTop: 24, gap: 16 },
  details: { borderTopWidth: 1, paddingTop: 20 },
  heading: { fontSize: 19, fontWeight: "800", letterSpacing: -0.4 },
  field: { gap: 7 },
  label: { fontWeight: "600", fontSize: 14 },
  input: {
    borderRadius: 14, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 12,
    minHeight: 52, fontSize: 16,
  },
  multiline: { minHeight: 110, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, flexDirection: "row",
    alignItems: "center", gap: 6, maxWidth: "100%", minHeight: 44,
  },
  document: { borderRadius: 18, padding: 14, flexDirection: "row", alignItems: "center", gap: 8 },
  fileIcon: { width: 46, height: 46, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  error: { fontSize: 15, marginTop: 16 },
  save: {
    marginTop: 24, borderRadius: 17, minHeight: 56, flexDirection: "row", gap: 10,
    justifyContent: "center", alignItems: "center",
  },
  saveText: { color: ink, fontWeight: "800", fontSize: 16 },
  footer: { flexDirection: "row", gap: 14, alignItems: "center", justifyContent: "center", marginTop: 12, minHeight: 44 },
});
