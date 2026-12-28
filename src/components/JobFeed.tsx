import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { applyToJob, markRead } from "@/services/hiring";
import type { JobListing } from "@/types/hiring";
import { matchesJob } from "@/utils/hiringSearch";
import { Button, Heading, JobCard, Page, SearchBox, Sheet, ink, orange, ui, useWorkspace } from "./HiringUI";

export default function JobFeed({ home = false }: { home?: boolean }) {
  const { data, refresh, error, setError, run, busy } = useWorkspace("job_seeker");
  const [selected, setSelected] = useState<JobListing>();
  const [showNotifications, setShowNotifications] = useState(false);
  const [search, setSearch] = useState("");
  const close = () => { setSelected(undefined); setError(""); };
  const query = search.trim();
  const jobs = home ? data?.jobs.slice(0, 5) : query ? data?.jobs.filter(job => matchesJob(job, query)) : data?.jobs;
  const applied = new Map(data?.applications.map(item => [item.jobId, item.status]));
  const notifications = (data?.applications ?? [])
    .filter(item => item.notices.length > 0)
    .sort((a, b) => b.notices[0].createdAt.localeCompare(a.notices[0].createdAt));
  const unread = notifications.flatMap(item => item.notices).filter(notice => !notice.read).length;
  const openNotifications = () => { setError(""); setShowNotifications(true); };

  return (
    <Page error={selected ? "" : error} retry={refresh}>
      {data && (
        <FlatList data={jobs} keyExtractor={job => job.id} contentContainerStyle={ui.list}
          keyboardShouldPersistTaps="handled" onRefresh={refresh} refreshing={false}
          ListHeaderComponent={
            <View style={{ gap: 20 }}>
              <Heading title={home ? data.user.name : "Find jobs"} subtitle={home ? "Welcome back" : "Explore opportunities"}
                notifications={home ? { unread, open: openNotifications } : undefined} />
              {home ? (
                <>
                  <Pressable onPress={unread ? openNotifications : () => router.navigate("/applications")} style={[ui.card, { backgroundColor: ink }]}>
                    <View style={ui.row}>
                      <Feather name={unread ? "bell" : "file-text"} size={22} color={orange} />
                      <Text style={[ui.heading, { color: "white", flex: 1 }]}>
                        {unread ? unread + (unread === 1 ? " new notification" : " new notifications") :
                          data.applications.length + (data.applications.length === 1 ? " application" : " applications")}
                      </Text>
                      <Feather name="arrow-up-right" color="white" size={21} />
                    </View>
                  </Pressable>
                  <View style={ui.row}>
                    <Text style={[ui.heading, { flex: 1 }]}>Latest jobs</Text>
                    <Pressable onPress={() => router.navigate("/jobs")}><Text style={ui.label}>View all</Text></Pressable>
                  </View>
                </>
              ) : (
                <SearchBox placeholder="Search by job, company or location" value={search} onChange={setSearch} />
              )}
            </View>
          }
          ListEmptyComponent={<Text style={ui.sub}>{query ? "No matching jobs." : "New job posts will appear here."}</Text>}
          renderItem={({ item }) => <JobCard job={item} detail={applied.get(item.id) ?? "View job"} onPress={() => setSelected(item)} />}
        />
      )}
      {showNotifications && data && (
        <Sheet title="Notifications" close={() => setShowNotifications(false)} error={error} busy={busy}>
          {!notifications.length && <Text style={ui.sub}>Updates from companies you apply to will appear here.</Text>}
          {notifications.map(item => (
            <Pressable key={item.id} style={ui.card} disabled={busy} onPress={() => {
              const open = () => {
                setShowNotifications(false);
                router.navigate({ pathname: "/applications", params: { applicationId: item.id } });
              };
              if (item.notices.some(notice => !notice.read)) run(() => markRead(data.user, item), open);
              else open();
            }}>
              <View style={ui.row}>
                <Text style={[ui.heading, { flex: 1 }]}>{item.job.companyName}</Text>
                {item.notices.some(notice => !notice.read) && <Text style={[ui.badge, { backgroundColor: "#FFE9D9" }]}>New</Text>}
                <Feather name="chevron-right" size={20} color={ink} />
              </View>
              <Text style={ui.label}>{item.job.title}</Text>
              <Text style={ui.body} numberOfLines={3}>{item.notices[0].message}</Text>
              <Text style={ui.sub}>{new Date(item.notices[0].createdAt).toLocaleString()}</Text>
            </Pressable>
          ))}
        </Sheet>
      )}
      {selected && data && (
        <Sheet title={selected.title} close={close} error={error} busy={busy}>
          <Text style={ui.heading}>{selected.companyName}</Text>
          <Text style={ui.sub}>{selected.location} · {selected.type}</Text>
          {!!selected.salary && <Text style={ui.label}>{selected.salary}</Text>}
          <Text style={ui.body}>{selected.description}</Text>
          {applied.has(selected.id) ? (
            <Button title={applied.get(selected.id) + " · View applications"} onPress={() => {
              close();
              router.navigate("/applications");
            }} />
          ) : (
            <Button title={busy ? "Applying…" : "Apply with my profile"} color={orange} disabled={busy}
              onPress={() => run(() => applyToJob(data.user, selected.id), close)} />
          )}
        </Sheet>
      )}
    </Page>
  );
}
