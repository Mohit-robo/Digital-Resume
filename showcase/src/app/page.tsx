import { Closing, Footer, Hardware, Hero, More, Nav, Path } from "@/components/sections";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Path />
        <More />
        <Hardware />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
