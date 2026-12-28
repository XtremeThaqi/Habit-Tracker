import * as ink from "./ink";
import * as terminal from "./terminal";
import { useLook } from "../context/LookContext";

// each look draws these in its own way. Only screens and AuthForm, HabitForm and HabitMissing use this,
// never the parts themselves
const parts = { ink, terminal };

export const useParts = () => parts[useLook().look.name];
