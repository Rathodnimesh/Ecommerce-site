import { useEffect, useState } from "react";
import { getIndiaGreeting, getIndiaTimeFormatted } from "../utils/format";

export default function useIndiaGreeting() {
  const [greeting, setGreeting] = useState(() => getIndiaGreeting());
  const [indiaTime, setIndiaTime] = useState(() => getIndiaTimeFormatted());

  useEffect(() => {
    const update = () => {
      setGreeting(getIndiaGreeting());
      setIndiaTime(getIndiaTimeFormatted());
    };
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  return {
    text: greeting.text,
    emoji: greeting.emoji,
    indiaTime,
  };
}
