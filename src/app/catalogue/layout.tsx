import TopNavBar from "@/components/layout/TopNavBar";

export default function CatalogueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TopNavBar />
      <div className="pt-16 min-h-screen" style={{ backgroundColor: "var(--dl-bg)" }}>
        {children}
      </div>
    </>
  );
}
