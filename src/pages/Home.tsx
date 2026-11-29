import HeroSection from "../components/HeroSection";
import About from "./About";
import Projects from "./Projects";
import ContactMe from "./ContactMe";

export default function Home() {
  return (
    <>
      <HeroSection />
      <About />
      <Projects />
      <ContactMe />
    </>
  );
}
