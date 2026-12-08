import { Journal } from "@/components/journal";
import { PrivateWorkspace } from "@/components/private-workspace";

export const metadata = { title: "Observing journal" };

export default function JournalPage() {
  return (
    <PrivateWorkspace current="/journal" title={<>Observing <em>journal</em></>} description="Keep a private record of what you saw and connect entries to saved launches or telescopes.">
      <Journal />
    </PrivateWorkspace>
  );
}
