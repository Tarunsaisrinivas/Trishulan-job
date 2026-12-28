import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { ApplicantCard, Button, Heading, Page, ink, mint, ui, useWorkspace } from "./HiringUI";

export default function CompanyHome() {
  const { data, error, refresh } = useWorkspace("company");
  return (
    <Page error={error} retry={refresh}>
      {data && (
        <ScrollView contentContainerStyle={ui.list}>
          <Heading title={data.user.name} subtitle="Hiring dashboard" company />
          <View style={[ui.card, { backgroundColor: ink, padding: 22, gap: 20 }]}>
            <Pressable onPress={() => router.navigate("/company/applications")} style={ui.row}>
              <View style={{ flex: 1 }}>
                <Text style={[ui.label, { color: mint }]}>Applications received</Text>
                <Text style={{ fontSize: 42, fontWeight: "800", color: "white" }}>{data.applications.length}</Text>
              </View>
              <Feather name="arrow-up-right" size={26} color={mint} />
            </Pressable>
            <View style={ui.row}>
              {[
                ["Job posts", data.jobs.length],
                ["Shortlisted", data.applications.filter(item => item.status === "Shortlisted").length],
                ["Rejected", data.applications.filter(item => item.status === "Rejected").length],
              ].map(([label, total]) => (
                <View key={label} style={{ flex: 1 }}>
                  <Text style={[ui.heading, { color: "white" }]}>{total}</Text>
                  <Text style={[ui.sub, { color: "#D2DCEC", fontSize: 13 }]}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
          <Button title="Manage job posts" color={mint} icon="briefcase" onPress={() => router.navigate("/company/jobs")} />
          <View style={[ui.row, { marginTop: 8 }]}>
            <Text style={[ui.heading, { flex: 1 }]}>Recent applicants</Text>
            <Pressable onPress={() => router.navigate("/company/applications")}><Text style={ui.label}>View all</Text></Pressable>
          </View>
          {data.applications.slice(0, 5).map(item => (
            <ApplicantCard key={item.id} item={item} company onPress={() => router.navigate({
              pathname: "/company/applications", params: { applicationId: item.id },
            })} />
          ))}
          {!data.applications.length && <Text style={ui.sub}>Candidates who apply to your jobs will appear here.</Text>}
        </ScrollView>
      )}
    </Page>
  );
}
