// Moves the controls of a drawn picture to new values, for the React and Vue components. Only what differs is set, and a
// name the spec has no control for is ignored, the same as when the picture is first drawn.
export function applyValues(handle, values) {
  if (!handle || !values) return;
  const now = handle.values();
  for (const [id, value] of Object.entries(values)) {
    if (Object.hasOwn(now, id) && now[id] !== value) handle.set(id, value);
  }
}
