import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { FaixaContexto } from "@/components/faixa-contexto";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-dvh flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto scrollbar p-6"><FaixaContexto compacta={false} />{children}</main>
      </div>
    </div>
  );
}
