import Image from "next/image";
import StratsBuilder from "./components/StratsBuilder";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <StratsBuilder />
      </main>
  );
}
