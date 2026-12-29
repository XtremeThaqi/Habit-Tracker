import { useEffect, useState } from "react";
import { onlineUrl } from "../api/api";

export const WAKING_TEXT = "Waking up the server. This can take a minute.";

// true when the online server needs longer than 4 seconds. The one on the PC never sleeps
export function useWaking(loading) {
    const [waking, setWaking] = useState(false);

    useEffect(() => {
        if (!loading || !onlineUrl) return;
        const timeout = setTimeout(() => setWaking(true), 4000);
        return () => {
            clearTimeout(timeout);
            setWaking(false);
        };
    }, [loading]);

    return waking;
}
