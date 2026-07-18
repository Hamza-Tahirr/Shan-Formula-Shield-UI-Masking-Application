import { useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Selection state for object-picker pages that can also be driven by the
 * global search (navigate(route, { state: { focusId } })).
 *
 * Manual user selection wins until the next navigation (tracked via
 * location.key); a fresh navigation with a focusId re-focuses that object.
 */
export function useFocusSelection(defaultId) {
  const location = useLocation();
  const [manual, setManual] = useState(null); // { key, id }

  const selectedId = (manual && manual.key === location.key ? manual.id : null)
    ?? location.state?.focusId
    ?? defaultId;

  const setSelectedId = (id) => setManual({ key: location.key, id });
  return [selectedId, setSelectedId];
}
