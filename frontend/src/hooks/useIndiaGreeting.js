import { useEffect, useState } from "react";
import { getIndiaGreeting } from "../utils/format";

export default function useIndiaGreeting() {
  const [greeting, setGreeting] = useState(() => getIndiaGreeting());

  useEffect(() => {
    const update = () => {
      setGreeting(getIndiaGreeting());
    };
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  return greeting;
}
