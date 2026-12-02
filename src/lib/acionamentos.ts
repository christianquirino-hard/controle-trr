import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Acionamento = Database["public"]["Tables"]["acionamentos"]["Row"];
export type NovoAcionamento = Database["public"]["Tables"]["acionamentos"]["Insert"];

export const acionamentosQuery = queryOptions({
  queryKey: ["acionamentos"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("acionamentos")
      .select("*")
      .order("data", { ascending: false })
      .order("hora_chamado", { ascending: false })
      .limit(1000);
    if (error) throw new Error("Não foi possível carregar os acionamentos.");
    return data;
  },
});
