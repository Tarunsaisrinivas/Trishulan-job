import { useState } from "react";
import { FlatList, Image, Linking, Pressable, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { markRead, respond } from "@/services/hiring";
import { openResume } from "@/services/storage";
import type { ApplicationView, Status } from "@/types/hiring";
import { matchesApplication } from "@/utils/hiringSearch";
import { ApplicantCard, Button, Heading, Page, SearchBox, Sheet, ink, mint, ui, useWorkspace } from "./HiringUI";

const filters = ["All", "Applied", "Shortlisted", "Rejected"] as const;

export default function Applications({ company = false }: { company?: boolean }) {
  const { data, refresh, error, setError, run, busy } = useWorkspace(company ? "company" : "job_seeker");
  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();
  const [filter, setFilter] = useState<typeof filters[number]>("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [decision, setDecision] = useState<Exclude<Status, "Applied">>();
  const selected = data?.applications.find(item => item.id === applicationId);
  const candidate = selected?.candidate;
  const close = () => {
    setError("");
    setMessage("");
    setDecision(undefined);
    router.setParams({ applicationId: undefined });
  };
  function open(item: ApplicationView) {
    setError("");
    router.setParams({ applicationId: item.id });
    if (!company && data && item.notices.some(notice => !notice.read)) {
      run(() => markRead(data.user, item));
    }
  }
  function choose(status: Exclude<Status, "Applied">) {
    if (!selected) return;
    setDecision(status);
    setMessage(status === "Shortlisted"
      ? "You’ve been shortlisted for " + selected.job.title + "."
      : "Thank you for applying for " + selected.job.title + ". We’ve decided to move forward with other candidates.");
  }

  return (
    <Page error={selected ? "" : error} retry={refresh}>
      {data && (
        <FlatList contentContainerStyle={ui.list} keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          data={data.applications.filter(item =>
            (filter === "All" || item.status === filter) && (!search.trim() || matchesApplication(item, search, company)))}
          onRefresh={refresh} refreshing={false}
          ListHeaderComponent={
            <View style={{ gap: 18 }}>
              <Heading company={company} title="Applications" subtitle={company ? "Candidate review" : "My job search"} />
              <SearchBox value={search} onChange={setSearch}
                placeholder={company ? "Search candidates, jobs or skills" : "Search jobs, companies or locations"} />
              <View style={[ui.row, { flexWrap: "wrap", gap: 6 }]}>
                {filters.map(value => (
                  <Pressable key={value} onPress={() => setFilter(value)}
                    style={[ui.badge, { backgroundColor: value === filter ? ink : "white", paddingVertical: 11 }]}>
                    <Text style={[ui.label, { color: value === filter ? "white" : ink }]}>{value}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          ListEmptyComponent={<Text style={ui.sub}>{search.trim() ? "No matching applications." :
            filter !== "All" ? "No applications in this category." :
            company ? "New applicants will appear here." : "Jobs you apply for will appear here."}</Text>}
          renderItem={({ item }) => <ApplicantCard item={item} company={company} onPress={() => open(item)} />}
        />
      )}
      {selected && data && (
        <Sheet title={company ? "Candidate profile" : "Application details"} close={close} busy={busy} error={error}>
          <View style={ui.row}>
            {candidate?.photo && <Image source={{ uri: candidate.photo }} style={ui.photo} />}
            <View style={{ flex: 1 }}>
              <Text style={ui.heading}>{company ? candidate?.name ?? "Candidate" : selected.job.title}</Text>
              <Text style={ui.sub}>{company ? selected.job.title : selected.job.companyName}</Text>
            </View>
            <Text style={[ui.badge, { backgroundColor: "#EFF2F8" }]}>{selected.status}</Text>
          </View>
          {company && candidate && (
            <>
              <Text style={ui.body}>{candidate.email}{"\n"}{candidate.phone}</Text>
              <Text style={ui.label}>{candidate.experience}</Text>
              {!!candidate.skills.length && <Text style={ui.body}>{candidate.skills.join(" · ")}</Text>}
              <Button title="Call candidate" icon="phone" color={mint} disabled={busy}
                onPress={() => run(() => Linking.openURL("tel:" + candidate.phone.replace(/[^\d+]/g, "")))} />
              {candidate.resume && (
                <Pressable style={ui.row} onPress={() => run(() => openResume(candidate.resume!, candidate.resumeName ?? "Resume"))}>
                  <Feather name="paperclip" size={19} color={ink} />
                  <Text style={[ui.label, { flex: 1 }]}>{candidate.resumeName ?? "Open resume"}</Text>
                </Pressable>
              )}
            </>
          )}
          {company && (
            <>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Button title="Shortlist" color="#D9F7EE" disabled={busy || selected.status === "Shortlisted"}
                    onPress={() => choose("Shortlisted")} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Reject" color="#FFE5E2" disabled={busy || selected.status === "Rejected"}
                    onPress={() => choose("Rejected")} />
                </View>
              </View>
              <Text style={ui.label}>{decision ? decision + " · Notification to candidate" : "Notify candidate"}</Text>
              <TextInput style={[ui.input, { minHeight: 95, textAlignVertical: "top" }]} multiline
                value={message} editable={!busy} onChangeText={setMessage} placeholder="Write an in-app message" />
              <Button title={decision ? (decision === "Shortlisted" ? "Shortlist & notify" : "Reject & notify") : "Send notification"}
                disabled={busy || !message.trim()} icon="send"
                onPress={() => run(() => respond(data.user, selected.id, message, decision), () => {
                  setMessage("");
                  setDecision(undefined);
                })} />
              {decision && <Button title="Cancel decision" color="#EFF2F8" onPress={() => {
                setDecision(undefined);
                setMessage("");
              }} disabled={busy} />}
            </>
          )}
          <Text style={ui.heading}>{company ? "Sent notifications" : "Notifications"}</Text>
          {selected.notices.length === 0 && <Text style={ui.sub}>No notifications yet.</Text>}
          {selected.notices.map(notice => (
            <View key={notice.id} style={ui.card}>
              <Text style={ui.body}>{notice.message}</Text>
              <Text style={ui.sub}>{new Date(notice.createdAt).toLocaleString()}</Text>
            </View>
          ))}
        </Sheet>
      )}
    </Page>
  );
}
