import TopNavBar from "@/components/layout/TopNavBar";
import SideNavBar from "@/components/layout/SideNavBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TopNavBar />
      <div className="flex pt-16">
        <SideNavBar />
        <main id="main-content" className="ml-64 w-full min-h-screen p-12" style={{ backgroundColor: "var(--dl-bg)" }}>
          {children}
        </main>
      </div>
    </>
  );
}
