import React from "react";
import { AnnouncementBar, type AnnouncementItem } from "./AnnouncementBar";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { MobileStickyBar } from "./MobileStickyBar";

export function PageShell({
  children,
  announcements,
  settings,
}: {
  children: React.ReactNode;
  announcements: AnnouncementItem[];
  settings: Record<string, string>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF4E8]">
      <AnnouncementBar
        announcements={announcements}
        isDemoMode={settings.demo_mode !== "false"}
      />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer
        contactPhone={settings.contact_phone}
        contactEmail={settings.contact_email}
      />
      <MobileStickyBar whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
