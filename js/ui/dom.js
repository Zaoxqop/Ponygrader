function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on') || key === 'disabled') {
      element[key] = value;
    } else {
      element.setAttribute(key, value);
    }
  }

  for (const child of children.flat()) {
    if (child !== null && child !== false && child !== undefined) {
      element.append(child);
    }
  }

  return element;
}
