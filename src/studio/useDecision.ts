import { useQuery } from "@tanstack/react-query";
import { studio } from "./source";

/** A decision with everyone's answers. Null when this browser doesn't have it. */
export const useDecision = (id: string) =>
  useQuery({
    queryKey: ["studio", "one", id],
    queryFn: async () => {
      const d = await studio.get(id);
      return d && { d, a: await studio.answers(id) };
    },
    retry: false,
  });
