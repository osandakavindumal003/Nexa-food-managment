import { PageHeader } from "@/components/page-header";
import { SettingsBoard } from "@/components/settings-board";

export default function SettingsPage() {
  return (
    <>
      <PageHeader kicker="Preferences" title="Settings" />
      <SettingsBoard />
    </>
  );
}
