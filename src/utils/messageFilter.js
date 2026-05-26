export const findObjectsByField = (root, field, value) => {
  const results = [];
  const targetField = field.trim().toLowerCase();
  const targetValue = value.trim().toLowerCase();

  if (!root || typeof root !== "object" || !targetField) {
    return results;
  }

  const walk = (node, path = "root") => {
    if (!node || typeof node !== "object") return;

    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${path}[${index}]`));
      return;
    }

    const matchedKey = Object.keys(node).find(
      (key) => key.toLowerCase() === targetField
    );

    if (matchedKey) {
      const currentValue = String(node[matchedKey] ?? "").toLowerCase();

      if (!targetValue || currentValue.includes(targetValue)) {
        results.push({
          foundAt: path,
          matchedField: matchedKey,
          matchedValue: node[matchedKey],
          payload: node,
        });
      }
    }

    Object.entries(node).forEach(([key, child]) => {
      walk(child, `${path}.${key}`);
    });
  };

  walk(root);
  return results;
};