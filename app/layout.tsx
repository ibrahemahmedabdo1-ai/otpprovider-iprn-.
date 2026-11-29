import "./globals.css";
export const metadata = {
  title: "NexCall | Global SMS & Voice Routes",
  description: "Explore premium SMS and international voice route listings across global markets.",
  applicationName: "NexCall",
  keywords: ["Premium SMS", "Voice IPRN", "telecom routes", "international messaging"],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
