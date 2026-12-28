import { useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { postJob } from "@/services/hiring";
import type { JobFields, JobListing } from "@/types/hiring";
import { matchesJob } from "@/utils/hiringSearch";
import { Button, Heading, JobCard, Page, SearchBox, Sheet, ink, mint, ui, useWorkspace } from "./HiringUI";

const types = ["Full-time", "Part-time", "Contract", "Internship"];
const empty = { title: "", location: "", salary: "", type: types[0], description: "" };

export default function CompanyJobs() {
  const { data, refresh, error, setError, run, busy } = useWorkspace("company");
  const [draft, setDraft] = useState<JobFields>();
  const [id, setId] = useState<string>();
  const [search, setSearch] = useState("");
  const edit = (job?: JobListing) => {
    setError("");
    setId(job?.id);
    setDraft(job ?? empty);
  };
  const close = () => { setDraft(undefined); setError(""); };
  const counts = new Map<string, number>();
  data?.applications.forEach(item => counts.set(item.jobId, (counts.get(item.jobId) ?? 0) + 1));

  return (
    <Page error={draft ? "" : error} retry={refresh}>
      {data && (
        <FlatList data={search.trim() ? data.jobs.filter(job => matchesJob(job, search)) : data.jobs}
          keyExtractor={job => job.id} contentContainerStyle={ui.list} keyboardShouldPersistTaps="handled"
          onRefresh={refresh} refreshing={false}
          ListHeaderComponent={
            <View style={{ gap: 18 }}>
              <Heading title="Job posts" subtitle={data.user.name} company />
              <Button title="Create job post" color={mint} icon="plus" onPress={() => edit()} />
              <SearchBox value={search} onChange={setSearch} placeholder="Search by title, location or type" />
            </View>
          }
          ListEmptyComponent={<Text style={ui.sub}>{search.trim() ? "No matching job posts." :
            "Create your first job post to start receiving applications."}</Text>}
          renderItem={({ item }) => <JobCard job={item} detail={(counts.get(item.id) ?? 0) + " applied · Edit"} onPress={() => edit(item)} />}
        />
      )}
      {draft && data && (
        <Sheet title={id ? "Edit job post" : "New job post"} close={close} error={error} busy={busy}>
          {(["title", "location", "salary"] as const).map(key => (
            <View key={key} style={{ gap: 6 }}>
              <Text style={ui.label}>{key === "title" ? "Job title" : key === "location" ? "Location" : "Salary (optional)"}</Text>
              <TextInput style={ui.input} value={draft[key]} editable={!busy}
                placeholder={key === "title" ? "e.g. Product designer" : key === "location" ? "City or remote" : "e.g. ₹40,000 per month"}
                onChangeText={value => setDraft({ ...draft, [key]: value })} />
            </View>
          ))}
          <Text style={ui.label}>Employment type</Text>
          <View style={[ui.row, { flexWrap: "wrap" }]}>
            {types.map(type => (
              <Pressable key={type} onPress={() => setDraft({ ...draft, type })} disabled={busy}
                accessibilityState={{ selected: draft.type === type }}
                style={[ui.badge, { backgroundColor: draft.type === type ? mint : "#EFF2F8", padding: 12 }]}>
                <Text style={ui.label}>{type}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={ui.label}>Job description</Text>
          <TextInput multiline editable={!busy} style={[ui.input, { minHeight: 120, textAlignVertical: "top", color: ink }]}
            value={draft.description} onChangeText={description => setDraft({ ...draft, description })}
            placeholder="Responsibilities, qualifications and experience" />
          <Button title={busy ? "Saving…" : id ? "Save changes" : "Publish job"} disabled={busy}
            onPress={() => run(() => postJob(data.user, draft, id), close)} />
        </Sheet>
      )}
    </Page>
  );
}
