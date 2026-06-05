import { Header } from "@/components/marketlab/header";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col bg-background text-foreground">
        {children}
      </main>
    </>
  );
}
