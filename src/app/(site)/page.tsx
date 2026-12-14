import { GhostMazeHero } from "@/components/GhostMazeHero";
import { HomeScrollReset } from "@/components/HomeScrollReset";
import { EvolveReveal } from "@/components/EvolveReveal";
import { BrandStatement } from "@/components/BrandStatement";
import { KnowledgeConstellation } from "@/components/KnowledgeConstellation";
import { ClientsGrid } from "@/components/ClientsGrid";

const SHOW_CHRISTMAS_MAZE = true;

export default function Page() {
  return (
    <main>
      <HomeScrollReset />
      <GhostMazeHero christmas={SHOW_CHRISTMAS_MAZE} />
      <EvolveReveal />
      <BrandStatement />
      <KnowledgeConstellation />
      <ClientsGrid />
    </main>
  );
}
