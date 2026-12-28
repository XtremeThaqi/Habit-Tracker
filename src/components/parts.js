import * as ink from "./ink";
import * as terminal from "./terminal";
import * as summit from "./summit";
import { useLook } from "../context/LookContext";

// each look draws these in its own way. Only screens, AuthForm, HabitForm, HabitMissing and DayDone use this,
// never the parts themselves
const parts = { ink, terminal, summit };

export const useParts = () => parts[useLook().look.name];
